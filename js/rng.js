function wrap(next) {
  return {
    next,
    int(n) {
      return Math.floor(this.next() * n);
    },
    pick(items) {
      return items[this.int(items.length)];
    },
    shuffle(items) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = this.int(i + 1);
        const swap = copy[i];
        copy[i] = copy[j];
        copy[j] = swap;
      }
      return copy;
    },
  };
}

export function mathRng() {
  return wrap(() => Math.random());
}

/** Deterministic generator so tests can replay a deal from a seed. */
export function rngFrom(seed) {
  let a = seed >>> 0;
  return wrap(() => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
}
