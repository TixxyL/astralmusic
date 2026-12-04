import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

const NAMES = {
  nightcore: "Nightcore",
  vaporwave: "Vaporwave",
  bassboost: "Bass boost",
  "8d": "8D",
  karaoke: "Karaoke",
};

export const data = new SlashCommandBuilder()
  .setName("filter")
  .setDescription("Activa o quita un efecto de audio")
  .setContexts(InteractionContextType.Guild)
  .addStringOption((o) =>
    o
      .setName("efecto")
      .setDescription("Elegir uno que ya está activo lo apaga")
      .setRequired(true)
      .addChoices(
        { name: "Nightcore", value: "nightcore" },
        { name: "Vaporwave", value: "vaporwave" },
        { name: "Bass boost", value: "bassboost" },
        { name: "8D", value: "8d" },
        { name: "Karaoke (quita la voz)", value: "karaoke" },
        { name: "Quitar todos los efectos", value: "clear" },
      ),
  );

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  await interaction.deferReply();
  const fm = player.filterManager;
  const effect = interaction.options.getString("efecto", true);

  if (effect === "clear") {
    await fm.resetFilters();
    await fm.clearEQ();
    player.setData("bassboost", false);
    return replyInfo(interaction, "✨ Efectos quitados.");
  }

  let enabled;
  switch (effect) {
    case "nightcore":
      await fm.toggleNightcore();
      enabled = fm.filters.nightcore;
      break;
    case "vaporwave":
      await fm.toggleVaporwave();
      enabled = fm.filters.vaporwave;
      break;
    case "8d":
      await fm.toggleRotation(0.2);
      enabled = fm.filters.rotation;
      break;
    case "karaoke":
      await fm.toggleKaraoke();
      enabled = fm.filters.karaoke;
      break;
    case "bassboost": {
      enabled = !player.getData("bassboost");
      if (enabled) await fm.setEQPreset("BassboostMedium");
      else await fm.clearEQ();
      player.setData("bassboost", enabled);
      break;
    }
  }

  return replyInfo(
    interaction,
    enabled ? `🎛️ **${NAMES[effect]}** activado (tarda unos segundos en notarse).` : `🎛️ **${NAMES[effect]}** desactivado.`,
  );
}
