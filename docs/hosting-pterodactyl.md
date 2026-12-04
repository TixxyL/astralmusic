# Hosting en Pterodactyl (SparkedHost, Bloom y similares)

Así corren los bots de Astrality: en **SparkedHost**, con un solo plan dividido en varios servidores con el **Divisor** (*Server Splitter*). Sirve igual para cualquier panel Pterodactyl.

Lavalink y los bots son dos procesos distintos, así que necesitan **dos servidores** en el panel: uno de Lavalink y uno de Node.js.

---

## 1. Repartir recursos

Si tu plan tiene Divisor, crea dos subservidores desde **Divisor → Crear**:

| Subservidor | Tipo (egg) | RAM | CPU | Disco |
|---|---|---|---|---|
| Lavalink | **Lavalink v4** (o *Java*) | 1–1.5 GB | 40–50 % | 2 GB |
| Bots de música | **Node.js** | 512–768 MB | 25–35 % | 1 GB |

Como referencia, en Astrality Lavalink usa unos 190–270 MB en reposo y los bots unos 50 MB por cada uno. Con 4 bots sonando a la vez, 1.5 GB y 50 % de CPU para Lavalink van sobrados.

> Crear o editar un subservidor **reinicia el servidor principal** del plan. Hazlo cuando no moleste.

---

## 2. Servidor de Lavalink

El egg **Lavalink v4** de SparkedHost ya trae `Lavalink.jar` y un `application.yml`. Revisa en consola que diga `Version: 4.2.0` o más nuevo.

1. **Contraseña**: ponla en **Inicio → Password**. El panel la escribe sola en `application.yml` cada vez que arranca, igual que el puerto.
2. **Configuración**: en **Archivos**, reemplaza `application.yml` por el de este repo ([`lavalink/application.yml`](../lavalink/application.yml)). No importa el puerto ni la contraseña que diga: el panel los sobrescribe.
3. **Más memoria para Java** (recomendado): en **Variables → Crear variable** agrega:

   | Clave | Valor |
   |---|---|
   | `JAVA_TOOL_OPTIONS` | `-XX:MaxRAMPercentage=70` |

   Sin esto Java solo usa una cuarta parte de la RAM del servidor. Al arrancar, la consola debe mostrar `Picked up JAVA_TOOL_OPTIONS`.
4. **Arranca** el servidor y espera `Lavalink is ready to accept connections.`
5. Si usas YouTube, en la consola aparece un código para iniciar sesión: sigue [YouTube y Spotify](youtube-y-spotify.md).

**Detalle importante:** a veces **Reiniciar** se queda trabado en *stopping*. Presiona **Detener** otra vez para forzar el apagado y luego **Iniciar**.

Anota la **dirección del subservidor** (arriba en el panel, por ejemplo `123.45.67.89:25868`): es la IP y el puerto que van en el `.env` de los bots.

---

## 3. Servidor de los bots (Node.js)

1. En **Inicio**:
   - **Versión de Node.js**: 22.
   - **Startup File**: `src/index.js`.
2. En **Archivos**, sube el proyecto **sin** la carpeta `node_modules` (comprime en `.zip`, súbelo y usa **Unarchive**).
3. Crea el `.env` a partir de `.env.example` y llénalo:

   ```env
   DISCORD_TOKEN=token_del_bot
   LAVALINK_HOST=123.45.67.89      # la IP del subservidor de Lavalink
   LAVALINK_PORT=25868             # el puerto del subservidor de Lavalink
   LAVALINK_PASSWORD=la_de_Inicio_→_Password_de_Lavalink
   ```

   Aunque los dos subservidores estén en la misma máquina, usa la **IP pública** del de Lavalink: `127.0.0.1` no funciona entre servidores del panel.
4. **Inicia**. El panel corre `npm install` solo cada vez que arranca.

En la consola debe salir `✅ Lavalink conectado`. Para probar solo la conexión, cambia un momento el *Startup File* a `scripts/probar-lavalink.js`, arranca y vuelve a dejarlo en `src/index.js`.

> No arranques el servidor de los bots sin tokens reales en el `.env`: si no puede iniciar sesión, el panel lo toma como caído y lo reinicia una y otra vez.

---

## Actualizar los bots

1. Descarga la versión nueva del repo.
2. Sube los archivos cambiados (normalmente `src/`, `package.json` y `package-lock.json`). **No reemplaces tu `.env`.**
3. Reinicia el servidor de los bots.
