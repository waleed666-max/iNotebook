export const APP_VERSION = "1.0.2";

export const VERSION_CHECK_URL = "https://i-noteboook.vercel.app/version.json";

export const isNewerVersion = (remote = "", current = APP_VERSION) => {
  const rParts = String(remote).split(".").map((n) => parseInt(n, 10) || 0);
  const cParts = String(current).split(".").map((n) => parseInt(n, 10) || 0);
  const len = Math.max(rParts.length, cParts.length);
  for (let i = 0; i < len; i++) {
    const r = rParts[i] || 0;
    const c = cParts[i] || 0;
    if (r > c) return true;
    if (r < c) return false;
  }
  return false;
};
