import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { baseEmbed } from "./embeds.js";
import { formatDuration, plural, progressBar, trackLength, trackLink } from "./format.js";

export const LOOP_LABELS = {
  off: "Desactivado",
  track: "Canción 🔂",
  queue: "Cola 🔁",
};

export function requesterMention(track) {
  const id = track?.requester?.id;
  return id ? `<@${id}>` : "Desconocido";
}

/** Embed que se manda cada vez que empieza una canción */
export function nowPlayingEmbed(player, track) {
  const embed = baseEmbed()
    .setAuthor({ name: "Reproduciendo ahora" })
    .setDescription(`### ${trackLink(track)}\n${track.info.author ?? ""}`)
    .addFields(
      { name: "Duración", value: trackLength(track), inline: true },
      { name: "Pedida por", value: requesterMention(track), inline: true },
      { name: "En cola", value: plural(player.queue.tracks.length, "canción", "canciones"), inline: true },
    );
  if (track.info.artworkUrl) embed.setThumbnail(track.info.artworkUrl);
  return embed;
}

/** Embed de /nowplaying con barra de progreso */
export function progressEmbed(player) {
  const track = player.queue.current;
  const position = player.position;
  const bar = track.info.isStream
    ? "🔴 EN VIVO"
    : `\`${formatDuration(position)}\` ${progressBar(position, track.info.duration)} \`${formatDuration(track.info.duration)}\``;

  const embed = baseEmbed()
    .setAuthor({ name: player.paused ? "En pausa ⏸️" : "Reproduciendo ahora" })
    .setDescription(`### ${trackLink(track)}\n${track.info.author ?? ""}\n\n${bar}`)
    .addFields(
      { name: "Pedida por", value: requesterMention(track), inline: true },
      { name: "Volumen", value: `${player.volume}%`, inline: true },
      { name: "Repetir", value: LOOP_LABELS[player.repeatMode] ?? "Desactivado", inline: true },
    );
  if (track.info.artworkUrl) embed.setThumbnail(track.info.artworkUrl);
  return embed;
}

/** Botones de control debajo del mensaje de "Reproduciendo ahora" */
export function controlButtons(player, { disabled = false } = {}) {
  const paused = player?.paused ?? false;
  const loopOn = player && player.repeatMode !== "off";

  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("music:pause")
        .setEmoji(paused ? "▶️" : "⏸️")
        .setStyle(paused ? ButtonStyle.Success : ButtonStyle.Secondary)
        .setDisabled(disabled),
      new ButtonBuilder()
        .setCustomId("music:skip")
        .setEmoji("⏭️")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(disabled),
      new ButtonBuilder()
        .setCustomId("music:stop")
        .setEmoji("⏹️")
        .setStyle(ButtonStyle.Danger)
        .setDisabled(disabled),
      new ButtonBuilder()
        .setCustomId("music:loop")
        .setEmoji(player?.repeatMode === "track" ? "🔂" : "🔁")
        .setStyle(loopOn ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setDisabled(disabled),
      new ButtonBuilder()
        .setCustomId("music:shuffle")
        .setEmoji("🔀")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(disabled),
    ),
  ];
}

/** Desactiva los botones del último mensaje de "Reproduciendo ahora" */
export async function disableLastNowPlaying(client, player) {
  const ref = player.getData("npMessage");
  if (!ref) return;
  player.deleteData("npMessage");
  try {
    const channel = client.channels.cache.get(ref.channelId);
    const message = await channel?.messages.fetch(ref.messageId);
    await message?.edit({ components: controlButtons(null, { disabled: true }) });
  } catch {
    // El mensaje pudo haberse borrado; no pasa nada
  }
}

/** Siguiente modo de repetición: off → track → queue → off */
export function nextLoopMode(mode) {
  return mode === "off" ? "track" : mode === "track" ? "queue" : "off";
}
