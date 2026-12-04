// infra.web_storage_adapter — Ring 2 (infrastructure/adapters). Implements ports.storage_port.
// Browser localStorage with an in-memory fallback (private mode, previews, Node tests).
// PRIVACY RULE: only preference keys (pref.*) are accepted; no patient data is ever persisted.
// Injected at runtime by the single composition root (src/ui/pwa/composition-root.js).

const KEY_PATTERN = /^pref\.[a-z_]{1,40}$/;
const PREFIX = 'kine-algo:';

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

function checkKey(key) {
  if (typeof key !== 'string' || !KEY_PATTERN.test(key)) fail('INVALID_KEY', `Clave no permitida: ${key}. Solo preferencias pref.*`);
}

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; }
  };
}

function resolveStorage(explicit) {
  if (explicit) return { backend: 'custom', storage: explicit };
  try {
    const ls = globalThis.localStorage;
    if (ls) {
      const probe = `${PREFIX}__probe__`;
      ls.setItem(probe, '1');
      ls.removeItem(probe);
      return { backend: 'localStorage', storage: ls };
    }
  } catch { /* storage unavailable: fall through to memory */ }
  return { backend: 'memory', storage: memoryStorage() };
}

export function createWebStorageAdapter(options = {}) {
  let { backend, storage } = resolveStorage(options.storage);
  const safe = (fn, fallback) => {
    try { return fn(); } catch {
      // Storage threw (quota, revoked access): degrade to memory without crashing the UI.
      if (backend !== 'memory') { backend = 'memory'; storage = memoryStorage(); }
      return fallback;
    }
  };
  return {
    backend: () => backend,
    get(key) {
      checkKey(key);
      return safe(() => storage.getItem(PREFIX + key), null);
    },
    set(key, value) {
      checkKey(key);
      if (typeof value !== 'string' || value.length > 200) fail('INVALID_VALUE', 'Valor debe ser texto de hasta 200 caracteres');
      safe(() => storage.setItem(PREFIX + key, value), undefined);
    },
    remove(key) {
      checkKey(key);
      safe(() => storage.removeItem(PREFIX + key), undefined);
    },
    keys() {
      return safe(() => {
        const out = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
        }
        return out.sort();
      }, []);
    }
  };
}

// Contract self-check helper used by tests: exercises the port surface end to end.
export function contractRoundTrip(key, value) {
  const a = createWebStorageAdapter({ storage: memoryStorage() });
  a.set(key, value);
  const read = a.get(key);
  const keys = a.keys();
  a.remove(key);
  return { read, keys, afterRemove: a.get(key), backend: a.backend() };
}
