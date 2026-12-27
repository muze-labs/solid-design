// Optional maintainer task. The generated sprites are versioned, so neither
// consumers nor the ordinary build need to fetch large icon packages.
// npm install --prefix /tmp/icons --ignore-scripts @material-design-icons/svg@0.14.15 ionicons@8.1.1 @fluentui/svg-icons@1.1.348
// node scripts/import-icons.mjs /tmp/icons/node_modules
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';

const feather = readFileSync('assets/feather-icons.svg','utf8');
// Public symbol ID, Material rounded, Ionicons, Fluent regular.
const mappings = new Map(`
activity monitor_heart pulse pulse
airplay airplay tv cast
alert-circle error alert-circle error_circle
alert-triangle warning warning warning
align-center format_align_center reorder-three text_align_center
align-justify format_align_justify reorder-four text_align_justify
align-left format_align_left list text_align_left
align-right format_align_right reorder-three text_align_right
aperture camera aperture camera
archive archive archive archive
bell notifications notifications alert
bold format_bold text text_bold
book-open menu_book book book_open
book book book book
bookmark bookmark bookmark bookmark
box inventory_2 cube box
calendar calendar_month calendar calendar_ltr
camera photo_camera camera camera
check-circle check_circle checkmark-circle checkmark_circle
check-square check_box checkbox checkbox_checked
check check checkmark checkmark
circle radio_button_unchecked ellipse circle
clipboard assignment clipboard clipboard
clock schedule time clock
cloud-off cloud_off cloud-offline cloud_off
cloud cloud cloud cloud
code code code-slash code
command keyboard_command_key key keyboard
copy content_copy copy copy
corner-down-left keyboard_return return-down-back arrow_enter_left
corner-left-up subdirectory_arrow_left return-up-back arrow_hook_up_left
database storage server database
download download download arrow_download
droplet water_drop water drop
edit-2 edit pencil edit
edit-3 draw create signature
edit edit_note create compose
external-link open_in_new open open
eye visibility eye eye
file-minus file_present document document_dismiss
file-plus note_add document document_add
file-text article document-text document_text
file insert_drive_file document document
film movie film movies_and_tv
filter filter_alt funnel filter
folder-minus folder_delete folder folder_dismiss
folder-plus create_new_folder folder-open folder_add
folder folder folder folder
git-branch account_tree git-branch branch
globe public globe globe
grid grid_view grid grid
hard-drive storage server hard_drive
hash tag pricetag number_symbol
home home home home
image image image image
inbox inbox file-tray mail_inbox
info info information-circle info
italic format_italic text text_italic
layers layers layers layer
layout dashboard albums layout_column_two
link link link link
list list list text_bullet_list_ltr
lock lock lock-closed lock_closed
log-in login log-in arrow_enter
log-out logout log-out sign_out
mail mail mail mail
map map map map
maximize fullscreen expand full_screen_maximize
menu menu menu line_horizontal_3
message-square chat_bubble chatbox chat
minus-circle remove_circle remove-circle subtract_circle
minus-square indeterminate_check_box remove subtract_square
monitor desktop_windows desktop desktop
moon dark_mode moon weather_moon
more-horizontal more_horiz ellipsis-horizontal more_horizontal
more-vertical more_vert ellipsis-vertical more_vertical
mouse-pointer near_me navigate cursor
move open_with move arrow_move
music music_note musical-note music_note_1
phone call call call
play play_arrow play play
plus-circle add_circle add-circle add_circle
plus-square add_box add add_square
plus add add add
radio radio radio radio_button
refresh-ccw sync sync arrow_sync
refresh-cw refresh refresh arrow_clockwise
rotate-ccw undo arrow-undo arrow_undo
rotate-cw redo arrow-redo arrow_redo
rss rss_feed radio rss
save save save save
search search search search
server dns server server
settings settings settings settings
share-2 share share-social share
sidebar view_sidebar reader panel_left
skip-forward skip_next play-skip-forward next
sliders tune options options
square square square square
sun light_mode sunny weather_sunny
target gps_fixed locate target
type text_fields text text_font
underline format_underlined text text_underline
upload-cloud cloud_upload cloud-upload cloud_arrow_up
upload upload push arrow_upload
user person person person
users group people people
volume-2 volume_up volume-high speaker_2
volume volume_mute volume-off speaker_0
x-circle cancel close-circle dismiss_circle
x-square disabled_by_default close dismiss_square
x close close dismiss
`.trim().split('\n').map(line=>{const [key,...names]=line.split(' '); return [key,names]}));
for(const [dir,md,ion,fl] of [
  ['down','downward','down','down'], ['up','upward','up','up'],
  ['left','back','back','left'], ['right','forward','forward','right']
]) {
  mappings.set('arrow-'+dir, ['arrow_'+md,'arrow-'+ion,'arrow_'+fl]);
  mappings.set('arrow-'+dir+'-circle', ['arrow_circle_'+dir,'arrow-'+ion+'-circle','arrow_circle_'+fl]);
  mappings.set('chevron-'+dir, ['keyboard_arrow_'+dir,'chevron-'+ion,'chevron_'+fl]);
  mappings.set('chevrons-'+dir, ['keyboard_double_arrow_'+dir,'chevron-'+ion+'-circle','chevron_double_'+fl]);
}

