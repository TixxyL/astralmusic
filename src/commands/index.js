// Lista de todos los comandos. Para agregar uno nuevo: crea el archivo y súmalo aquí.
import * as clear from "./clear.js";
import * as filter from "./filter.js";
import * as help from "./help.js";
import * as loop from "./loop.js";
import * as nowplaying from "./nowplaying.js";
import * as pause from "./pause.js";
import * as play from "./play.js";
import * as queue from "./queue.js";
import * as remove from "./remove.js";
import * as resume from "./resume.js";
import * as seek from "./seek.js";
import * as shuffle from "./shuffle.js";
import * as skip from "./skip.js";
import * as stop from "./stop.js";
import * as volume from "./volume.js";

export const commands = [
  play, pause, resume, skip, stop, queue, nowplaying, volume, loop, shuffle, seek, remove, clear, filter, help,
];
