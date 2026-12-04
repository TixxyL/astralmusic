# 🎵 AstralMusic

Bots de música para Discord hechos para la comunidad de **Astrality**. Ponen canciones de **YouTube, Spotify y SoundCloud** en canales de voz, y un solo programa puede prender **varios bots a la vez** para que suenen varios canales al mismo tiempo.

![Node.js](https://img.shields.io/badge/Node.js-18.17%2B-339933?logo=nodedotjs&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)
![Lavalink](https://img.shields.io/badge/Lavalink-v4.2%2B-ff5555)
![Licencia](https://img.shields.io/badge/licencia-MIT-blue)

Puedes usar este código para montar tus propios bots: todo lo que necesitas está en este repo y en la carpeta [`docs/`](docs).

---

## ✨ Qué trae

- **`/play` con sugerencias**: mientras escribes el nombre de la canción te muestra resultados.
- **YouTube, Spotify y SoundCloud**: nombres, links, playlists y álbumes. Los links de Spotify funcionan **sin claves de Spotify**.
- **Botones** en el mensaje de "Reproduciendo ahora": pausar, saltar, detener, repetir y revolver.
- **Efectos de audio**: Nightcore, Vaporwave, Bass boost, 8D y Karaoke.
- **Varios bots en un solo proceso** (hasta los que quieras): si uno está ocupado, le dice a la gente cuál está libre.
- **Se sale solo** cuando se acaba la cola o se queda solo en el canal.
- **Sin base de datos**: no guarda nada de los usuarios (ver [Política de Privacidad](docs/privacidad.md)).

## 🧩 Cómo funciona

Son **dos programas** que trabajan juntos. Piénsalo como un DJ y su consola de sonido: los bots reciben los pedidos y Lavalink es el que suena.

```mermaid
flowchart LR
    U["👤 Usuario<br/>escribe /play"] --> B["🤖 Bots AstralMusic<br/>(Node.js, este repo)"]
    B -->|"qué canción tocar"| L["🎛️ Lavalink<br/>(Java)"]
    L -->|"busca y baja el audio"| Y["YouTube · SoundCloud"]
    L -->|"manda el audio"| V["🔊 Canal de voz<br/>de Discord"]
    B -.->|"lee título y artista"| S["Spotify"]
```

| Pieza | Qué hace | Necesita |
|---|---|---|
| **Bots** (`src/`) | Reciben los comandos, manejan la cola y los botones | Node.js 18.17 o más nuevo (recomendado 22) |
| **Lavalink** (`lavalink/`) | Busca la música y manda el audio a Discord | Java 17 o más nuevo, **Lavalink 4.2.0+** |

---

## 🚀 Inicio rápido

> ¿Primera vez? Sigue la [guía de instalación paso a paso](docs/instalacion.md). ¿Usas SparkedHost u otro panel Pterodactyl? Ve directo a [Hosting en Pterodactyl](docs/hosting-pterodactyl.md).

**1. Crea el bot en Discord** en el [Developer Portal](https://discord.com/developers/applications), copia su token e invítalo con este link (cambia `TU_CLIENT_ID`):

```
https://discord.com/oauth2/authorize?client_id=TU_CLIENT_ID&scope=bot+applications.commands&permissions=3230720
```

**2. Arranca Lavalink**: descarga [`Lavalink.jar`](https://github.com/lavalink-devs/Lavalink/releases/latest), ponlo en la carpeta `lavalink/`, cambia la contraseña en `application.yml` y corre:

```bash
cd lavalink
java -jar Lavalink.jar
```

**3. Arranca los bots**:

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
# llena el .env con tu token y los datos de Lavalink
npm start
```

**4. Pruébalo**: entra a un canal de voz y escribe `/play` con el nombre de una canción.

Si en un host YouTube no reproduce nada, lee [YouTube y Spotify](docs/youtube-y-spotify.md): en servidores de centros de datos hace falta iniciar sesión.

---

## 🎛️ Comandos

| Comando | Qué hace |
|---|---|
| `/play <canción> [siguiente]` | Pone una canción o playlist (nombre o link). Con `siguiente` la pone al inicio de la cola |
| `/pause` · `/resume` | Pausa / reanuda |
| `/skip [hasta]` | Salta la canción, o salta directo a una posición de la cola |
| `/stop` | Detiene todo, vacía la cola y saca al bot |
| `/queue [pagina]` | Muestra la cola |
| `/nowplaying` | Canción actual con barra de progreso |
| `/volume [nivel]` | Volumen de 1 a 150 |
| `/loop [modo]` | Repetir: apagado, canción o cola |
| `/shuffle` | Revuelve la cola |
| `/seek <tiempo>` | Va a un minuto exacto (`1:30` o `90`) |
| `/remove <posicion>` | Quita una canción de la cola |
| `/clear` | Vacía la cola (la canción actual sigue) |
| `/filter <efecto>` | Nightcore, Vaporwave, Bass boost, 8D, Karaoke o quitar efectos |
| `/help` | Lista de comandos |

## ⚙️ Configuración (`.env`)

| Variable | Para qué | Ejemplo |
|---|---|---|
| `DISCORD_TOKEN` | Token del bot principal | — |
| `DISCORD_TOKEN_2`, `_3`, `_4`… | Tokens de bots extra (opcional, ver [varios bots](docs/varios-bots.md)) | — |
| `GUILD_ID` | ID de tu servidor para que los comandos salgan al instante (opcional) | `123456789012345678` |
| `LAVALINK_HOST` | IP o dominio de Lavalink, sin `http://` | `127.0.0.1` |
| `LAVALINK_PORT` | Puerto de Lavalink | `2333` |
| `LAVALINK_PASSWORD` | La misma contraseña de `application.yml` | — |
| `LAVALINK_SECURE` | `true` solo si Lavalink está detrás de HTTPS | `false` |
| `DEFAULT_SEARCH` | Dónde busca el texto de `/play`: `ytmsearch`, `ytsearch` o `scsearch` | `ytmsearch` |
| `DEFAULT_VOLUME` | Volumen inicial (1–150) | `70` |
| `LEAVE_AFTER_QUEUE_END_MIN` | Minutos antes de salirse cuando se acaba la cola | `2` |
| `LEAVE_WHEN_ALONE_MIN` | Minutos antes de salirse si se queda solo | `1` |
| `EMBED_COLOR` | Color de los mensajes (hex sin `#`) | `9b7bff` |

## 📚 Documentación

| Guía | Para qué |
|---|---|
| [Instalación paso a paso](docs/instalacion.md) | Crear los bots en Discord y correr todo en tu PC |
| [Hosting en Pterodactyl](docs/hosting-pterodactyl.md) | SparkedHost y paneles parecidos: Divisor, Lavalink y bots |
| [YouTube y Spotify](docs/youtube-y-spotify.md) | Inicio de sesión de YouTube en hosts, Spotify sin claves, SoundCloud |
| [Varios bots](docs/varios-bots.md) | Hasta 4 (o más) bots en el mismo proceso |
| [Problemas comunes](docs/problemas-comunes.md) | Qué significa cada error y cómo arreglarlo |

## 🗂️ Estructura del proyecto

```
src/
  index.js            ← arranca un bot por cada token del .env
  bot.js              ← crea un bot: cliente de Discord + conexión a Lavalink
  bots.js             ← lista de bots (para recomendar uno libre)
  config.js           ← lee el .env
  commands/           ← un archivo por comando (index.js los junta)
  events/
    interactions.js   ← comandos, autocompletado y botones
    lavalink.js       ← "Reproduciendo ahora", errores y salidas
    voice.js          ← salirse si el bot se queda solo
  utils/              ← tiempos, embeds, botones, Spotify, revisiones de voz
lavalink/
  application.yml     ← configuración de Lavalink (YouTube, OAuth, efectos)
scripts/
  check.js            ← revisa que todos los comandos carguen (npm run check)
  probar-lavalink.js  ← prueba la conexión con Lavalink (npm run probar-lavalink)
docs/                 ← guías, términos y privacidad
```

Para agregar un comando: copia uno parecido en `src/commands/`, cámbiale el nombre y súmalo en `src/commands/index.js`. Luego corre `npm run check`.

## 📄 Legal

- [Términos del Servicio](docs/terminos.md)
- [Política de Privacidad](docs/privacidad.md)

Estos dos enlaces son los que se ponen en el Developer Portal de Discord (**General Information → Terms of Service URL / Privacy Policy URL**).

AstralMusic no está afiliado a Discord, YouTube, Spotify ni SoundCloud. Código bajo [licencia MIT](LICENSE).
