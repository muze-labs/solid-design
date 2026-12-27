// SimplyFlow Model and State · MIT · https://github.com/muze-labs/simplyflow

// node_modules/@muze-labs/simplyflow-state/src/symbols.mjs
var DEP = {
  ITERATE: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.iterate"),
  XRAY: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.xRay"),
  SIGNAL: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.Signal"),
  RERENDER: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.rerender"),
  TEMPLATE: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.bindTemplate"),
  VALUE: /* @__PURE__ */ Symbol.for("@simplyedit/simplyflow.bindValue"),
  LENGTH: "length",
  SIZE: "size"
};

// node_modules/@muze-labs/simplyflow-state/src/index.mjs
var MAP_READS_KEY = /* @__PURE__ */ new Set(["get", "has"]);
var MAP_READS_ITERATION = /* @__PURE__ */ new Set(["keys", "values", "entries", "forEach", Symbol.iterator]);
var MAP_WRITES = /* @__PURE__ */ new Set(["set", "delete", "clear"]);
var SET_WRITES = /* @__PURE__ */ new Set(["add", "delete", "clear"]);
var SET_ITERATION_PROPERTIES = {
  entries: {},
  forEach: {},
  has: {},
  keys: {},
  values: {},
  [Symbol.iterator]: {}
};
function isObjectLike(value) {
  return value !== null && (typeof value === "object" || typeof value === "function");
}
function isSignal(value) {
  return Boolean(isObjectLike(value) && value[DEP.SIGNAL]);
}
function raw(value) {
  return isSignal(value) ? value[DEP.XRAY] : value;
}
function getSignal(value) {
  return isSignal(value) ? value : signals.get(value);
}
function targetSignal(target) {
  return signals.get(target);
}
function readTarget(target, property) {
  return target?.[property];
}
function bindMethod(target, receiver, value) {
  if (typeof HTMLElement !== "undefined" && target instanceof HTMLElement || target instanceof Number || target instanceof String || target instanceof Boolean) {
    return value.bind(target);
  }
  return value.bind(receiver);
}
function collectRemovedArrayValues(target, nextLength) {
  const values = /* @__PURE__ */ new Map();
  if (!Array.isArray(target) || nextLength >= target.length) {
    return values;
  }
  for (let index = nextLength; index < target.length; index++) {
    if (Object.hasOwn(target, index)) {
      values.set(index, target[index]);
    }
  }
  return values;
}
function addArrayLengthChanges(context, target, oldLength, removedValues = /* @__PURE__ */ new Map()) {
  if (!Array.isArray(target) || oldLength === target.length) {
    return;
  }
  context.set(DEP.LENGTH, { was: oldLength, now: target.length });
  context.set(DEP.ITERATE, {});
  for (const [index, oldValue] of removedValues) {
    context.set(String(index), { delete: true, was: oldValue, now: void 0 });
  }
}
function notifyContext(receiver, context) {
  if (context.size) {
    notifySet(receiver, context);
  }
}
function wrapArrayMethod(target, property, receiver, value) {
  return (...args) => {
    const oldLength = target.length;
    const result = value.apply(receiver, args);
    if (oldLength !== target.length) {
      notifySet(receiver, makeContext(DEP.LENGTH, { was: oldLength, now: target.length }));
    }
    return result;
  };
}
function addMapWriteChanges(context, target, property, args, oldSize) {
  if (property === "set") {
    const [key, nextValue] = args;
    const hadKey = target.has(key);
    const oldValue = target.get(key);
    return () => {
      if (!hadKey || !Object.is(oldValue, nextValue)) {
        context.set(key, { was: oldValue, now: nextValue });
        context.set(DEP.ITERATE, {});
      }
      if (!hadKey) {
        context.set(DEP.SIZE, { was: oldSize, now: target.size });
      }
    };
  }
  if (property === "delete") {
    const [key] = args;
    const hadKey = target.has(key);
    const oldValue = target.get(key);
    return () => {
      if (hadKey) {
        context.set(key, { delete: true, was: oldValue, now: void 0 });
        context.set(DEP.SIZE, { was: oldSize, now: target.size });
        context.set(DEP.ITERATE, {});
      }
    };
  }
  if (property === "clear") {
    const oldEntries = oldSize ? Array.from(target.entries()) : [];
    return () => {
      if (oldEntries.length) {
        for (const [key, oldValue] of oldEntries) {
          context.set(key, { delete: true, was: oldValue, now: void 0 });
        }
        context.set(DEP.SIZE, { was: oldSize, now: target.size });
        context.set(DEP.ITERATE, {});
      }
    };
  }
  return () => {
  };
}
function wrapMapMethod(target, property, receiver, value) {
  return (...args) => {
    if (MAP_READS_KEY.has(property)) {
      notifyGet(receiver, args[0]);
    }
    if (MAP_READS_ITERATION.has(property)) {
      notifyGet(receiver, DEP.ITERATE);
    }
    const oldSize = target.size;
    const context = /* @__PURE__ */ new Map();
    const addChanges = MAP_WRITES.has(property) ? addMapWriteChanges(context, target, property, args, oldSize) : () => {
    };
    const result = value.apply(target, args);
    addChanges();
    notifyContext(receiver, context);
    return result;
  };
}
function addSetWriteChanges(context, target, property, args, oldSize) {
  const [value] = args;
  const hadValue = property === "add" || property === "delete" ? target.has(value) : false;
  return () => {
    const changed = property === "clear" ? oldSize > 0 : target.size !== oldSize || property === "delete" && hadValue;
    if (!changed) {
      return;
    }
    context.set(DEP.SIZE, { was: oldSize, now: target.size });
    for (const prop of Reflect.ownKeys(SET_ITERATION_PROPERTIES)) {
      context.set(prop, {});
    }
  };
}
function wrapSetMethod(target, property, receiver, value) {
  return (...args) => {
    const oldSize = target.size;
    const context = /* @__PURE__ */ new Map();
    const addChanges = SET_WRITES.has(property) ? addSetWriteChanges(context, target, property, args, oldSize) : () => {
    };
    const result = value.apply(target, args);
    addChanges();
    notifyContext(receiver, context);
    return result;
  };
}
function propertyValueChanged(descriptor, oldDescriptor, oldValue, newDescriptor, newValue) {
  return Object.hasOwn(descriptor, "value") && !Object.is(oldValue, newValue) || Object.hasOwn(descriptor, "get") && oldDescriptor?.get !== newDescriptor?.get || Object.hasOwn(descriptor, "set") && oldDescriptor?.set !== newDescriptor?.set;
}
var signalHandler = {
  get(target, property, receiver) {
    const value = readTarget(target, property);
    notifyGet(receiver, property);
    const descriptor = Object.getOwnPropertyDescriptor(target, property);
    if (descriptor?.configurable === false && (Object.hasOwn(descriptor, "value") && descriptor.writable === false || Object.hasOwn(descriptor, "get") && descriptor.get === void 0)) return value;
    if (typeof value === "function") {
      if (Array.isArray(target)) {
        return wrapArrayMethod(target, property, receiver, value);
      }
      if (target instanceof Map) {
        return wrapMapMethod(target, property, receiver, value);
      }
      if (target instanceof Set) {
        return wrapSetMethod(target, property, receiver, value);
      }
      return bindMethod(target, receiver, value);
    }
    return isObjectLike(value) ? signal(value) : value;
  },
  set(target, property, value, receiver) {
    const hadOwn = Object.hasOwn(target, property);
    const oldLength = Array.isArray(target) ? target.length : void 0;
    const removedValues = property === DEP.LENGTH ? collectRemovedArrayValues(target, Number(value)) : /* @__PURE__ */ new Map();
    const oldValue = target[property];
    target[property] = value;
    const hasOwn = Object.hasOwn(target, property);
    const newValue = target[property];
    const context = /* @__PURE__ */ new Map();
    if (!Object.is(oldValue, newValue) || !hadOwn && hasOwn) {
      context.set(property, { was: oldValue, now: newValue });
    }
    if (!hadOwn && hasOwn) {
      context.set(DEP.ITERATE, {});
    }
    addArrayLengthChanges(context, target, oldLength, removedValues);
    notifyContext(receiver, context);
    return true;
  },
  has(target, property) {
    const receiver = targetSignal(target);
    if (receiver) {
      notifyGet(receiver, property);
    }
    return Reflect.has(target, property);
  },
  deleteProperty(target, property) {
    const hadOwn = Object.hasOwn(target, property);
    if (!hadOwn) {
      return true;
    }
    const oldValue = target[property];
    const oldLength = Array.isArray(target) ? target.length : void 0;
    const result = Reflect.deleteProperty(target, property);
    if (!result) {
      return result;
    }
    const receiver = targetSignal(target);
    const context = makeContext(property, { delete: true, was: oldValue, now: void 0 });
    context.set(DEP.ITERATE, { delete: true, property });
    addArrayLengthChanges(context, target, oldLength);
    notifySet(receiver, context);
    return result;
  },
  defineProperty(target, property, descriptor) {
    const hadOwn = Object.hasOwn(target, property);
    const oldDescriptor = Object.getOwnPropertyDescriptor(target, property);
    const oldValue = target[property];
    const oldLength = Array.isArray(target) ? target.length : void 0;
    const removedValues = property === DEP.LENGTH && Object.hasOwn(descriptor, "value") ? collectRemovedArrayValues(target, Number(descriptor.value)) : /* @__PURE__ */ new Map();
    const result = Reflect.defineProperty(target, property, descriptor);
    if (!result) {
      return result;
    }
    const hasOwn = Object.hasOwn(target, property);
    const newDescriptor = Object.getOwnPropertyDescriptor(target, property);
    const newValue = target[property];
    const context = /* @__PURE__ */ new Map();
    if (!hadOwn && hasOwn) {
      context.set(property, { was: oldValue, now: newValue });
      context.set(DEP.ITERATE, {});
    } else if (hadOwn && hasOwn) {
      if (propertyValueChanged(descriptor, oldDescriptor, oldValue, newDescriptor, newValue)) {
        context.set(property, { was: oldValue, now: newValue });
      }
      if (oldDescriptor?.enumerable !== newDescriptor?.enumerable) {
        context.set(DEP.ITERATE, {});
      }
    }
    addArrayLengthChanges(context, target, oldLength, removedValues);
    notifyContext(targetSignal(target), context);
    return result;
  },
  ownKeys(target) {
    const receiver = targetSignal(target);
    notifyGet(receiver, DEP.ITERATE);
    return Reflect.ownKeys(target);
  }
};
var signals = /* @__PURE__ */ new WeakMap();
function assertSignalTarget(value, name) {
  if (!isObjectLike(value)) {
    throw new TypeError(
      `simplyflow/state: ${name}() expects an object, array, Map, Set, class instance, function, or DOM node; received ${typeof value}`
    );
  }
}
function assertProxyHandler(handler, name) {
  if (!handler || typeof handler !== "object") {
    throw new TypeError(`simplyflow/state: ${name}() expects a Proxy handler object`);
  }
}
function signalProxyHandler(handler) {
  return {
    ...handler,
    get(target, property, receiver) {
      if (property === DEP.XRAY) {
        return target;
      }
      if (property === DEP.SIGNAL) {
        return true;
      }
      if (handler.get) {
        return handler.get(target, property, receiver);
      }
      return readTarget(target, property);
    }
  };
}
function registerSignal(target, proxy) {
  const rawTarget = raw(target);
  assertSignalTarget(rawTarget, "registerSignal");
  if (!isSignal(proxy)) {
    throw new TypeError("simplyflow/state: registerSignal() expects a signal proxy");
  }
  const existing = signals.get(rawTarget);
  if (existing && existing !== proxy) {
    throw new Error("simplyflow/state: registerSignal() target already has a different signal");
  }
  signals.set(rawTarget, proxy);
  return proxy;
}
function createSignal(target, handler = {}, init) {
  assertSignalTarget(target, "createSignal");
  assertProxyHandler(handler, "createSignal");
  if (init !== void 0 && typeof init !== "function") {
    throw new TypeError("simplyflow/state: createSignal() expects init to be a function");
  }
  if (isSignal(target)) {
    return target;
  }
  const existing = getSignal(target);
  if (existing) {
    return existing;
  }
  const proxy = new Proxy(target, signalProxyHandler(handler));
  registerSignal(target, proxy);
  init?.(target, proxy);
  return proxy;
}
function signal(value = {}) {
  if (!isObjectLike(value)) {
    throw new TypeError(
      `simplyflow/state: signal() expects an object, array, Map, Set, class instance, or function; received ${typeof value}`
    );
  }
  return createSignal(value, signalHandler);
}
var tracers = [];
var tracing = false;
function callTracers(kind, ...params) {
  for (const tracer of tracers) {
    tracer[kind]?.(...params);
  }
}
var batchedListeners = /* @__PURE__ */ new Set();
var batchDepth = 0;
var rowMembers = /* @__PURE__ */ new WeakMap();
var rowFields = /* @__PURE__ */ new Map();
var arrayContents = /* @__PURE__ */ Symbol("array contents");
function trackRows(rows, fields) {
  const source = raw(rows);
  const compute = computeStack.at(-1);
  if (!compute || !isSignal(rows) || !Array.isArray(source)) {
    return rows;
  }
  notifyGet(rows, arrayContents);
  let index = rowMembers.get(rows);
  if (!index) {
    const members = /* @__PURE__ */ new WeakSet();
    let records = source;
    for (let i = 0; i < source.length; i++) {
      const row = source[i];
      const record = raw(row);
      if (isObjectLike(row) && row !== record) {
        if (records === source) records = source.slice();
        records[i] = record;
      }
      if (isObjectLike(record)) members.add(record);
    }
    index = { members, records };
    rowMembers.set(rows, index);
  }
  compute.rowSubscriptions ??= [];
  for (const field of fields) {
    const key = typeof field === "symbol" ? field : String(field);
    if (!rowFields.has(key)) rowFields.set(key, /* @__PURE__ */ new Set());
    const subscription = { compute, members: index.members, key };
    rowFields.get(key).add(subscription);
    compute.rowSubscriptions.push(subscription);
  }
  return index.records;
}
function clearRowSubscriptions(compute) {
  for (const subscription of compute.rowSubscriptions) {
    const group = rowFields.get(subscription.key);
    group.delete(subscription);
    if (!group.size) rowFields.delete(subscription.key);
  }
  delete compute.rowSubscriptions;
}
function notifySet(self, context = /* @__PURE__ */ new Map()) {
  if (!isSignal(self)) {
    throw new TypeError("simplyflow/state: notifySet() expects a signal as first argument");
  }
  if (!(context instanceof Map)) {
    throw new TypeError("simplyflow/state: notifySet() expects context to be a Map; use makeContext()");
  }
  const listeners = /* @__PURE__ */ new Set();
  if (Array.isArray(self) && context.size) {
    rowMembers.delete(self);
    for (const listener of listenersFor(self, arrayContents)) {
      addContextChange(listener, arrayContents, {});
      listeners.add(listener);
    }
  }
  context.forEach((change, property) => {
    const group = rowFields.get(property);
    if (group) {
      const row = raw(self);
      for (const { compute, members } of group) {
        if (members.has(row)) {
          addContextChange(compute, property, change);
          listeners.add(compute);
        }
      }
    }
    for (const listener of listenersFor(self, property)) {
      addContextChange(listener, property, change);
      listeners.add(listener);
    }
  });
  if (!listeners.size) {
    return;
  }
  if (batchDepth) {
    for (const listener of listeners) {
      batchedListeners.add(listener);
    }
    return;
  }
  runListeners(listeners, self, context);
}
function makeContext(property, change) {
  const context = /* @__PURE__ */ new Map();
  if (property instanceof Map) {
    property.forEach((change2, prop) => context.set(prop, change2));
    return context;
  }
  if (property !== null && typeof property === "object") {
    for (const prop of Reflect.ownKeys(property)) {
      context.set(prop, property[prop]);
    }
  } else {
    context.set(property, change);
  }
  return context;
}
function addContextChange(listener, property, change) {
  if (!listener.context) {
    listener.context = /* @__PURE__ */ new Map();
  }
  listener.context.set(property, change);
  listener.needsUpdate = true;
}
function clearContext(listener) {
  delete listener.context;
  delete listener.needsUpdate;
}
function notifyGet(self, property) {
  const currentCompute = computeStack[computeStack.length - 1];
  if (!currentCompute || currentCompute.skipDependency?.(self, property)) {
    return;
  }
  if (tracing && tracers.length) {
    callTracers("get", self, property);
  }
  setListeners(self, property, currentCompute);
}
var listenersMap = /* @__PURE__ */ new WeakMap();
var computeMap = /* @__PURE__ */ new WeakMap();
var emptyListeners = /* @__PURE__ */ new Set();
function listenersFor(self, property) {
  return listenersMap.get(self)?.get(property) || emptyListeners;
}
function setListeners(self, property, compute) {
  if (!listenersMap.has(self)) {
    listenersMap.set(self, /* @__PURE__ */ new Map());
  }
  const listeners = listenersMap.get(self);
  if (!listeners.has(property)) {
    listeners.set(property, /* @__PURE__ */ new Set());
  }
  listeners.get(property).add(compute);
  if (!computeMap.has(compute)) {
    computeMap.set(compute, /* @__PURE__ */ new Map());
  }
  const dependencies = computeMap.get(compute);
  if (!dependencies.has(property)) {
    dependencies.set(property, /* @__PURE__ */ new Set());
  }
  dependencies.get(property).add(self);
}
function clearListeners(compute) {
  if (compute.rowSubscriptions) clearRowSubscriptions(compute);
  const dependencies = computeMap.get(compute);
  if (!dependencies) {
    return;
  }
  dependencies.forEach((signals2, property) => {
    signals2.forEach((signal2) => {
      const listeners = listenersMap.get(signal2);
      listeners?.get(property)?.delete(compute);
    });
  });
  computeMap.delete(compute);
}
var computeStack = [];
var effectStack = [];
var signalStack = [];
var effectMap = /* @__PURE__ */ new WeakMap();
function assertFunction(fn, name) {
  if (typeof fn !== "function") {
    throw new TypeError(`simplyflow/state: ${name}() expects a function`);
  }
}
function assertNotRecursive(fn) {
  if (effectStack.includes(fn)) {
    throw new Error("Recursive update() call", { cause: fn });
  }
}
function effectSignal(fn) {
  let connectedSignal = signals.get(fn);
  if (!connectedSignal) {
    connectedSignal = signal({ current: null });
    signals.set(fn, connectedSignal);
  }
  return connectedSignal;
}
function setEffectResult(connectedSignal, result) {
  if (result instanceof Promise) {
    result.then((value) => {
      connectedSignal.current = value;
    });
  } else {
    connectedSignal.current = result;
  }
}
function runTracked(compute, connectedSignal, fn, effectType, args = [compute, computeStack, signalStack]) {
  if (signalStack.includes(connectedSignal)) {
    throw new Error("Cyclical dependency in update() call", { cause: fn });
  }
  clearListeners(compute);
  compute.effectFunction = fn;
  compute.effectType = effectType;
  computeStack.push(compute);
  signalStack.push(connectedSignal);
  let result;
  try {
    result = fn(...args);
  } finally {
    computeStack.pop();
    signalStack.pop();
    setEffectResult(connectedSignal, result);
  }
}
function runListeners(listeners, signal2, context) {
  const currentEffect = computeStack[computeStack.length - 1];
  for (const listener of listeners) {
    if (listener !== currentEffect && listener?.needsUpdate) {
      if (listener.scheduleClock) {
        listener.scheduleClock();
      } else {
        if (signal2 && tracing && tracers.length) {
          callTracers("set", signal2, context, listener);
        }
        listener();
      }
    }
    clearContext(listener);
  }
}
function effect(fn) {
  assertFunction(fn, "effect");
  assertNotRecursive(fn);
  effectStack.push(fn);
  const connectedSignal = effectSignal(fn);
  const compute = function computeEffect() {
    runTracked(compute, connectedSignal, fn, effect);
  };
  compute.fn = fn;
  effectMap.set(connectedSignal, compute);
  compute();
  return connectedSignal;
}
function destroy(connectedSignal, { flush = false } = {}) {
  if (!isSignal(connectedSignal)) {
    throw new TypeError("simplyflow/state: destroy() expects an effect signal");
  }
  const compute = effectMap.get(connectedSignal);
  if (!compute) {
    return;
  }
  compute.destroy?.(flush);
  clearListeners(compute);
  if (compute.fn) {
    signals.delete(compute.fn);
    const index = effectStack.findIndex((fn) => fn === compute.fn);
    if (index !== -1) {
      effectStack.splice(index, 1);
    }
  }
  effectMap.delete(connectedSignal);
}
function batch(fn) {
  assertFunction(fn, "batch");
  batchDepth++;
  let result;
  try {
    result = fn();
  } finally {
    const finish = () => {
      batchDepth--;
      if (!batchDepth) {
        runBatchedListeners();
      }
    };
    if (result instanceof Promise) {
      result.then(finish, finish);
    } else {
      finish();
    }
  }
  return result;
}
function runBatchedListeners() {
  const listeners = batchedListeners;
  batchedListeners = /* @__PURE__ */ new Set();
  const clocked = /* @__PURE__ */ new Set();
  const ready = /* @__PURE__ */ new Set();
  for (const listener of listeners) {
    if (listener.scheduleClock) {
      clocked.add(listener);
    } else {
      ready.add(listener);
    }
  }
  runListeners(clocked);
  runListeners(ready);
}
function scheduleTimeout(run, delay) {
  const timer = globalThis.setTimeout(run, delay);
  return () => globalThis.clearTimeout(timer);
}
function throttledEffect(fn, throttleTime, { schedule = scheduleTimeout } = {}) {
  assertFunction(fn, "throttledEffect");
  if (!Number.isFinite(throttleTime) || throttleTime < 0) {
    throw new TypeError("simplyflow/state: throttledEffect() expects throttleTime to be a non-negative number");
  }
  assertNotRecursive(fn);
  effectStack.push(fn);
  const connectedSignal = effectSignal(fn);
  let throttledUntil = 0;
  let hasChange = true;
  let cancelPending = null;
  const compute = function computeEffect() {
    const now = Date.now();
    if (throttledUntil > now) {
      hasChange = true;
      scheduleUpdate();
      return;
    }
    runTracked(compute, connectedSignal, fn, throttledEffect);
    hasChange = false;
    throttledUntil = Date.now() + throttleTime;
  };
  function scheduleUpdate() {
    if (cancelPending) {
      return;
    }
    const delay = Math.max(0, throttledUntil - Date.now());
    cancelPending = schedule(() => {
      cancelPending = null;
      if (hasChange) {
        compute();
      }
    }, delay);
  }
  compute.fn = fn;
  compute.destroy = (flush) => {
    try {
      if (flush && hasChange) {
        throttledUntil = 0;
        compute();
      }
    } finally {
      cancelPending?.();
      cancelPending = null;
      hasChange = false;
    }
  };
  effectMap.set(connectedSignal, compute);
  try {
    compute();
  } catch (error) {
    destroy(connectedSignal);
    throw error;
  }
  return connectedSignal;
}

