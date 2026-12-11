/* Worker SQL (sql.js / SQLite en WebAssembly, CDN jsDelivr). Origine opaque (URL data:). */
const SQLJS_BASE = "https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/";
const MAX_ROWS = 500;
let SQL = null;
let loadPromise = null;

function ensureLoaded() {
  if (!loadPromise) {
    loadPromise = (async () => {
      importScripts(SQLJS_BASE + "sql-wasm.js");
      SQL = await self.initSqlJs({ locateFile: (f) => SQLJS_BASE + f });
    })();
    loadPromise.catch(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}

function open(setup) {
  const db = new SQL.Database();
  if (setup && setup.trim()) db.run(setup);
  return db;
}

function toTables(results) {
  return results.map((r) => ({ columns: r.columns, rows: r.values.slice(0, MAX_ROWS), total: r.values.length }));
}

function norm(v) {
  if (v === null || v === undefined) return "∅";
  if (typeof v === "number") return "n:" + Math.round(v * 1e9) / 1e9;
  return "s:" + String(v);
}
const rowKey = (row) => JSON.stringify(row.map(norm));

function compare(student, reference, ordered) {
  if (!student) return { passed: false, message: "Votre requête ne renvoie aucun résultat : utilisez un SELECT." };
  if (student.columns.length !== reference.columns.length)
    return { passed: false, message: "Nombre de colonnes différent : " + student.columns.length + " obtenue(s), " + reference.columns.length + " attendue(s) (" + reference.columns.join(", ") + ")." };
  if (student.values.length !== reference.values.length)
    return { passed: false, message: "Nombre de lignes différent : " + student.values.length + " obtenue(s), " + reference.values.length + " attendue(s)." };
  const a = student.values.map(rowKey);
  const b = reference.values.map(rowKey);
  if (ordered) {
    const i = a.findIndex((k, idx) => k !== b[idx]);
    if (i !== -1) return { passed: false, message: "La ligne " + (i + 1) + " ne correspond pas au résultat attendu (vérifiez les valeurs et l'ordre du tri)." };
  } else {
    const rest = b.slice();
    for (const k of a) {
      const j = rest.indexOf(k);
      if (j === -1) return { passed: false, message: "Le résultat contient des valeurs différentes de celles attendues." };
      rest.splice(j, 1);
    }
  }
  return { passed: true };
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
  self.postMessage({ type: "started", id });
  let db;
  try {
    db = open(msg.setup);
  } catch (err) {
    self.postMessage({ type: "result", id, status: "error", error: "Erreur dans le script d'initialisation : " + String(err.message || err) });
    return;
  }
  try {
    const results = db.exec(msg.code);
    const tables = toTables(results);
    let check;
    if (typeof msg.tests === "string" && msg.tests.trim()) {
      const refDb = open(msg.setup);
      try {
        const ref = refDb.exec(msg.tests);
        const last = ref.length ? ref[ref.length - 1] : null;
        if (!last) check = { passed: false, message: "La requête de référence ne renvoie aucun résultat." };
        else {
          const mine = results.length ? results[results.length - 1] : null;
          const res = compare(mine, last, /order\s+by/i.test(msg.tests));
          check = { passed: res.passed, total: 1, passedCount: res.passed ? 1 : 0, message: res.message };
        }
      } finally {
        refDb.close();
      }
    }
    self.postMessage({ type: "result", id, status: "ok", tables, changes: results.length === 0 ? db.getRowsModified() : undefined, check });
  } catch (err) {
    self.postMessage({ type: "result", id, status: "error", error: String((err && err.message) || err) });
  } finally {
    db.close();
  }
};
