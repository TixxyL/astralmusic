// Prueba rápida: ¿el bot alcanza a Lavalink y la contraseña es correcta?
// Uso: node scripts/probar-lavalink.js   (lee el mismo .env que el bot)
import "dotenv/config";

const host = process.env.LAVALINK_HOST?.trim();
const port = process.env.LAVALINK_PORT?.trim() || "2333";
const secure = process.env.LAVALINK_SECURE?.trim().toLowerCase() === "true";
const password = process.env.LAVALINK_PASSWORD?.trim() ?? "";
const url = `${secure ? "https" : "http"}://${host}:${port}/v4/info`;

console.log(`🔎 Probando ${url} ...`);
try {
  const res = await fetch(url, { headers: { Authorization: password }, signal: AbortSignal.timeout(8000) });
  if (res.status === 401 || res.status === 403) {
    console.log(`🟡 Lavalink SÍ responde, pero la contraseña no coincide (HTTP ${res.status}). Revisa LAVALINK_PASSWORD.`);
  } else if (res.ok) {
    const info = await res.json();
    const plugins = info.plugins?.map((p) => `${p.name} ${p.version}`).join(", ") || "ninguno";
    console.log(`✅ Conectado a Lavalink ${info.version?.semver} · plugins: ${plugins}`);
  } else {
    console.log(`⚠️ Lavalink respondió HTTP ${res.status}`);
  }
} catch (error) {
  console.log(`❌ No pude conectar: ${error.cause?.code ?? error.message}. ¿Lavalink está encendido? ¿Host/puerto correctos?`);
}
