/** 215000 → "3:35" · 3725000 → "1:02:05" */
export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "0:00";
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** "1:30" → 90000 · "1:02:05" → 3725000 · "90" → 90000 · inválido → null */
export function parseTime(input) {
  const text = String(input).trim();
  if (!/^\d+(:\d{1,2}){0,2}$/.test(text)) return null;
  const parts = text.split(":").map(Number);
  let seconds = 0;
  for (const p of parts) seconds = seconds * 60 + p;
  return seconds * 1000;
}

/** Barra de progreso: ▬▬▬▬🔘▬▬▬▬▬▬ */
export function progressBar(position, duration, size = 14) {
  if (!duration || duration <= 0) return "🔴 EN VIVO";
  const ratio = Math.min(1, Math.max(0, position / duration));
  const index = Math.min(size - 1, Math.round(ratio * (size - 1)));
  return "▬".repeat(index) + "🔘" + "▬".repeat(size - 1 - index);
}

export function truncate(text, max) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Quita caracteres que rompen el markdown de los links [titulo](url) */
export function escapeTitle(text) {
  return truncate(String(text ?? "Desconocido"), 80).replace(/[[\]()*_`~|\\]/g, "");
}

export function trackLink(track) {
  const title = escapeTitle(track.info.title);
  return track.info.uri ? `[${title}](${track.info.uri})` : title;
}

export function trackLength(track) {
  return track.info.isStream ? "EN VIVO" : formatDuration(track.info.duration);
}

export function isUrl(text) {
  return /^https?:\/\//i.test(String(text).trim());
}

/** plural(1, "canción", "canciones") → "1 canción" */
export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
