// Leitner spaced repetition. A deck is { ideaId: { box, due } }. All functions are pure.
export const INTERVALS = [0, 1, 3, 7, 16, 35]; // days
const DAY = 86_400_000;

export const save = (deck, id, now) => (deck[id] ? deck : { ...deck, [id]: { box: 0, due: now } });

export const remove = (deck, id) => {
  const { [id]: _, ...rest } = deck;
  return rest;
};

export function grade(deck, id, correct, now) {
  if (!deck[id]) return deck;
  const box = correct ? Math.min(deck[id].box + 1, INTERVALS.length - 1) : 0;
  return { ...deck, [id]: { box, due: now + INTERVALS[box] * DAY } };
}

export const due = (deck, now) =>
  Object.keys(deck)
    .filter((id) => deck[id].due <= now)
    .sort((a, b) => deck[a].due - deck[b].due);

export function parseDeck(json) {
  try {
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(
      Object.entries(raw).filter(([, c]) => Number.isInteger(c?.box) && c.box >= 0 && c.box < INTERVALS.length && Number.isFinite(c.due)),
    );
  } catch {
    return {};
  }
}
