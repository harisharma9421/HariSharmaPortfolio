let pendingDoorArrival = false;
let pendingDoorTitle = "";
let pendingDoorTimestamp = 0;

const ARRIVAL_TTL_MS = 15000;

/**
 * Signals that the visitor is stepping through a 3D Grand Staircase doorway
 * so the destination route can smoothly dissolve the golden portal veil on mount.
 */
export function markDoorArrival(title?: string) {
  pendingDoorArrival = true;
  pendingDoorTitle = title || "";
  pendingDoorTimestamp = Date.now();
}

/**
 * Reads the pending door-arrival flag idempotently (safe under React StrictMode double-init).
 * Safe for SSR because the flag is always false until a client click sets it.
 */
export function peekDoorArrival(): { arriving: boolean; title: string } {
  if (!pendingDoorArrival) return { arriving: false, title: "" };
  if (Date.now() - pendingDoorTimestamp > ARRIVAL_TTL_MS) {
    clearDoorArrival();
    return { arriving: false, title: "" };
  }
  return { arriving: true, title: pendingDoorTitle };
}

/**
 * Clears the pending door-arrival flag once the destination fade-out completes.
 */
export function clearDoorArrival() {
  pendingDoorArrival = false;
  pendingDoorTitle = "";
  pendingDoorTimestamp = 0;
}
