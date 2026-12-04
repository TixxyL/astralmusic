import { PermissionFlagsBits } from "discord.js";
import { errorEmbed, infoEmbed } from "../utils/embeds.js";
import { formatDuration, trackLink, truncate } from "../utils/format.js";
import { controlButtons, disableLastNowPlaying, nowPlayingEmbed } from "../utils/player-ui.js";
import { clearAloneTimer } from "./voice.js";

const DESTROY_MESSAGES = {
  QueueEmpty: "👋 Me salí porque se acabó la cola. Usa `/play` para seguir.",
  Alone: "👋 Me salí porque me quedé solo en el canal.",
  Disconnected: "👋 Me sacaron del canal de voz, así que vacié la cola.",
  ChannelDeleted: "👋 Borraron el canal de voz, así que vacié la cola.",
  TrackErrorMaxTracksErroredPerTime: "⚠️ Fallaron varias canciones seguidas, así que me detuve.",
  TrackStuckMaxTracksErroredPerTime: "⚠️ Varias canciones se trabaron seguidas, así que me detuve.",
  NodeReconnectFail: "⚠️ Perdí la conexión con el servidor de música (Lavalink).",
};

/** Canal de texto donde se anuncian las canciones, si el bot puede escribir ahí */
function textChannelOf(client, player) {
  const channel = player.textChannelId ? client.channels.cache.get(player.textChannelId) : null;
  if (!channel?.isTextBased()) return null;
  const perms = channel.permissionsFor?.(channel.guild.members.me);
  if (perms && !perms.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
    return null;
  }
  return channel;
}

async function send(client, player, payload) {
  const channel = textChannelOf(client, player);
  if (!channel) return null;
  return channel.send(payload).catch((error) => {
    console.warn(`[lavalink] No pude mandar mensaje en ${channel.id}:`, error.message);
    return null;
  });
}

export function registerLavalinkEvents(client) {
  const { lavalink } = client;

  // ─── Estado del nodo Lavalink ─────────────────────────────
  lavalink.nodeManager
    .on("connect", (node) => console.log(`✅ Lavalink conectado (${node.options.host}:${node.options.port})`))
    .on("reconnecting", (node) => console.warn(`🔄 Reconectando a Lavalink (${node.id})...`))
    .on("disconnect", (node, reason) =>
      console.warn(`⚠️ Lavalink desconectado (${node.id}):`, reason?.reason || reason?.code || "sin motivo"),
    )
    .on("error", (node, error) => console.error(`❌ Error en Lavalink (${node.id}):`, error?.message ?? error));

  // ─── Reproducción ─────────────────────────────────────────
  lavalink.on("trackStart", async (player, track) => {
    if (!track) return;
    await disableLastNowPlaying(client, player);
    const message = await send(client, player, {
      embeds: [nowPlayingEmbed(player, track)],
      components: controlButtons(player),
    });
    if (message) player.setData("npMessage", { channelId: message.channelId, messageId: message.id });
  });

  lavalink.on("trackError", async (player, track, payload) => {
    // payload es un Error cuando falla buscar en YouTube una canción de Spotify
    const resolveFailed = payload instanceof Error;
    const reason = resolveFailed ? payload.message : payload?.exception?.message ?? "error desconocido";
    console.warn(`[trackError] ${track?.info?.title ?? "(sin resolver)"}:`, reason);
    const what = track?.info?.title ? trackLink(track) : "una canción de la lista";
    await send(client, player, {
      embeds: [
        errorEmbed(
          resolveFailed
            ? `No encontré ${what} en YouTube, la salto.`
            : `No pude reproducir ${what}.\n\`${truncate(reason, 180)}\``,
        ),
      ],
    });
  });

  lavalink.on("trackStuck", async (player, track, payload) => {
    console.warn(`[trackStuck] ${track?.info?.title} (${payload?.thresholdMs} ms)`);
    await send(client, player, {
      embeds: [errorEmbed(`${track ? trackLink(track) : "La canción"} se trabó, la salto.`)],
    });
  });

  lavalink.on("playerQueueEmptyStart", async (player, timeoutMs) => {
    await disableLastNowPlaying(client, player);
    await send(client, player, {
      embeds: [infoEmbed(`✅ Se acabó la cola. Me salgo en **${formatDuration(timeoutMs)}** si nadie agrega más con \`/play\`.`)],
    });
  });

  lavalink.on("playerDestroy", async (player, reason) => {
    clearAloneTimer(client, player.guildId);
    await disableLastNowPlaying(client, player);
    if (player.getData("silentDestroy")) return;
    const text = DESTROY_MESSAGES[reason];
    if (text) await send(client, player, { embeds: [infoEmbed(text)] });
  });

  lavalink.on("playerSocketClosed", (player, payload) => {
    // 4014 = expulsado del canal, 4006 = sesión inválida; Lavalink suele recuperarse solo
    if (payload?.code && payload.code !== 1000) {
      console.warn(`[voz] Socket cerrado en ${player.guildId}: ${payload.code} ${payload.reason ?? ""}`);
    }
  });
}
