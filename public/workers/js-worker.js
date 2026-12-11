/* Worker JavaScript isolé. Chargé comme worker d'origine opaque (URL data:) : aucun accès aux cookies ni au DOM de l'application. */
const MAX_OUTPUT = 100000;
let sent = 0;
let buffer = [];
let currentId = 0;

function flush() {
  if (buffer.length) {
    self.postMessage({ type: "out", id: currentId, chunks: buffer });
    buffer = [];
  }
}
function emit(stream, text) {
  if (sent >= MAX_OUTPUT) return;
  sent += text.length;
  if (sent >= MAX_OUTPUT) text = text.slice(0, Math.max(0, text.length - (sent - MAX_OUTPUT))) + "\n… sortie tronquée (trop volumineuse)\n";
  buffer.push({ stream, text });
  if (buffer.length >= 20) flush();
}

function inspect(value, depth) {
  depth = depth || 0;
  if (typeof value === "string") return depth ? JSON.stringify(value) : value;
  if (typeof value === "function") return "[Function" + (value.name ? ": " + value.name : "") + "]";
  if (typeof value === "bigint") return value + "n";
  if (typeof value === "symbol") return value.toString();
  if (value instanceof Error) return value.name + ": " + value.message;
  if (value && typeof value === "object") {
    if (depth > 3) return Array.isArray(value) ? "[…]" : "{…}";
    try {
      if (Array.isArray(value)) return "[" + value.map((v) => inspect(v, depth + 1)).join(", ") + "]";
      if (value instanceof Map) return "Map(" + value.size + ") {" + Array.from(value).map(([k, v]) => inspect(k, depth + 1) + " => " + inspect(v, depth + 1)).join(", ") + "}";
      if (value instanceof Set) return "Set(" + value.size + ") {" + Array.from(value).map((v) => inspect(v, depth + 1)).join(", ") + "}";
      return "{" + Object.keys(value).map((k) => k + ": " + inspect(value[k], depth + 1)).join(", ") + "}";
    } catch (e) {
      return "[objet]";
    }
  }
  return String(value);
}
const fmt = (args) => args.map((a) => inspect(a)).join(" ") + "\n";

function makeConsole() {
  const c = {
    log: (...a) => emit("stdout", fmt(a)),
    info: (...a) => emit("stdout", fmt(a)),
    debug: (...a) => emit("stdout", fmt(a)),
    warn: (...a) => emit("stderr", fmt(a)),
    error: (...a) => emit("stderr", fmt(a)),
    table: (v) => emit("stdout", inspect(v) + "\n"),
  };
  return c;
}

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
}

class TestFailure extends Error {}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type === "init") {
    self.postMessage({ type: "ready" });
    return;
  }
  if (msg.type !== "run") return;
  currentId = msg.id;
  sent = 0;
  buffer = [];
  self.postMessage({ type: "started", id: msg.id });
  let phase = 1;
  let testCount = 0;
  const assert = (cond, message) => {
    testCount++;
    if (!cond) throw new TestFailure(message || "Assertion fausse");
  };
  const assertEquals = (actual, expected, message) => {
    testCount++;
    if (!deepEqual(actual, expected)) throw new TestFailure((message ? message + " — " : "") + "valeur obtenue : " + inspect(actual, 1) + " — valeur attendue : " + inspect(expected, 1));
  };
  const hasTests = typeof msg.tests === "string" && msg.tests.trim().length > 0;
  const body = msg.code + "\n;__oaPhase();\n" + (hasTests ? msg.tests : "");
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  try {
    const fn = new AsyncFunction("console", "assert", "assertEquals", "__oaPhase", '"use strict";\n' + body);
    await fn(makeConsole(), assert, assertEquals, () => {
      phase = 2;
    });
    flush();
    self.postMessage({ type: "result", id: msg.id, status: "ok", check: hasTests ? { passed: true, total: Math.max(testCount, 1), passedCount: Math.max(testCount, 1) } : undefined });
  } catch (err) {
    flush();
    const text = err instanceof Error ? (err.name === "Error" ? err.message : err.name + " : " + err.message) : String(err);
    if (phase === 2 && hasTests) {
      self.postMessage({ type: "result", id: msg.id, status: "ok", check: { passed: false, total: Math.max(testCount, 1), passedCount: Math.max(testCount - 1, 0), message: text } });
    } else {
      self.postMessage({ type: "result", id: msg.id, status: "error", error: text });
    }
  }
};
