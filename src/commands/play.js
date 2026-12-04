import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { otherBotInChannel, suggestFreeBot } from "../bots.js";
import { config } from "../config.js";
import { infoEmbed, replyError } from "../utils/embeds.js";
import { escapeTitle, formatDuration, isUrl, plural, trackLength, trackLink, truncate } from "../utils/format.js";
import { isSpotifyLink, loadSpotify } from "../utils/spotify.js";
import { permissionProblem, voiceProblem } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("play")
  .setDescription("Reproduce una canción o playlist (nombre o link)")
  .setContexts(InteractionContextType.Guild)
  .addStringOption((o) =>
    o
      .setName("cancion")
      .setDescription("Nombre de la canción o link (YouTube, Spotify, SoundCloud...)")
      .setRequired(true)
      .setAutocomplete(true),
  )
  .addBooleanOption((o) => o.setName("siguiente").setDescription("Ponerla al inicio de la cola en vez de al final"));

export async function execute(interaction) {
  const { lavalink } = interaction.client;
  if (!lavalink.useable) {
    return replyError(interaction, "El servidor de música (Lavalink) no está conectado. Intenta en un momento.");
  }

  const userChannelId = interaction.member?.voice?.channelId;
  if (!userChannelId) return replyError(interaction, "Tienes que estar en un canal de voz.");

  // ¿Otro de los bots de música ya está en tu canal? Entonces que sea ese
  const sibling = otherBotInChannel(interaction.client, interaction.guildId, userChannelId);
  if (sibling) {
    return replyError(interaction, `<@${sibling.user.id}> ya está en tu canal. Usa su \`/play\` para agregar canciones.`);
  }

  let existing = lavalink.getPlayer(interaction.guildId);
  if (existing?.voiceChannelId && existing.voiceChannelId !== userChannelId) {
    if (!existing.queue.current && !existing.queue.tracks.length) {
      // Estaba sin música esperando para salirse: lo traemos a tu canal
      existing.setData("silentDestroy", true);
      await existing.destroy("Movido a otro canal").catch(() => {});
      existing = undefined;
    } else {
      const tip = suggestFreeBot(interaction.client, interaction.guildId);
      return replyError(interaction, `Ya estoy poniendo música en <#${existing.voiceChannelId}>.${tip ? `\n${tip}` : ""}`);
    }
  }

  // Sin player propio, el bot puede entrar a tu canal (Discord lo mueve si estaba en otro)
  const problem = (existing ? voiceProblem(interaction, existing) : null) ?? (existing?.connected ? null : permissionProblem(interaction));
  if (problem) return replyError(interaction, problem);

  await interaction.deferReply();

  const query = interaction.options.getString("cancion", true).trim();
  const playNext = interaction.options.getBoolean("siguiente") ?? false;

  const player =
    existing ??
    lavalink.createPlayer({
      guildId: interaction.guildId,
      voiceChannelId: interaction.member.voice.channelId,
      textChannelId: interaction.channelId,
      selfDeaf: true,
      volume: config.defaultVolume,
    });

  // Si el player es nuevo y no encontramos nada, lo destruimos para no quedarnos en el canal
  const cleanupIfIdle = async () => {
    if (!existing && !player.queue.current && !player.queue.tracks.length) {
      await player.destroy("Sin resultados").catch(() => {});
    }
  };

  try {
    if (!player.connected) await player.connect();
  } catch (error) {
    console.error("[play] No pude conectarme al canal de voz:", error);
    await cleanupIfIdle();
    return replyError(interaction, "No pude entrar al canal de voz.");
  }

  let loaded;
  try {
    loaded = isSpotifyLink(query)
      ? await loadFromSpotify(query, interaction)
      : await loadFromLavalink(query, player, interaction);
  } catch (error) {
    console.error("[play] Error buscando:", error);
    await cleanupIfIdle();
    return replyError(interaction, error.userMessage ?? "Hubo un error buscando esa canción. Revisa la consola de Lavalink.");
  }

  if (loaded.error) {
    await cleanupIfIdle();
    return replyError(interaction, loaded.error);
  }

  const { tracks, playlist } = loaded;
  let embed;
  if (playlist) {
    await player.queue.add(tracks, playNext ? 0 : undefined);
    const total = tracks.reduce((sum, t) => sum + (t.info.isStream ? 0 : t.info.duration ?? 0), 0);
    const name = escapeTitle(playlist.name ?? "Playlist");
    embed = infoEmbed(
      `${playlist.icon ?? "📃"} **${playlist.uri ? `[${name}](${playlist.uri})` : name}** añadida` +
        `\n**${plural(tracks.length, "canción", "canciones")}** · ${formatDuration(total)}`,
    );
    if (playlist.thumbnail) embed.setThumbnail(playlist.thumbnail);
  } else {
    const track = tracks[0];
    await player.queue.add(track, playNext ? 0 : undefined);
    const willPlayNow = !player.queue.current;
    const position = playNext ? 1 : player.queue.tracks.length;
    embed = infoEmbed(
      willPlayNow
        ? `🎶 Poniendo ${trackLink(track)} \`${trackLength(track)}\``
        : `➕ Añadida a la cola: ${trackLink(track)} \`${trackLength(track)}\`\nPosición **#${position}**`,
    );
    if (track.info.artworkUrl && !willPlayNow) embed.setThumbnail(track.info.artworkUrl);
  }

  // El canal de texto donde se anuncian las canciones es el último donde usaron /play
  player.textChannelId = interaction.channelId;
  player.options.textChannelId = interaction.channelId;

  if (!player.queue.current) {
    try {
      await player.play({ paused: false });
    } catch (error) {
      // Pasa cuando ninguna canción de Spotify se pudo encontrar en YouTube
      console.warn("[play] No se pudo iniciar:", error.message);
      await cleanupIfIdle();
      return replyError(interaction, "No pude encontrar esas canciones en YouTube. Intenta con el nombre de la canción.");
    }
  }

  return interaction.editReply({ embeds: [embed] });
}

