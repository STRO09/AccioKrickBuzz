// intervalMs: time between deliveries (demo must stay <= 3000, including game changes)
// breakMs: pause between innings, 0 = none
const defaults = { startDelayMs: 5000, intervalMs: 5_000, breakMs: 60_000 };
const overrides = { demo: { breakMs: 0, startDelayMs: 1000 } };

export const simulationConfig = (matchId) => ({ ...defaults, ...overrides[matchId] });