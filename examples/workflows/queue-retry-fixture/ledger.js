// The store accepts one row per job ID.
export function makeLedger(store) {
  return {
    has: (id) => store.contains(id),
    markSent: (id) => store.insertIfAbsent(id),
  };
}
