// client/src/lib/storage.ts
export function loadCollection<T = any>(name: string): T[] {
  try { return JSON.parse(localStorage.getItem("crm:" + name) || "[]"); } catch { return []; }
}
export function saveCollection(name: string, data: any[]) {
  localStorage.setItem("crm:" + name, JSON.stringify(data));
}
