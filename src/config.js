import "dotenv/config";

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`❌ Falta la variable ${name} en el archivo .env (mira .env.example)`);
    process.exit(1);
  }
  return value;
}

function number(name, fallback, { min = -Infinity, max = Infinity } = {}) {
  const raw = Number(process.env[name]);
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(max, Math.max(min, raw));
}

/** DISCORD_TOKEN, DISCORD_TOKEN_2, DISCORD_TOKEN_3... (los vacíos se ignoran) */
function discordTokens() {
  const keys = Object.keys(process.env)
    .filter((k) => /^DISCORD_TOKEN(_\d+)?$/.test(k))
    .sort((a, b) => Number(a.split("_")[2] ?? 1) - Number(b.split("_")[2] ?? 1));
  const tokens = keys
    .map((k) => process.env[k]?.trim())
    .filter((t) => t && !/^PEGA_AQUI/i.test(t));
  const unique = [...new Set(tokens)];
  if (!unique.length) {
    console.error("❌ Falta DISCORD_TOKEN en el archivo .env (mira .env.example)");
    process.exit(1);
  }
  return unique;
}

export const config = {
  tokens: discordTokens(),
  guildId: process.env.GUILD_ID?.trim() || null,

  lavalink: {
    id: "principal",
    host: required("LAVALINK_HOST"),
    port: number("LAVALINK_PORT", 2333, { min: 1, max: 65535 }),
    authorization: required("LAVALINK_PASSWORD"),
    secure: process.env.LAVALINK_SECURE?.trim().toLowerCase() === "true",
  },

  defaultSearch: process.env.DEFAULT_SEARCH?.trim() || "ytmsearch",
  defaultVolume: number("DEFAULT_VOLUME", 70, { min: 1, max: 150 }),
  leaveAfterQueueEndMs: number("LEAVE_AFTER_QUEUE_END_MIN", 2, { min: 0 }) * 60_000,
  leaveWhenAloneMs: number("LEAVE_WHEN_ALONE_MIN", 1, { min: 0 }) * 60_000,
  embedColor: parseInt(process.env.EMBED_COLOR?.replace("#", "") || "9b7bff", 16) || 0x9b7bff,
};
