# Problemas comunes

Busca el mensaje que ves en la consola o en Discord.

## Conexión con Lavalink

| Mensaje | Qué pasa | Cómo arreglarlo |
|---|---|---|
| `Error en Lavalink ... ECONNREFUSED` | Los bots no encuentran a Lavalink | Revisa que Lavalink esté encendido y que `LAVALINK_HOST` y `LAVALINK_PORT` sean correctos |
| `Unexpected server response: 401` o `403` | La contraseña no coincide | `LAVALINK_PASSWORD` del `.env` debe ser igual a la de Lavalink (en Pterodactyl: **Inicio → Password** del servidor de Lavalink) |
| `Socket got terminated due to no ping connection` | Se cortó la conexión, casi siempre porque Lavalink se reinició | Si después sale `Lavalink conectado`, no pasa nada: se reconecta solo |
| `El servidor de música (Lavalink) no está conectado` (en Discord) | Los bots arrancaron pero Lavalink no responde | Igual que el primer renglón |

Para probar solo la conexión: `npm run probar-lavalink`.

## Discord

| Mensaje / síntoma | Qué pasa | Cómo arreglarlo |
|---|---|---|
| `No pude iniciar sesión. ¿El token es correcto?` | Token mal copiado o reiniciado | Copia otra vez el token en **Developer Portal → Bot → Reset Token** |
| No aparecen los comandos | Los comandos globales tardan en salir | Pon `GUILD_ID` en el `.env`, reinicia y recarga Discord (Ctrl+R) |
| Salen comandos repetidos | Registraste comandos en el servidor y globales | Deja `GUILD_ID` vacío o lleno siempre, no cambies entre los dos |
| `No tengo permiso para entrar a #canal` | Al bot le faltan permisos en ese canal | Dale **Ver canal**, **Conectar** y **Hablar** en ese canal |
| El bot entra al canal pero **no suena nada** | Lavalink anterior a 4.2.0 (sin cifrado de voz DAVE) | Actualiza `Lavalink.jar` a 4.2.0 o más nuevo |

## Reproducción

| Mensaje | Qué pasa | Cómo arreglarlo |
|---|---|---|
| `This video requires login` / `Sign in to confirm you're not a bot` | YouTube bloquea la IP del host | Inicia sesión con OAuth: [YouTube y Spotify](youtube-y-spotify.md#iniciar-sesión-oauth) |
| `The page needs to be reloaded` | El cliente `TV` del plugin 1.18.2 está roto | Usa la versión snapshot que trae el `application.yml` de este repo |
| `All clients failed to load the item` | Ningún método de YouTube funcionó | Revisa los dos renglones anteriores; mientras, usa `DEFAULT_SEARCH=scsearch` |
| `No pude leer ese link de Spotify` | La playlist es privada o el link está mal | Haz pública la playlist o copia el link otra vez |
| `No encontré una canción de la lista en YouTube, la salto` | Esa canción de Spotify no está en YouTube Music | Nada que arreglar: sigue con la siguiente |

## En Pterodactyl

| Síntoma | Cómo arreglarlo |
|---|---|
| Lavalink se queda en *stopping* al reiniciar | Presiona **Detener** otra vez para forzarlo y luego **Iniciar** |
| El servidor de los bots se reinicia solo una y otra vez | Revisa los tokens del `.env`: si ningún bot puede entrar, el programa se cierra y el panel lo vuelve a abrir |
| Con `LAVALINK_HOST=127.0.0.1` no conecta | Usa la IP pública del servidor de Lavalink, no `127.0.0.1` |
