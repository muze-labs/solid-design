// The programme is an ordered publication. A screening refers to a film.
// The editor can display these values in any order without rewriting that order.
const titles = [
  'The Quiet Tide', 'After the Signal', 'Paper Moons', 'A Map of Winter',
  'The Last Orchard', 'Night Tram', 'Salt Lines', 'Sunday at the Lido',
  'Soft Machines', 'The Blue Hour', 'Borrowed Light', 'Field Notes'
];
const notes = [
  'On the last ferry of the season, a deckhand recognises a voice from a childhood recording.',
  'Two radio operators keep a conversation going long after the station closes.',
  'A projectionist saves the cuttings from every film she screens for her daughter.',
  'A pair of surveyors return to the lake where their village once stood.',
  'Three sisters share the final harvest before handing over the keys.',
  'A sleepless driver takes a detour through the city of his youth.',
  'A shorebird census draws two old friends back to the salt flats.',
  'The regulars at an open-air pool prepare for one last swim.',
  'An apprentice learns to repair the mechanical birds of a travelling fair.',
  'A photographer waits every evening for the same window to light up.',
  'Two neighbours turn a courtyard wall into a cinema.',
  'A sound recordist follows the changing course of a river for a year.'
];
export const screens = ['Grand', 'Studio 1', 'Studio 2', 'Rooftop'];
const schedule = [
  [0,1,2,3,4,5], [6,7,0,8,2,9], [10,11,5,4,8,0]
];
const dates = new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
export function programme(large = false) {
  const count = large ? 100000 : 18;
  const films = new Map(titles.map((title,i)=>['film-'+i,{id:'film-'+i,title,art:i,
    synopsis:notes[i]}]));
  const days = [], byId = new Map();
  for (let i=0; i<count; i++) {
    const d = Math.floor(i/(large ? 100 : 6));
    if (!days[d]) {
      const date = new Date(Date.UTC(2027,9,15+d));
      days.push({id:'day-'+d, date:date.toISOString().slice(0,10),
        title:dates.format(date)+(large ? ' '+date.getUTCFullYear() : ''),
        introduction:['Opening night','A day of double bills','Closing programme'][d] || 'Archive programme',
        screenings:[]});
    }
    const n = large ? (i*7+d)%titles.length : schedule[d][i%6];
    const start = large ? 540+(i%100)*7 : [840,930,1020,1110,1200,1290][i%6];
    const two = n => String(n).padStart(2,'0');
    const screening = {id:'show-'+i,filmId:'film-'+n,time:two(Math.floor(start/60))+':'+two(start%60),
      screen:screens[(i+d)%4],visitors:i===0 || i===6 ? 60 : 32+(i*29)%87,
      free:i===6 ? 12 : [0,4,2,0,6,8][i%6], price:i===0 ? 400 : i===6 ? 500 : [800,950,750,1000,1200][i%5]};
    days[d].screenings.push(screening);
    byId.set(screening.id,screening);
  }
  return {films,days,byId};
}
export function amount(show) {
  return (show.visitors-show.free)*show.price;
}
export function value(source,show,key) {
  if (key==='title') return source.films.get(show.filmId).title;
  return key==='takings' ? amount(show) : show[key];
}
const collate = new Intl.Collator('en',{numeric:true});
export function project(source,{query='',screen='',sort,closed=new Set()}={}) {
  const rows = [];
  let count=0,total=0;
  const needle=query.trim().toLowerCase();
  for (const day of source.days) {
    const wholeDay=!needle || day.title.toLowerCase().includes(needle);
    const matches=day.screenings.filter(s=>(!screen || screen===s.screen) &&
      (wholeDay || [source.films.get(s.filmId).title,s.screen,s.time,s.id].some(t=>t.toLowerCase().includes(needle))));
    if (!matches.length) continue;
    if (sort) {
      const get = s=>value(source,s,sort.key);
      matches.sort((a,b)=>{
        const x=get(a),y=get(b);
        return (typeof x==='number' ? x-y : collate.compare(x,y))*sort.direction;
      });
    }
    const sum=matches.reduce((v,s)=>v+amount(s),0);
    const expanded=!closed.has(day.id);
    rows.push({id:day.id,level:1,expanded,day,count:matches.length,sum});
    count+=matches.length;
    total+=sum;
    if (expanded) for (const show of matches) rows.push({id:show.id,level:2,parent:day.id,show});
  }
  return {rows,count,total};
}

// Validate a whole rectangular edit before writing anything. Prices use cents.
// Two screenings of one film may point to a single title in the same paste.
export function plan(source,cells) {
  const changes = new Map(), pending = new Map();
  for (const {id,key,text} of cells) {
    const show = source.byId.get(id);
    if (!show || !['title','screen','visitors','price','free','time'].includes(key))
      throw Error('Day headings and takings are read-only.');
    const record = key==='title' ? source.films.get(show.filmId) : show;
    let v=text.trim();
    if (key==='title' && (!v || v.length>100)) throw Error('Use a title of 1 to 100 characters.');
    if (key==='time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw Error('Use a 24-hour time such as 19:30.');
    if (key==='screen' && !screens.includes(v)) throw Error('Choose a screen from the list.');
    if (key==='price') {
      v=v.replace(/^€\s*/,'').replace(',','.');
      if (!/^\d{1,5}(\.\d{1,2})?$/.test(v)) throw Error('Enter a non-negative ticket price with up to two decimals.');
      v=Math.round(Number(v)*100);
    }
    if (key==='visitors' || key==='free') {
      if (!/^\d{1,6}$/.test(v)) throw Error('Enter a whole number from 0 to 999999.');
      v=Number(v);
      if (!pending.has(show)) pending.set(show,{visitors:show.visitors,free:show.free});
      pending.get(show)[key]=v;
    }
    const address=record.id+'/'+key;
    if (changes.has(address) && changes.get(address).after!==v) throw Error('One film cannot have two different titles in a single edit.');
    changes.set(address,{record,key,before:record[key],after:v});
  }
  for (const {free,visitors} of pending.values())
    if (free>visitors) throw Error('Free tickets cannot exceed visitors.');
  return [...changes.values()].filter(c=>c.before!==c.after);
}
// A poster is shared by all screenings, like the title. Keep it out of text paste.
export function posterChange(film,art) {
  return film.art===art ? [] : [{record:film,key:'art',before:film.art,after:art}];
}
export function apply(changes,side='after') {
  for (const change of changes) change.record[change.key]=change[side];
}
