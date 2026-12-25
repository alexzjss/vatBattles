// node forge/gear/a3/build.mjs [shinkai ...]   ONLY=primeva,umbra   the armours of Ato III -> fighters/<id>/gear/<name>.glb
import { hero } from '../lib.mjs';
import { primeva } from './primeva.mjs';
const SETS = { primeva };
try { const C = await import('./celestes.mjs'); Object.assign(SETS, C.CELESTES); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
/** what each hero gets; the last argument or ALL=1 builds any of them for anyone (the choice of who wears which is the author's) */
const WHO = { mikhail: ['primeva', 'umbra'], shinkai: ['primeva', 'aguia', 'peixes'], thomas: ['primeva', 'yeti'] };
const only = process.env.ONLY?.split(','), ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WHO);
for (const id of ids) { const H = await hero(id); for (const k of only || (process.env.ALL ? Object.keys(SETS) : WHO[id])) if (SETS[k]) await SETS[k](H); }
