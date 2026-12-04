// Verificación rápida sin conectarse a Discord: carga todos los comandos y valida su JSON.
// Valores de relleno por si todavía no tienes .env
process.env.DISCORD_TOKEN ||= "check";
process.env.LAVALINK_HOST ||= "check";
process.env.LAVALINK_PASSWORD ||= "check";
const { commands } = await import("../src/commands/index.js");
const { formatDuration, parseTime, progressBar } = await import("../src/utils/format.js");

let ok = true;
const names = new Set();
for (const cmd of commands) {
  try {
    const json = cmd.data.toJSON();
    if (names.has(json.name)) throw new Error("nombre repetido");
    names.add(json.name);
    if (typeof cmd.execute !== "function") throw new Error("falta execute()");
    console.log(`✔ /${json.name} (${json.options?.length ?? 0} opciones)`);
  } catch (e) {
    ok = false;
    console.error(`✘ ${cmd.data?.name}: ${e.message}`);
  }
}

const asserts = [
  [formatDuration(215000), "3:35"],
  [formatDuration(3725000), "1:02:05"],
  [parseTime("1:30"), 90000],
  [parseTime("90"), 90000],
  [parseTime("1:02:05"), 3725000],
  [parseTime("abc"), null],
];
for (const [got, want] of asserts) {
  if (got !== want) { ok = false; console.error(`✘ esperaba ${want}, salió ${got}`); }
}
console.log(progressBar(60000, 180000));
console.log(ok ? "\nTodo bien ✅" : "\nHay errores ❌");
process.exit(ok ? 0 : 1);