// A few commands have no unambiguous Ionicon. Draw them at 24px so
// adjacent formatting and file actions stay distinguishable.
const pearlPaths = {
  bold:'M6 4h7a4 4 0 0 1 0 8H6z M6 12h8a4 4 0 0 1 0 8H6z',
  italic:'M10 4h9M5 20h9M15 4 9 20',
  underline:'M6 3v8a6 6 0 0 0 12 0V3M4 21h16',
  'align-left':'M3 5h18M3 10h11M3 15h18M3 20h11',
  'align-right':'M3 5h18M10 10h11M3 15h18M10 20h11',
  'align-center':'M3 5h18M7 10h10M3 15h18M7 20h10',
  layout:'M3 4h18v16H3z M3 9h18M10 9v11',
  'folder-plus':'M2 5h7l3 3h10v12H2z M12 11v6m-3-3h6',
  'folder-minus':'M2 5h7l3 3h10v12H2z M9 14h6',
  'file-plus':'M5 2h9l5 5v15H5z M13 2v6h6M12 11v7m-3.5-3.5h7',
  'file-minus':'M5 2h9l5 5v15H5z M13 2v6h6M8.5 14.5h7'
};
const sets = [
  ['material','@material-design-icons/svg/round', n=>[n]],
  ['pearl','ionicons/dist/svg', n=>[n+'-outline',n]],
  ['fluent','@fluentui/svg-icons/icons', n=>[24,20,16,28,32].map(s=>n+'_'+s+'_regular')]
];
for (const [i,[name,dir,files]] of sets.entries()) {
  const sprite = feather.replace(/<symbol id="([\w-]+)"[\s\S]*?<\/symbol>/g,(original,id)=>{
    if (!mappings.has(id)) return original;
    if(name==='pearl' && pearlPaths[id]) {
      return '<symbol id="'+id+'" viewBox="0 0 24 24"><path d="'+pearlPaths[id]+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></symbol>';
    }
    const glyph=mappings.get(id)[i];
    const path=files(glyph).map(f=>join(process.argv[2],dir,f+'.svg')).find(f=>existsSync(f));
    if(!path) {console.error(name,id,glyph); process.exitCode=1; return original}
    const [box,outline]=readGlyph(path);
    let body=outline;
    if(name==='pearl' && path.endsWith('-outline.svg')) {
      const filledPath=join(process.argv[2],dir,glyph+'.svg');
      if(existsSync(filledPath)) {
        const [viewBox,filled]=readGlyph(filledPath);
        if(viewBox===box && outline!==filled) {
          // The two groups inherit selection from the referencing SVG.
          body='<g style="display:var(--pearl-outline,inline)">'+outline+'</g>'+
               '<g style="display:var(--pearl-filled,none)">'+filled+'</g>';
        }
      }
    }
    return '<symbol id="'+id+'" viewBox="'+box+'" stroke="none" fill="currentColor">'+body+'</symbol>';
  });
  const note='<!-- Adapted to Solid Design symbol IDs and currentColor. See '+name+'-icons.LICENSE.txt and feather-icons.LICENSE.txt. -->\n';
  writeFileSync('assets/'+name+'-icons.svg',note+sprite);
}

function readGlyph(path) {
  const svg=readFileSync(path,'utf8');
  const [,box,body]=svg.match(/<svg [^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/);
  if(!/^(?:<(?:path|circle|rect|line|polyline|polygon|ellipse) [^>]*\/>\s*)+$/.test(body) || /\bon\w+=|url\(/.test(body)) throw Error(path);
  // Some Ionicons specify fill on the root instead of individual paths.
  const unfilled = /^<svg [^>]*\bfill="none"/.test(svg);
  return [box,unfilled ? '<g fill="none">'+body+'</g>' : body];
}
