// node forge/gear/a3/build.mjs [shinkai ...]   ONLY=primeva,umbra   the armours of Ato III -> fighters/<id>/gear/<name>.glb
import { hero } from '../lib.mjs';
import { primeva } from './primeva.mjs';
const SETS = { primeva };
try { const C = await import('./celestes.mjs'); Object.assign(SETS, C.CELESTES); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
/** what each gets; the distribution is the author's; ONLY= or ALL=1 builds others for the three heroes */
const WHO = { mikhail: ['primeva', 'umbra'], shinkai: ['primeva', 'aguia'], thomas: ['primeva', 'yeti'], andromeda: ['peixes'] };
/** Adella (Andrômeda) is not one of the three: what the gear forge paints on her head (forge/fighters/andromeda.js) */
const LOOK = { andromeda: { skin: '#f4d9cc', scalp: '#a9aabc' } };
const only = process.env.ONLY?.split(','), ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WHO);
for (const id of ids) { const H = await hero(id); H.look ||= LOOK[id]; for (const k of id === 'andromeda' ? WHO[id].filter(k => !only || only.includes(k)) : only || (process.env.ALL ? Object.keys(SETS) : WHO[id])) if (SETS[k]) await SETS[k](H); }
