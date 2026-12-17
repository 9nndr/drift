// shortcut: 5 free tries, then 30s doubling (max 15m); uses device clock, so changing it skips the wait.
const FREE_ATTEMPTS = 5;
const BASE_WAIT_MS = 30_000;
const MAX_WAIT_MS = 15 * 60_000;

export function pinLockRemainingMs(now = Date.now()) {
  const until = Number(localStorage.getItem("drift_pin_lock_until") || 0);
  return Math.max(0, until - now);
}

export function recordPinFailure(now = Date.now()) {
  const fails = Number(localStorage.getItem("drift_pin_fails") || 0) + 1;
  localStorage.setItem("drift_pin_fails", String(fails));
  if (fails < FREE_ATTEMPTS) return 0;
  const waitMs = Math.min(BASE_WAIT_MS * 2 ** (fails - FREE_ATTEMPTS), MAX_WAIT_MS);
  localStorage.setItem("drift_pin_lock_until", String(now + waitMs));
  return waitMs;
}

export function clearPinFailures() {
  localStorage.removeItem("drift_pin_fails");
  localStorage.removeItem("drift_pin_lock_until");
}
