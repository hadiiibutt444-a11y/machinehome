export function isSafeMediaPath(path: string) {
  if (!path || path.startsWith("/") || path.includes("//") || !/^[A-Za-z0-9._/-]+$/.test(path)) return false;
  return !path.split("/").some((segment) => segment === "." || segment === "..");
}