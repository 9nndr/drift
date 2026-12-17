// tiktokHistory.js — local search history for the TikTok account finder
import { Filesystem, Share } from "../../utils/index.js";

const KEY = "drift_tiktok_history";
const LIMIT = 300;

export function loadTikTokHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return arr.filter((e) => e && typeof e === "object" && e.username);
  } catch (_) {
    return [];
  }
}

export function saveTikTokHistory(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify((list || []).slice(0, LIMIT)));
  } catch (_) {}
}

export function addTikTokHistoryEntry(profile, query) {
  if (!profile || !profile.username) return loadTikTokHistory();
  const list = loadTikTokHistory();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ts: Date.now(),
    query: query || "",
    username: profile.username,
    displayName: profile.displayName || "",
    avatarUrl: profile.avatarUrl || "",
    profile,
  };
  const rest = list.filter(
    (e) => String(e.username).toLowerCase() !== String(entry.username).toLowerCase(),
  );
  rest.unshift(entry);
  saveTikTokHistory(rest);
  return loadTikTokHistory();
}

export function removeTikTokHistoryEntry(id) {
  const list = loadTikTokHistory().filter((e) => e.id !== id);
  saveTikTokHistory(list);
  return list;
}

export function clearTikTokHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch (_) {}
}

function buildPayload() {
  return {
    app: "Drift",
    kind: "tiktok-lookup-history",
    version: 1,
    exportedAt: new Date().toISOString(),
    entries: loadTikTokHistory(),
  };
}

export async function exportTikTokHistory() {
  const body = JSON.stringify(buildPayload(), null, 2);
  const stamp = new Date().toISOString().slice(0, 10);
  const name = `drift-tiktok-history-${stamp}.json`;
  if (Filesystem && Share) {
    const res = await Filesystem.writeFile({
      path: name,
      data: body,
      directory: "CACHE",
      encoding: "utf8",
    });
    await Share.share({
      title: "Drift TikTok history",
      url: res.uri,
      dialogTitle: "Drift TikTok history",
    });
    return name;
  }
  const blob = new Blob([body], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return name;
}

export function importTikTokHistoryFromText(text) {
  const parsed = JSON.parse(text);
  const incoming = Array.isArray(parsed) ? parsed : parsed?.entries || [];
  if (!Array.isArray(incoming)) throw new Error("Invalid history file");
  const map = new Map();
  const keyOf = (e) => String(e?.username || "").toLowerCase();
  [...loadTikTokHistory(), ...incoming].forEach((e) => {
    if (!e || typeof e !== "object" || !e.username) return;
    const k = keyOf(e);
    if (!k || map.has(k)) return;
    map.set(k, {
      id: e.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ts: Number(e.ts) || Date.now(),
      query: e.query || "",
      username: e.username,
      displayName: e.displayName || "",
      avatarUrl: e.avatarUrl || "",
      profile: e.profile || null,
    });
  });
  const merged = [...map.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  saveTikTokHistory(merged);
  return loadTikTokHistory().length;
}
