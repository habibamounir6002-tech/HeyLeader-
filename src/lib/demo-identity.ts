export const DEMO_ROLE_KEY = "sanad_demo_role";
export const DEMO_NAME_KEY = "sanad_demo_name";
export const DEMO_SESSION_KEY = "sanad_demo_session";

export function readDemoName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DEMO_NAME_KEY)?.trim() ?? "";
}

export function saveDemoName(name: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_NAME_KEY, name.trim());
}

export function readDemoSession(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(DEMO_SESSION_KEY)?.trim() ?? "";
}

export function startDemoSession(): string {
  const sessionId = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(DEMO_SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function clearDemoIdentity() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_ROLE_KEY);
  window.localStorage.removeItem(DEMO_NAME_KEY);
  window.sessionStorage.removeItem(DEMO_SESSION_KEY);
}
