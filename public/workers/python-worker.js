/* Worker Python (Pyodide, CDN jsDelivr). Chargé comme worker d'origine opaque (URL data:) : aucun accès aux cookies ni au DOM de l'application. */
const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const MAX_OUTPUT = 100000;
let pyodide = null;
let loadPromise = null;
let sent = 0;
let buffer = [];

function flush(id) {
  if (buffer.length) {
    self.postMessage({ type: "out", id, chunks: buffer });
    buffer = [];
  }
}
function emit(id, stream, text) {
  if (sent >= MAX_OUTPUT) return;
  sent += text.length;
  if (sent >= MAX_OUTPUT) text = text.slice(0, Math.max(0, text.length - (sent - MAX_OUTPUT))) + "\n… sortie tronquée (trop volumineuse)\n";
  buffer.push({ stream, text });
  if (buffer.length >= 20) flush(id);
}

const HARNESS = `
import ast, json

def __oa_run_tests(src, ns):
    tree = ast.parse(src)
    total = len(tree.body)
    passed = 0
    for node in tree.body:
        seg = ast.get_source_segment(src, node) or ""
        try:
            exec(compile(ast.Module([node], []), "<tests>", "exec"), ns)
            passed += 1
        except AssertionError as e:
            detail = str(e).strip()
            if isinstance(node, ast.Assert) and isinstance(node.test, ast.Compare) and len(node.test.ops) == 1 and not detail:
                try:
                    left = eval(compile(ast.Expression(node.test.left), "<tests>", "eval"), ns)
                    right = eval(compile(ast.Expression(node.test.comparators[0]), "<tests>", "eval"), ns)
                    detail = "valeur obtenue : %r — valeur attendue : %r" % (left, right)
                except Exception:
                    pass
            return json.dumps({"passed": False, "total": total, "passedCount": passed, "test": seg, "message": detail})
        except Exception as e:
            return json.dumps({"passed": False, "total": total, "passedCount": passed, "test": seg, "message": "%s : %s" % (type(e).__name__, e)})
    return json.dumps({"passed": True, "total": total, "passedCount": passed})
`;

function ensureLoaded() {
  if (!loadPromise) {
    loadPromise = (async () => {
      importScripts(PYODIDE_BASE + "pyodide.js");
      pyodide = await self.loadPyodide({ indexURL: PYODIDE_BASE });
      pyodide.runPython(HARNESS);
    })();
    loadPromise.catch(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}

function cleanTraceback(message) {
  const lines = String(message).split("\n");
  const first = lines.findIndex((l) => l.includes('File "<exec>"') || l.includes('File "<tests>"'));
  if (first === -1) return lines.filter((l) => !l.includes("/lib/python") && !l.includes("_pyodide")).join("\n").trim();
  const head = lines.find((l) => l.startsWith("Traceback")) || "Traceback (most recent call last):";
  return [head, ...lines.slice(first)].join("\n").trim();
}

function friendly(text) {
  return text.replace(/EOFError: EOF when reading a line/, "EOFError: le programme attend une saisie (input()) mais aucune valeur n'a été fournie. Renseignez-les dans « Entrées » (une par ligne).");
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type === "init") {
    try {
      await ensureLoaded();
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({ type: "fatal", error: String((err && err.message) || err) });
    }
    return;
  }
  if (msg.type !== "run") return;
  const id = msg.id;
  try {
    await ensureLoaded();
  } catch (err) {
    self.postMessage({ type: "fatal", id, error: String((err && err.message) || err) });
    return;
  }
  sent = 0;
  buffer = [];
  const stdin = Array.isArray(msg.stdin) ? msg.stdin.slice() : [];
  pyodide.setStdout({ batched: (s) => emit(id, "stdout", s + "\n") });
  pyodide.setStderr({ batched: (s) => emit(id, "stderr", s + "\n") });
  pyodide.setStdin({ stdin: () => (stdin.length ? stdin.shift() : undefined) });
  self.postMessage({ type: "started", id });
  const ns = pyodide.globals.get("dict")();
  try {
    try {
      await pyodide.loadPackagesFromImports(msg.code);
      await pyodide.runPythonAsync(msg.code, { globals: ns });
    } catch (err) {
      flush(id);
      self.postMessage({ type: "result", id, status: "error", error: friendly(cleanTraceback(err && err.message ? err.message : err)) });
      return;
    }
    let check;
    if (typeof msg.tests === "string" && msg.tests.trim()) {
      try {
        const run = pyodide.globals.get("__oa_run_tests");
        check = JSON.parse(run(msg.tests, ns));
        run.destroy();
      } catch (err) {
        check = { passed: false, total: 0, passedCount: 0, message: friendly(cleanTraceback(err && err.message ? err.message : err)) };
      }
    }
    flush(id);
    self.postMessage({ type: "result", id, status: "ok", check });
  } finally {
    ns.destroy();
  }
};
