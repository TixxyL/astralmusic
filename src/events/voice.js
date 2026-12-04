import { Events } from "discord.js";
import { config } from "../config.js";

/** "botId:guildId" → timeout de "me quedé solo" (cada bot lleva su propia cuenta) */
const aloneTimers = new Map();
const keyOf = (client, guildId) => `${client.user?.id}:${guildId}`;

export function clearAloneTimer(client, guildId) {
  const key = keyOf(client, guildId);
  const timer = aloneTimers.get(key);
  if (timer) clearTimeout(timer);
  aloneTimers.delete(key);
}

function humansIn(client, channelId) {
  const channel = client.channels.cache.get(channelId);
  if (!channel?.isVoiceBased()) return 0;
  return channel.members.filter((m) => !m.user.bot).size;
}

function checkAlone(client, guildId) {
  const player = client.lavalink.getPlayer(guildId);
  if (!player?.voiceChannelId) return clearAloneTimer(client, guildId);

  if (humansIn(client, player.voiceChannelId) > 0) return clearAloneTimer(client, guildId);
  const key = keyOf(client, guildId);
  if (aloneTimers.has(key)) return; // ya está contando

  aloneTimers.set(
    key,
    setTimeout(() => {
      aloneTimers.delete(key);
      const current = client.lavalink.getPlayer(guildId);
      if (current?.voiceChannelId && humansIn(client, current.voiceChannelId) === 0) {
        current.destroy("Alone").catch(() => {});
      }
    }, config.leaveWhenAloneMs),
  );
}

export function registerVoiceEvents(client) {
  client.on(Events.VoiceStateUpdate, (oldState, newState) => {
    const guildId = newState.guild.id;
    const player = client.lavalink.getPlayer(guildId);
    if (!player) return;

    const involvesBotChannel =
      oldState.channelId === player.voiceChannelId ||
      newState.channelId === player.voiceChannelId ||
      newState.id === client.user.id;
    if (!involvesBotChannel) return;

    // Pequeña espera para que lavalink-client actualice el canal si movieron al bot
    setTimeout(() => checkAlone(client, guildId), 1000);
  });
}
