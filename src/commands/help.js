import { InteractionContextType, MessageFlags, SlashCommandBuilder } from "discord.js";
import { baseEmbed } from "../utils/embeds.js";

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("Lista de comandos del bot de música")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const embed = baseEmbed()
    .setTitle("🎵 Comandos de música")
    .setDescription(
      [
        "`/play <canción>` — Pone una canción o playlist (nombre o link)",
        "`/pause` · `/resume` — Pausa / reanuda",
        "`/skip [hasta]` — Salta la canción (o hasta una posición)",
        "`/stop` — Detiene todo y saca al bot",
        "`/queue [página]` — Muestra la cola",
        "`/nowplaying` — Canción actual con progreso",
        "`/volume [nivel]` — Volumen de 1 a 150",
        "`/loop [modo]` — Repetir canción o cola",
        "`/shuffle` — Revuelve la cola",
        "`/seek <tiempo>` — Ir a un minuto (ej. 1:30)",
        "`/remove <posición>` — Quita una canción de la cola",
        "`/clear` — Vacía la cola",
        "`/filter <efecto>` — Nightcore, vaporwave, bass boost, 8D, karaoke",
      ].join("\n"),
    )
    .setFooter({
      text: "También puedes usar los botones debajo de \"Reproduciendo ahora\". Si un bot está ocupado en otro canal, usa otro de los bots de música.",
    });

  return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}
