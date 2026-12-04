# Varios bots a la vez

En un mismo servidor de Discord, **cada bot solo puede estar en un canal de voz**. Es una regla de Discord, no de este código. Si quieres que suene música en varios canales al mismo tiempo, necesitas varios bots.

No hace falta otro host ni otro Lavalink: **un solo proceso prende todos los bots** y todos comparten el mismo Lavalink.

```mermaid
flowchart LR
    L["🎛️ Lavalink<br/>(uno para todos)"]
    subgraph P["Un solo programa (npm start)"]
        direction TB
        B1["AstralMusic"]
        B2["AstralMusic 2"]
        B3["AstralMusic 3"]
        B4["AstralMusic 4"]
    end
    L <--> P
    B1 --> C1["🔊 General"]
    B2 --> C2["🔊 Gaming"]
    B3 --> C3["🔊 Música"]
    B4 -.-> C4["💤 Libre"]
```

---

## Cómo agregar bots

1. Crea **una aplicación nueva** en el [Developer Portal](https://discord.com/developers/applications) por cada bot extra (por ejemplo *AstralMusic 2*, *3* y *4*), como en el [paso 1 de la instalación](instalacion.md#1-crear-el-bot-en-discord).
2. Invita cada una a tu servidor con su propio link (cambia el `client_id`).
3. Pega sus tokens en el `.env`:

   ```env
   DISCORD_TOKEN=token_del_bot_1
   DISCORD_TOKEN_2=token_del_bot_2
   DISCORD_TOKEN_3=token_del_bot_3
   DISCORD_TOKEN_4=token_del_bot_4
   ```

   Puedes seguir con `DISCORD_TOKEN_5`, `_6`… Las líneas vacías se ignoran.
4. Reinicia. En la consola debe salir:

   ```
   🎵 Iniciando 4 bot(s) de música...
   🤖 [Bot 1] Conectado como AstralMusic#1234
   🤖 [Bot 2] Conectado como AstralMusic 2#5678
   ...
   ```

Si un token está mal, ese bot no arranca pero los demás sí.

---

## Qué ve la gente

- Al escribir `/play` en Discord aparecen los comandos de **cada bot**, con el nombre del bot al lado. Cada quien elige uno.
- Si usas un bot que ya está en otro canal, te contesta, por ejemplo: *"Ya estoy poniendo música en #General. Usa a @AstralMusic 2, está libre."* Si todos están ocupados, también te avisa.
- Si en tu canal ya está otro de los bots, te dice que uses los comandos de ese, para que no entren dos al mismo canal.
- Si un bot se quedó sin música esperando para salirse, se mueve a tu canal cuando usas su `/play`.

---

## Recursos

Cada bot extra usa unos 50 MB de RAM. Lo que más crece con varios canales sonando es **Lavalink**: para 4 canales a la vez, dale alrededor de 1.5 GB y 50 % de CPU (ver [Hosting en Pterodactyl](hosting-pterodactyl.md)).

Todos los bots reproducen YouTube con la misma cuenta de Google de Lavalink. Con mucho uso a la vez, YouTube podría limitarla.
