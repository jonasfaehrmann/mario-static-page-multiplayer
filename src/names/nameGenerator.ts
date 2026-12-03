const ADJECTIVES = [
  "Fuzzy","Jolly","Sprinting","Frozen","Sparkly","Sleepy","Zesty",
  "Wobbly","Grumpy","Bouncy","Sneaky","Dizzy","Chunky","Wiggly",
];
const NOUNS = [
  "Mango","Walrus","Narwhal","Avocado","Penguin","Flamingo","Llama",
  "Capybara","Platypus","Axolotl","Porcupine","Salamander","Blobfish",
];

function fnv1a(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function nameFromId(id: string): string {
  const h = fnv1a(id);
  const adj = ADJECTIVES[(h >>> 16) % ADJECTIVES.length];
  const noun = NOUNS[(h & 0xffff) % NOUNS.length];
  return `${adj} ${noun}`;
}
