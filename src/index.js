import { createMusicBot } from "./bot.js";
import { bots } from "./bots.js";
import { config } from "./config.js";

console.log(`🎵 Iniciando ${config.tokens.length} bot(s) de música...`);

// Un cliente por token (DISCORD_TOKEN, DISCORD_TOKEN_2, DISCORD_TOKEN_3...)
let loggedIn = 0;
for (const [i, token] of config.tokens.entries()) {
  const client = createMusicBot(i + 1);
  try {
    await client.login(token);
    bots.push(client);
    loggedIn++;
  } catch (error) {
    console.error(`❌ [Bot ${i + 1}] No pude iniciar sesión. ¿El token es correcto?`, error.message);
    await client.destroy().catch(() => {});
  }
  // pequeña pausa entre logins para no saturar a Discord
  await new Promise((r) => setTimeout(r, 1500));
}

if (!loggedIn) {
  console.error("❌ Ningún bot pudo iniciar sesión. Revisa los tokens del .env");
  process.exit(1);
}

// Apagado limpio (Ctrl+C o botón Stop del panel)
async function shutdown(signal) {
  console.log(`\n${signal} recibido, apagando...`);
  for (const client of bots) {
    for (const player of client.lavalink.players.values()) {
      player.setData("silentDestroy", true);
      await player.destroy("Bot apagado").catch(() => {});
    }
    await client.destroy().catch(() => {});
  }
  process.exit(0);
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (error) => console.error("[unhandledRejection]", error));
