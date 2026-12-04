import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { baseEmbed, replyError } from "../utils/embeds.js";
import { formatDuration, plural, trackLength, trackLink } from "../utils/format.js";
import { LOOP_LABELS, requesterMention } from "../utils/player-ui.js";
import { getActivePlayer } from "../utils/voice.js";

const PER_PAGE = 10;

export const data = new SlashCommandBuilder()
  .setName("queue")
  .setDescription("Muestra la cola de canciones")
  .setContexts(InteractionContextType.Guild)
  .addIntegerOption((o) => o.setName("pagina").setDescription("Página de la cola").setMinValue(1));

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const { tracks, current } = player.queue;
  const pages = Math.max(1, Math.ceil(tracks.length / PER_PAGE));
  const page = interaction.options.getInteger("pagina") ?? 1;
  if (page > pages) return replyError(interaction, `Solo hay **${pages}** página(s).`);

  const start = (page - 1) * PER_PAGE;
  const lines = tracks
    .slice(start, start + PER_PAGE)
    .map((t, i) => `\`${start + i + 1}.\` ${trackLink(t)} \`${trackLength(t)}\` · ${requesterMention(t)}`);

  const remaining = current.info.isStream ? 0 : Math.max(0, current.info.duration - player.position);
  const total = remaining + tracks.reduce((sum, t) => sum + (t.info.isStream ? 0 : t.info.duration ?? 0), 0);

  const embed = baseEmbed()
    .setTitle("🎶 Cola de reproducción")
    .setDescription(
      `**Sonando:** ${trackLink(current)} \`${trackLength(current)}\`\n\n` +
        (lines.length ? lines.join("\n") : "*No hay más canciones en la cola. Agrega con `/play`.*"),
    )
    .setFooter({
      text: `Página ${page}/${pages} · ${plural(tracks.length, "canción", "canciones")} en cola · ${formatDuration(total)} en total · Repetir: ${LOOP_LABELS[player.repeatMode]}`,
    });

  return interaction.reply({ embeds: [embed] });
}
