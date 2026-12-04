// Lista de todos los bots de música que corren en este proceso.
// Sirve para que un bot ocupado pueda recomendar a otro que esté libre.

/** @type {import("discord.js").Client[]} */
export const bots = [];

function others(client) {
  return bots.filter((b) => b !== client && b.isReady());
}

/** ¿Otro de nuestros bots ya está tocando en ese canal de voz? */
export function otherBotInChannel(client, guildId, channelId) {
  if (!channelId) return null;
  return others(client).find((b) => b.lavalink.getPlayer(guildId)?.voiceChannelId === channelId) ?? null;
}

/** Un bot que esté en el servidor y no esté en ningún canal de voz */
export function freeBot(client, guildId) {
  return (
    others(client).find(
      (b) => b.guilds.cache.has(guildId) && b.lavalink.useable && !b.lavalink.getPlayer(guildId),
    ) ?? null
  );
}

/** Texto para mandar a la gente con otro bot (o avisar que todos están ocupados) */
export function suggestFreeBot(client, guildId) {
  const free = freeBot(client, guildId);
  if (free) return `Usa a <@${free.user.id}>, está libre (elige su \`/play\` en la lista de comandos).`;
  return bots.length > 1 ? "Todos los bots de música están ocupados ahora mismo." : "";
}
