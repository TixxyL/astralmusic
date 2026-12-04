// Links de Spotify SIN credenciales: leemos la página pública "embed" de Spotify
// (la del reproductor que se incrusta en webs) para sacar título, artista y duración.
// Luego lavalink-client busca cada canción en YouTube Music justo antes de tocarla.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const spotifyUri = require("spotify-uri");
const { parseData } = require("spotify-url-info");

const SUPPORTED = new Set(["track", "album", "playlist", "artist"]);
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
};

export function isSpotifyLink(text) {
  return /^(https?:\/\/)?(open\.spotify\.com|spotify\.link|spotify\.app\.link)\//i.test(text.trim()) || /^spotify:/i.test(text.trim());
}

/** Los links cortos (spotify.link/...) redirigen al link normal */
async function expandShortLink(url) {
  if (!/spotify\.(link|app\.link)/i.test(url)) return url;
  const res = await fetch(url, { headers: HEADERS, redirect: "follow", signal: AbortSignal.timeout(8000) });
  const final = res.url;
  if (/open\.spotify\.com/i.test(final)) return final;
  // A veces la redirección viene dentro del HTML
  const html = await res.text();
  return html.match(/https:\/\/open\.spotify\.com\/[a-z-]+\/(track|album|playlist|artist)\/[A-Za-z0-9]+/i)?.[0] ?? url;
}

function artistsOf(item) {
  if (Array.isArray(item.artists) && item.artists.length) {
    return item.artists.map((a) => a.name).filter(Boolean).join(", ");
  }
  return item.subtitle ?? "";
}

function biggestImage(data) {
  const list = data.coverArt?.sources || data.images || data.visualIdentity?.image || [];
  return list.reduce((best, img) => ((img.width ?? 0) > (best?.width ?? 0) ? img : best), null)?.url ?? null;
}

function openUrl(uri) {
  const [, type, id] = String(uri ?? "").split(":");
  return type && id ? `https://open.spotify.com/${type}/${id}` : null;
}

/**
 * Devuelve { type, name, url, image, tracks: [{ title, author, duration, spotifyUrl }] }
 * Las playlists/álbumes traen máximo lo que muestra el reproductor de Spotify (≈100).
 */
export async function loadSpotify(link) {
  const url = await expandShortLink(link.trim());

  let parsed;
  try {
    // quita /intl-es/ y similares que a veces trae el link
    parsed = spotifyUri.parse(url.replace(/open\.spotify\.com\/intl-[a-z]{2}(-[a-z]{2})?\//i, "open.spotify.com/"));
  } catch {
    throw new Error("Ese link de Spotify no es válido.");
  }
  if (!SUPPORTED.has(parsed.type)) {
    throw new Error("Solo puedo leer canciones, álbumes, playlists y artistas de Spotify.");
  }

  const embedUrl = `https://open.spotify.com/embed/${parsed.type}/${parsed.id}`;
  const res = await fetch(embedUrl, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
  if (res.status === 404) throw new Error("No encontré eso en Spotify (¿la playlist es privada?).");
  if (!res.ok) throw new Error(`Spotify respondió HTTP ${res.status}.`);

  const data = parseData(await res.text());
  const items = data.trackList?.length ? data.trackList : [data];

  const tracks = items
    .filter((t) => !t.entityType || t.entityType === "track")
    .map((t) => ({
      title: t.title || t.name,
      author: artistsOf(t),
      duration: Number(t.duration) || undefined,
      spotifyUrl: openUrl(t.uri),
    }))
    .filter((t) => t.title);

  return {
    type: parsed.type,
    name: data.name || data.title,
    url: openUrl(data.uri) ?? url,
    image: biggestImage(data),
    tracks,
  };
}
