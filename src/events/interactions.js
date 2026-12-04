import { Events, MessageFlags } from "discord.js";
import { commands } from "../commands/index.js";
import { errorEmbed, infoEmbed, replyError } from "../utils/embeds.js";
import { trackLink } from "../utils/format.js";
import { LOOP_LABELS, controlButtons, nextLoopMode } from "../utils/player-ui.js";
import { voiceProblem } from "../utils/voice.js";

const byName = new Map(commands.map((c) => [c.data.name, c]));

function ephemeral(interaction, embed) {
  const payload = { embeds: [embed], flags: MessageFlags.Ephemeral };
  return (interaction.replied || interaction.deferred ? interaction.followUp(payload) : interaction.reply(payload)).catch(
    () => {},
  );
}

/** Botones de ⏯️ ⏭️ ⏹️ 🔁 🔀 debajo de "Reproduciendo ahora" */
async function handleMusicButton(interaction) {
  const action = interaction.customId.split(":")[1];
  const player = interaction.client.lavalink.getPlayer(interaction.guildId);

  if (!player?.queue.current) {
    await interaction.update({ components: controlButtons(null, { disabled: true }) }).catch(() => {});
    return ephemeral(interaction, errorEmbed("Ya no hay música sonando."));
  }
  const problem = voiceProblem(interaction, player);
  if (problem) return ephemeral(interaction, errorEmbed(problem));

  const user = `<@${interaction.user.id}>`;

  switch (action) {
    case "pause": {
      if (player.paused) await player.resume();
      else await player.pause();
      return interaction.update({ components: controlButtons(player) });
    }
    case "skip": {
      const skipped = player.queue.current;
      await player.skip(0, false);
      return interaction.reply({ embeds: [infoEmbed(`⏭️ ${user} saltó ${trackLink(skipped)}`)] });
    }
    case "stop": {
      player.setData("silentDestroy", true);
      await player.destroy(`Detenido por ${interaction.user.username}`);
      return interaction.reply({ embeds: [infoEmbed(`⏹️ ${user} detuvo la música.`)] });
    }
    case "loop": {
      const mode = nextLoopMode(player.repeatMode);
      await player.setRepeatMode(mode);
      await interaction.update({ components: controlButtons(player) });
      return ephemeral(interaction, infoEmbed(`🔁 Repetir: **${LOOP_LABELS[mode]}**`));
    }
    case "shuffle": {
      if (player.queue.tracks.length < 2) return ephemeral(interaction, errorEmbed("Necesito al menos 2 canciones en la cola."));
      await player.queue.shuffle();
      return interaction.reply({ embeds: [infoEmbed(`🔀 ${user} revolvió la cola.`)] });
    }
  }
}

export function registerInteractionEvents(client) {
  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.inCachedGuild()) return;

    try {
      if (interaction.isAutocomplete()) {
        return await byName.get(interaction.commandName)?.autocomplete?.(interaction);
      }

      if (interaction.isChatInputCommand()) {
        const command = byName.get(interaction.commandName);
        if (!command) return replyError(interaction, "Ese comando ya no existe.");
        return await command.execute(interaction);
      }

      if (interaction.isButton() && interaction.customId.startsWith("music:")) {
        return await handleMusicButton(interaction);
      }
    } catch (error) {
      console.error(`[interacción] ${interaction.commandName ?? interaction.customId}:`, error);
      if (interaction.isRepliable()) await replyError(interaction, "Algo salió mal ejecutando eso. Revisa la consola del bot.");
    }
  });
}
