# YouTube, Spotify y SoundCloud

| Fuente | Cómo funciona | Necesita algo extra |
|---|---|---|
| **YouTube / YouTube Music** | Lavalink busca y reproduce con el plugin [youtube-source](https://github.com/lavalink-devs/youtube-source) | En un host: iniciar sesión con una cuenta de Google secundaria |
| **Spotify** | El bot lee el título y artista del link, y la canción suena desde YouTube Music | Nada: no usa claves de Spotify |
| **SoundCloud** | Viene incluido en Lavalink | Nada |

---

## YouTube en un host

En tu PC YouTube suele funcionar sin hacer nada. En un host (una IP de centro de datos) YouTube pide iniciar sesión, y verás errores como *"This video requires login"* o *"All clients failed to load the item"*.

El [`application.yml`](../lavalink/application.yml) de este repo ya viene preparado con tres cosas:

1. **OAuth con el cliente `TV`**: Lavalink reproduce con una cuenta de Google.
2. **`remoteCipher`**: usa la instancia pública de [yt-cipher](https://github.com/kikkia/yt-cipher) para descifrar los videos. No tiene garantía de estar siempre en línea; si quieres, puedes montar la tuya.
3. **Una versión de prueba (snapshot) del plugin**: la versión 1.18.2 tiene roto el cliente `TV` (*"The page needs to be reloaded"*). Cuando salga una versión oficial más nueva, cámbiala en `lavalink.plugins` y pon `snapshot: false`.

### Iniciar sesión (OAuth)

> ⚠️ Usa una cuenta de Google **secundaria**, nunca la principal. YouTube puede limitar o bloquear la cuenta que uses para esto.

1. Arranca Lavalink. En la consola sale algo así:

   ```
   OAUTH INTEGRATION: To give youtube-source access to your account,
   go to https://www.google.com/device and enter code XXX-XXX-XXX
   ```

2. Entra a [google.com/device](https://www.google.com/device) con la cuenta secundaria, escribe el código y acepta.
3. La consola dice `Token retrieved successfully` y muestra un **refresh token**.
4. Para no repetir esto en cada reinicio, copia ese token en `application.yml`:

   ```yaml
   plugins:
     youtube:
       oauth:
         enabled: true
         refreshToken: "pega_aqui_el_refresh_token"
   ```

El refresh token da acceso a esa cuenta de Google: no lo compartas ni lo subas a GitHub.

### Si YouTube deja de funcionar

YouTube cambia seguido. Si de repente nada suena:

1. Revisa si hay una versión nueva del plugin en sus [releases](https://github.com/lavalink-devs/youtube-source/releases) y actualízala en `application.yml`.
2. Revisa que la consola de Lavalink no esté pidiendo otro código de OAuth.
3. Mientras tanto, pon `DEFAULT_SEARCH=scsearch` en el `.env` de los bots para buscar en SoundCloud.

---

## Spotify sin claves

`/play` acepta links de Spotify de **canciones, álbumes, playlists y artistas**, incluyendo links cortos (`spotify.link`).

Funciona así: el bot abre la página pública del reproductor de Spotify (la que se incrusta en otras webs), saca el título, el artista y la duración, y cada canción se busca en YouTube Music justo antes de sonar. Por eso una playlist se agrega al instante, aunque sea larga.

No usa la API de Spotify, así que no necesitas cuenta de desarrollador ni Spotify Premium.

**Límites:**

- De playlists muy largas solo llegan las canciones que muestra el reproductor de Spotify (alrededor de 100).
- Las playlists privadas no se pueden leer.
- A veces YouTube Music devuelve otra versión (en vivo, cover). El bot intenta que coincidan el artista o la duración; si una canción no aparece, avisa y salta a la siguiente.

---

## SoundCloud

Funciona sin configurar nada: pega un link de SoundCloud en `/play`. Si quieres que **todas** las búsquedas por nombre vayan a SoundCloud, pon `DEFAULT_SEARCH=scsearch` en el `.env`. Algunas canciones de SoundCloud solo traen un fragmento de 30 segundos.
