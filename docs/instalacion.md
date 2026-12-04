# Instalación paso a paso

Esta guía monta todo en tu PC (Windows, Linux o Mac). Para un host con panel (SparkedHost, Bloom, etc.) mira [Hosting en Pterodactyl](hosting-pterodactyl.md) después del paso 1.

**Vas a necesitar:**

- [Node.js](https://nodejs.org) 18.17 o más nuevo (recomendado 22 LTS).
- Java 17 o más nuevo para Lavalink (recomendado [Temurin 21](https://adoptium.net)).
- Una cuenta de Discord y un servidor donde tengas permiso de **Administrar servidor**.

---

## 1. Crear el bot en Discord

1. Entra al [Developer Portal](https://discord.com/developers/applications) → **New Application** → ponle nombre (por ejemplo *AstralMusic*).
2. Pestaña **Bot** → **Reset Token** → copia el token y guárdalo. Es la contraseña del bot: no lo compartas ni lo subas a GitHub.
3. En la misma pestaña **no** hace falta activar ningún *Privileged Gateway Intent*: los bots no leen mensajes.
4. Pestaña **General Information** → copia el **Application ID**.
5. Invita el bot a tu servidor con este link, cambiando `TU_CLIENT_ID` por el Application ID:

   ```
   https://discord.com/oauth2/authorize?client_id=TU_CLIENT_ID&scope=bot+applications.commands&permissions=3230720
   ```

   El número `3230720` da justo los permisos que se usan: ver canales, enviar mensajes, insertar enlaces, leer historial, conectar y hablar.

**Opcional, para que el perfil del bot se vea completo:**

- **Installation → Install Link**: elige *Discord Provided Link*, scopes `bot` y `applications.commands`, y los permisos de arriba.
- **General Information → Terms of Service URL / Privacy Policy URL**: puedes usar los enlaces a [terminos.md](terminos.md) y [privacidad.md](privacidad.md) de tu copia del repo.

¿Quieres varios bots? Repite este paso por cada uno y lee [Varios bots](varios-bots.md).

---

## 2. Descargar el proyecto

```bash
git clone https://github.com/TixxyL/astralmusic.git
cd astralmusic
npm install
```

Sin git: en GitHub usa **Code → Download ZIP**, descomprímelo y corre `npm install` dentro de la carpeta.

---

## 3. Arrancar Lavalink

> ⚠️ Usa **Lavalink 4.2.0 o más nuevo**. Desde marzo de 2026 Discord exige cifrado de voz (DAVE); con versiones anteriores el bot entra al canal pero **no suena nada**.

1. Descarga `Lavalink.jar` de las [releases de Lavalink](https://github.com/lavalink-devs/Lavalink/releases/latest) y guárdalo en la carpeta `lavalink/` (junto a `application.yml`).
2. Abre `lavalink/application.yml` y cambia la contraseña:

   ```yaml
   lavalink:
     server:
       password: "pon_aqui_una_contraseña_larga"
   ```

3. Desde la carpeta `lavalink/`, arráncalo:

   ```bash
   java -jar Lavalink.jar
   ```

4. Espera a que la consola diga **`Lavalink is ready to accept connections.`** La primera vez descarga solo el plugin de YouTube en `lavalink/plugins/`.

Deja esa ventana abierta: Lavalink tiene que seguir corriendo mientras usas los bots.

---

## 4. Configurar y arrancar los bots

1. Copia el archivo de ejemplo:

   ```bash
   cp .env.example .env        # Windows: copy .env.example .env
   ```

2. Abre `.env` y llena por lo menos:

   ```env
   DISCORD_TOKEN=el_token_del_paso_1
   GUILD_ID=el_id_de_tu_servidor
   LAVALINK_HOST=127.0.0.1
   LAVALINK_PORT=2333
   LAVALINK_PASSWORD=la_misma_contraseña_de_application.yml
   ```

   `GUILD_ID` es opcional, pero hace que los comandos aparezcan al instante. Para sacarlo: en Discord activa **Ajustes → Avanzado → Modo desarrollador**, luego clic derecho en tu servidor → **Copiar ID del servidor**.

3. En otra ventana, desde la carpeta del proyecto:

   ```bash
   npm start
   ```

Si todo está bien verás algo así:

```
🎵 Iniciando 1 bot(s) de música...
🤖 [Bot 1] Conectado como AstralMusic#1234
✅ Lavalink conectado (127.0.0.1:2333)
📝 [Bot 1] 15 comandos registrados en "Tu servidor"
```

---

## 5. Probar

1. Entra a un canal de voz de tu servidor.
2. Escribe `/play` y el nombre de una canción. Elige una de las sugerencias o presiona Enter.
3. Debe salir el mensaje **Reproduciendo ahora** con los botones, y la canción debe sonar.

¿Algo falló? Revisa [Problemas comunes](problemas-comunes.md). Para comprobar solo la conexión con Lavalink:

```bash
npm run probar-lavalink
```