/** Nombre, link o búsqueda normal → Lavalink (YouTube, SoundCloud, etc.) */
async function loadFromLavalink(query, player, interaction) {
  const result = await player.search(isUrl(query) ? query : { query, source: config.defaultSearch }, interaction.user);

  if (result.loadType === "error") {
    const reason = result.exception?.message ? `\n\`${truncate(result.exception.message, 200)}\`` : "";
    return { error: `No pude cargar eso.${reason}` };
  }
  if (result.loadType === "empty" || !result.tracks?.length) {
    return { error: `No encontré resultados para **${escapeTitle(query)}**.` };
  }
  if (result.loadType === "playlist") {
    return {
      tracks: result.tracks,
      playlist: {
        name: result.playlist?.name ?? result.playlist?.title,
        uri: result.playlist?.uri,
        thumbnail: result.playlist?.thumbnail,
      },
    };
  }
  return { tracks: [result.tracks[0]], playlist: null };
}

/**
 * Link de Spotify → canciones "sin resolver" (solo título/artista/duración).
 * lavalink-client busca cada una en YouTube Music justo antes de reproducirla,
 * así una playlist de 100 canciones se agrega al instante.
 */
async function loadFromSpotify(query, interaction) {
  let sp;
  try {
    sp = await loadSpotify(query);
  } catch (error) {
    error.userMessage = `No pude leer ese link de Spotify. ${error.message?.includes("Spotify") ? error.message : ""}`.trim();
    throw error;
  }
  if (!sp.tracks.length) return { error: "Esa playlist de Spotify está vacía (o es privada)." };

  const { utils } = interaction.client.lavalink;
  const tracks = sp.tracks.map((t) =>
    utils.buildUnresolvedTrack(
      {
        title: t.title,
        author: t.author,
        duration: t.duration,
        // los tracks de playlists no traen portada propia; la de YouTube se queda
        artworkUrl: sp.type === "track" || sp.type === "album" ? sp.image ?? undefined : undefined,
      },
      interaction.user,
    ),
  );

  if (sp.type === "track") return { tracks, playlist: null };
  const icons = { album: "💿", artist: "🎤", playlist: "🟢" };
  return { tracks, playlist: { name: sp.name, uri: sp.url, thumbnail: sp.image, icon: icons[sp.type] } };
}

/** Sugerencias mientras escriben en /play */
export async function autocomplete(interaction) {
  const { lavalink } = interaction.client;
  const typed = interaction.options.getFocused().trim();
  const echo = typed ? [{ name: truncate(typed, 100), value: truncate(typed, 100) }] : [];

  if (typed.length < 2 || isUrl(typed) || !lavalink.useable) return interaction.respond(echo).catch(() => {});

  try {
    const node = lavalink.nodeManager.leastUsedNodes()[0];
    // Discord da 3 s para responder; cortamos a los 2.5 s
    const result = await Promise.race([
      node.search({ query: typed, source: config.defaultSearch }, interaction.user),
      new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
    ]);

    const choices = (result?.tracks ?? [])
      .filter((t) => t.info.uri && t.info.uri.length <= 100)
      .slice(0, 10)
      .map((t) => ({
        name: truncate(`${t.info.title} — ${t.info.author} (${trackLength(t)})`, 100),
        value: t.info.uri,
      }));

    await interaction.respond(choices.length ? choices : echo);
  } catch {
    await interaction.respond(echo).catch(() => {});
  }
}
