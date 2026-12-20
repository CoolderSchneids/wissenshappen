// Verzeichnis aller Nachschlage-Tabellen für den Wissen-Reiter
import { openTable } from './tables.js';
import { NATUR } from './tables-natur.js';
import { INFO } from './tables-info.js';
import { MATHE } from './tables-mathe.js';
import { WELT } from './tables-welt.js';

const make = (cat, list, rich = false) => list.map(t => ({
  icon: t.icon, name: t.name, desc: t.desc, kw: t.kw ?? '', cat, open: () => openTable({ ...t, rich })
}));
export const TABLES = [...make('natur', NATUR, true), ...make('info', INFO), ...make('mathe', MATHE), ...make('welt', WELT)];
