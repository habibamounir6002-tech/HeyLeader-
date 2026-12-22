export const DEMO_ROLE_KEY = "sanad_demo_role";
export const DEMO_NAME_KEY = "sanad_demo_name";

export function readDemoName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DEMO_NAME_KEY)?.trim() ?? "";
}

export function saveDemoName(name: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_NAME_KEY, name.trim());
}

export function clearDemoIdentity() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_ROLE_KEY);
  window.localStorage.removeItem(DEMO_NAME_KEY);
}
