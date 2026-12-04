import { ActivityType, Client, Events, GatewayIntentBits } from "discord.js";
import { LavalinkManager } from "lavalink-client";
import { commands } from "./commands/index.js";
import { config } from "./config.js";
import { registerInteractionEvents } from "./events/interactions.js";
import { registerLavalinkEvents } from "./events/lavalink.js";
import { registerVoiceEvents } from "./events/voice.js";

/**
 * Crea UN bot de música (su propio cliente de Discord + su propia conexión a Lavalink).
 * Todos los bots comparten el mismo servidor Lavalink y el mismo código.
 * @param {number} number Número del bot (1, 2, 3...) solo para los logs
 */
export function createMusicBot(number) {
  const client = new Client({
    // Solo lo necesario: servidores + estados de voz (no hace falta leer mensajes)
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
  });
  client.botNumber = number;

  client.lavalink = new LavalinkManager({
    nodes: [{ ...config.lavalink, id: `principal-${number}` }],
    // Así Lavalink le pide a Discord entrar/salir de canales de voz
    sendToShard: (guildId, payload) => client.guilds.cache.get(guildId)?.shard?.send(payload),
    autoSkip: true,
    emitNewSongsOnly: true, // no repetir el mensaje de "Reproduciendo" cuando está en loop de canción
    catchLifeCycleRejections: true, // que un error interno de la librería no tumbe el bot
    autoSkipOnResolveError: true, // si una canción de Spotify no se encuentra en YouTube, salta a la siguiente
    playerOptions: {
      defaultSearchPlatform: config.defaultSearch,
      clientBasedPositionUpdateInterval: 150,
      useUnresolvedData: true, // en canciones de Spotify, mostrar el título/artista de Spotify
      // Guardamos solo lo necesario de quien pidió la canción
      requesterTransformer: (user) => ({ id: user.id, username: user.username }),
      onDisconnect: { destroyPlayer: true },
      onEmptyQueue: { destroyAfterMs: config.leaveAfterQueueEndMs },
    },
    queueOptions: { maxPreviousTracks: 25 },
  });

  // Sin esto Lavalink nunca recibe los datos de voz y no suena nada
  client.on(Events.Raw, (packet) => client.lavalink.sendRawData(packet));

  registerInteractionEvents(client);
  registerLavalinkEvents(client);
  registerVoiceEvents(client);

  client.once(Events.ClientReady, async (c) => {
    console.log(`🤖 [Bot ${number}] Conectado como ${c.user.tag}`);

    try {
      await client.lavalink.init({ id: c.user.id, username: c.user.username });
    } catch (error) {
      console.error(`❌ [Bot ${number}] No pude iniciar Lavalink:`, error);
    }

    // Registrar los comandos slash (cada bot tiene los suyos)
    const body = commands.map((cmd) => cmd.data.toJSON());
    try {
      if (config.guildId) {
        const guild = await c.guilds.fetch(config.guildId);
        await guild.commands.set(body);
        console.log(`📝 [Bot ${number}] ${body.length} comandos registrados en "${guild.name}"`);
      } else {
        await c.application.commands.set(body);
        console.log(`📝 [Bot ${number}] ${body.length} comandos registrados globalmente`);
      }
    } catch (error) {
      console.error(`❌ [Bot ${number}] No pude registrar los comandos:`, error);
    }

    c.user.setActivity({ name: "/play", type: ActivityType.Listening });
  });

  return client;
}
