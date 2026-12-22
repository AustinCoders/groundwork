const KEY = "gw:chunk-reload-at";

export function isChunkError(message: string): boolean {
  return /ChunkLoadError|Failed to load chunk|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    message
  );
}

export function reloadForNewDeploy(message: string): boolean {
  if (typeof window === "undefined" || !isChunkError(message)) return false;
  let last = 0;
  try {
    last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
