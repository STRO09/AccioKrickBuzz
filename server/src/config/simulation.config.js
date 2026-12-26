// intervalMs: time between deliveries (demo must stay <= 3000, including game changes)
// breakMs: pause between innings, 0 = none
const defaults = { intervalMs: 2000, breakMs: 30_000 };
const overrides = { demo: { breakMs: 0 } };

export const simulationConfig = (matchId) => ({ ...defaults, ...overrides[matchId] });