// node_modules/@muze-labs/simplyflow-model/src/index.mjs
var destroyedModels = /* @__PURE__ */ new WeakSet();
var cleanups = /* @__PURE__ */ new WeakMap();
var SimplyFlowModel = class {
  /**
   * Creates a new datamodel, with a state property that contains
   * all the data passed to this constructor
   * @param state	Object with all the data for this model
   * @throws Error if state is not set
   */
  constructor(state) {
    if (!state) {
      throw new Error("no options set");
    }
    if (state.data == null || typeof state.data[Symbol.iterator] !== "function") {
      console.warn("SimplyFlowModel: options.data is not iterable");
    }
    this.state = signal(state);
    if (!this.state.options) {
      this.state.options = {};
    }
    this.view = effect(() => this.state.data);
    this.effects = [this.view];
  }
  /**
   * Adds an effect to run whenever a signal it depends on
   * changes. this.state is the usual signal.
   * The `fn` function param is not itself an effect, but must return
   * and effect function. `fn` takes one param, which is the data signal.
   * This signal will always have at least a `current` property.
   * The result of the effect function is pushed on to the this.effects
   * list. And the last effect added is set as this.view
   */
  addEffect(fn) {
    if (destroyedModels.has(raw(this))) {
      throw new Error("simplyflow/model: cannot add an effect to a destroyed model");
    }
    if (!fn || typeof fn !== "function") {
      throw new Error("addEffect requires an effect function as its parameter", { cause: fn });
    }
    const dataSignal = this.effects[this.effects.length - 1];
    const connectedSignal = fn.call(this, dataSignal);
    if (!isSignal(connectedSignal)) {
      throw new Error("addEffect function parameter must return a Signal", { cause: fn });
    }
    this.view = connectedSignal;
    this.effects.push(this.view);
  }
  destroy() {
    if (destroyedModels.has(raw(this))) {
      return;
    }
    destroyedModels.add(raw(this));
    for (const cleanup of cleanups.get(raw(this)) || []) cleanup();
    cleanups.delete(raw(this));
    for (const output of this.effects.toReversed()) {
      destroy(output);
    }
  }
};
function model(options) {
  return new SimplyFlowModel(options);
}
function inputRows(data, options, sortKey) {
  const rows = data.current;
  const mode = options.track;
  if (mode === "collection") {
    void options.revision;
    return raw(rows);
  }
  if (mode === "field" || !trackRows) return rows;
  if (sortKey !== void 0) return trackRows(rows, [sortKey]);
  if (mode !== "indexed") return rows;
  const fields = options.fields;
  if (!Array.isArray(fields) || !fields.length) return rows;
  return trackRows(rows, fields);
}
function comparator(key, direction) {
  const sign = direction === "asc" ? 1 : -1;
  return (a, b) => {
    const x = a?.[key], y = b?.[key];
    if (x === y) return 0;
    if (x === void 0 || x > y) return sign;
    if (y === void 0 || x < y) return -sign;
    return 0;
  };
}
function sort(options = {}) {
  return function(data) {
    const defaultSort = (a, b) => {
      const sort2 = this.state.options.sort;
      return sort2.sortBy ? comparator(sort2.sortBy, sort2.sortDirection || sort2.direction)(a, b) : 0;
    };
    this.state.options.sort = {
      direction: "asc",
      sortBy: null,
      sortFn: defaultSort,
      revision: 0,
      ...options
    };
    return throttledEffect(() => {
      const sort2 = this.state.options.sort;
      const direction = sort2?.sortDirection || sort2?.direction;
      if (sort2?.sortBy && direction) {
        const trackedSortFn = sort2.sortFn;
        const sortFn = raw(sort2).sortFn || trackedSortFn;
        const compare = sortFn === defaultSort ? comparator(sort2.sortBy, direction) : (a, b) => sortFn.call(this, a, b);
        const key = sortFn === defaultSort ? sort2.sortBy : void 0;
        return inputRows(data, sort2, key).toSorted(compare);
      }
      return data.current;
    }, 50);
  };
}
function paging(options = {}) {
  return function(data) {
    this.state.options.paging = Object.assign({
      page: 1,
      pageSize: 20,
      max: 1
    }, options);
    return throttledEffect(() => {
      return batch(() => {
        const paging2 = this.state.options.paging;
        if (!paging2.pageSize) {
          paging2.pageSize = 20;
        }
        paging2.max = Math.ceil(data.current.length / paging2.pageSize);
        paging2.page = Math.max(1, Math.min(paging2.max, paging2.page));
        const start = (paging2.page - 1) * paging2.pageSize;
        const end = start + paging2.pageSize;
        return data.current.slice(start, end);
      });
    }, 50);
  };
}
function filter(options) {
  if (!options?.name || typeof options.name !== "string") {
    throw new Error("filter requires options.name to be a string");
  }
  if (!options.matches || typeof options.matches !== "function") {
    throw new Error("filter requires options.matches to be a function");
  }
  return function(data) {
    if (this.state.options[options.name]) {
      throw new Error("a filter with this name already exists on this model");
    }
    this.state.options[options.name] = options.track === "collection" ? { revision: 0, ...options } : options;
    return throttledEffect(() => {
      const filterOptions = this.state.options[options.name];
      if (filterOptions.enabled) {
        const trackedMatches = filterOptions.matches;
        const matches = raw(filterOptions).matches || trackedMatches;
        return inputRows(data, filterOptions).filter((row) => matches.call(this, row));
      }
      return data.current;
    }, 50);
  };
}
function columns(options = {}, { sync = false } = {}) {
  const columnOptions = options?.columns && typeof options.columns === "object" ? options.columns : options;
  if (!columnOptions || typeof columnOptions !== "object" || Object.keys(columnOptions).length === 0) {
    throw new Error("columns requires options to be an object with at least one property");
  }
  return function(data) {
    this.state.options.columns = columnOptions;
    const projections = /* @__PURE__ */ new WeakMap();
    const project = () => {
      const visibleKeys = [];
      const columns2 = this.state.options.columns;
      for (let key of Object.keys(columns2)) {
        if (columns2[key]?.visible !== false) {
          visibleKeys.push(key);
        }
      }
      return data.current.map((input) => {
        const source = raw(input);
        let result = source && typeof source === "object" ? projections.get(source) : null;
        if (!result) {
          result = {};
          if (source && typeof source === "object") {
            projections.set(source, result);
          }
        }
        const keys = Object.keys(result);
        if (keys.some((key, i) => key !== visibleKeys[i])) {
          for (const key of keys) delete result[key];
        }
        for (let key of visibleKeys) {
          const value = input?.[key] ?? null;
          if (result[key] !== value) {
            result[key] = value;
          }
        }
        return result;
      });
    };
    return sync ? effect(project) : throttledEffect(project, 50);
  };
}
function scroll(options = {}) {
  return function(data) {
    this.state.options.scroll = {
      offset: 0,
      rowHeight: 26,
      rowCount: 20,
      itemsPerRow: 1,
      size: data.current.length,
      ...options
    };
    const settings = this.state.options.scroll;
    const container = raw(settings.container);
    const scrollbar = raw(settings.scrollbar) || container?.querySelector("[data-flow-scrollbar]");
    const height = () => Math.max(1, Number(settings.rowHeight) || 1);
    const width = () => Math.max(1, Math.floor(settings.itemsPerRow) || 1);
    const measure = () => batch(() => {
      const pixels = container.clientHeight || container.getBoundingClientRect().height;
      settings.rowCount = Math.ceil(pixels / height());
      settings.offset = Math.max(0, Math.floor(container.scrollTop / height()) || 0);
    });
    if (container) {
      const win = container.ownerDocument?.defaultView || globalThis;
      let frame = null;
      const update = () => {
        if (frame !== null) return;
        if (!win.requestAnimationFrame) return measure();
        frame = win.requestAnimationFrame(() => {
          frame = null;
          measure();
        });
      };
      const observer = win.ResizeObserver ? new win.ResizeObserver(update) : null;
      observer?.observe(container);
      container.addEventListener("scroll", update, { passive: true });
      const geometry = effect(measure);
      const cleanup = () => {
        if (frame !== null) win.cancelAnimationFrame(frame);
        container.removeEventListener("scroll", update);
        observer?.disconnect();
        destroy(geometry);
      };
      const key = raw(this);
      if (!cleanups.has(key)) cleanups.set(key, []);
      cleanups.get(key).push(cleanup);
    }
    return effect(() => {
      const items = data.current;
      const perRow = width();
      const rows = Math.ceil(items.length / perRow);
      if (scrollbar) {
        const size = rows * height();
        settings.size = size;
        scrollbar.style.height = size + "px";
      }
      settings.data = items;
      const count = Math.max(0, Math.floor(settings.rowCount) || 0);
      const offset = Math.max(0, Math.floor(settings.offset) || 0);
      const start = Math.min(offset, Math.max(0, rows - count));
      return items.slice(start * perRow, (start + count) * perRow);
    });
  };
}
export {
  batch,
  columns,
  destroy,
  effect,
  filter,
  model,
  paging,
  raw,
  scroll,
  sort
};
