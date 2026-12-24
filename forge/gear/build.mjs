// npm run gear [-- shinkai ...]    body and equipment of the three heroes -> fighters/<id>/gear/*.glb (Node only, no Blender)
import { hero } from './lib.mjs';
import { base } from './base.mjs';
const only = process.env.ONLY?.split(','), ids = process.argv.slice(2).length ? process.argv.slice(2) : ['shinkai', 'thomas', 'mikhail'];
import { xmas } from './xmas.mjs';
import { hunter } from './hunter.mjs';
const SETS = { base, xmas, hunter }; try { SETS.plate = (await import('./plate.mjs')).plate; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
for (const id of ids) { const H = await hero(id); for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) await f(H); }
