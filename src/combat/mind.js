// How a boss thinks between two attacks. Mixed into Boss. He only reads what the hero is visibly doing, and only after TUNE.mind.react seconds, so every answer can be baited.
// MINDS, one entry per boss (a list names attacks of his; those that do not fit the phase or the distance are skipped):
//   keep: [near, far] metres he likes to stand at   pace: how fast he walks to get there
//   riposte: what follows when he turns aside a move he has read (habit.js)
//   slips: chance of stepping out of the way of a heavy blow being charged
//   charge: the hero is gathering aura   whiff: he struck at nothing   cast: he aims or prepares a skill   far: he keeps away   wind: he charges a heavy blow
//   corner: what he does right after leaving a wall   wary: favourites when his guard is about to break   kill: favourites when the hero is almost down
//   flee: he dodges again and again   (without one: far, then whiff)
//   follow: { attack: [what he likes to do next] }   link: chance of doing it at once
import { V, pick, rand, yawDir } from '../core/math.js';
import { TUNE } from './tuning.js';
const OMEGA = { keep: [2.8, 4.8], pace: 2.8, riposte: ['step', 'combo', 'pyre'], slips: .6, charge: ['dash', 'waves', 'rifts'], whiff: ['dash', 'combo', 'step'], cast: ['dash', 'waves'], far: ['dash', 'waves', 'step'], wind: ['step', 'pyre'], corner: ['dash', 'waves', 'combo'], wary: ['waves', 'rifts', 'step'], kill: ['flurry', 'dash', 'step'], follow: { rifts: ['dash', 'step'], waves: ['dash'], pyre: ['combo', 'flurry'], dash: ['pyre', 'combo'] }, link: .45 };
const TRENT = { keep: [2.4, 4], pace: 2.9, riposte: ['step', 'combo', 'surge'], slips: .35, charge: ['lunge', 'arrows', 'step'], whiff: ['lunge', 'combo', 'step'], cast: ['lunge', 'step'], far: ['arrows', 'lunge', 'rain'], wind: ['surge', 'step'], corner: ['lunge', 'held', 'combo'], wary: ['arrows', 'rain', 'surge'], kill: ['lunge', 'held', 'combo'], follow: { arrows: ['lunge', 'step'], rain: ['lunge', 'held'], surge: ['held', 'combo'], step: ['exhale'], lunge: ['combo'] }, link: .4 };
const AZAZEL = { keep: [3.6, 6.4], pace: 2.2, riposte: ['bloom'], slips: .2, charge: ['choke', 'roots', 'hunt'], whiff: ['claw', 'whip', 'mist'], cast: ['choke', 'mist'], far: ['roots', 'hunt', 'mist'], wind: ['mist', 'bloom'], corner: ['whip', 'choke', 'roots'], wary: ['roots', 'hunt', 'mist'], kill: ['choke', 'mist', 'claw'], follow: { roots: ['choke', 'mist'], hunt: ['mist', 'choke'], whip: ['choke', 'claw'], bloom: ['whip'], mist: ['bloom', 'claw'] }, link: .45 };
export const MINDS = {
  // a marksman: wants room to aim, and leaves it with his bayonet
  marksman: { keep: [3.2, 7], pace: 2.8, riposte: ['stock'], slips: .4, charge: ['shot', 'volley', 'step'], whiff: ['lunge', 'stock'], cast: ['lunge', 'shot'], far: ['shot', 'volley', 'lunge'], wind: ['sweep', 'step'], corner: ['step', 'sweep'], wary: ['shades', 'volley'], kill: ['lunge', 'shot'], follow: { stock: ['lunge'], shot: ['step'], lunge: ['stock'] }, link: .35 },
  // a karateka: stays in your face and answers a read string with a counter
  cronos: { keep: [1.8, 3], pace: 3.2, riposte: ['jab3', 'kick2', 'slam'], slips: .4, charge: ['lunge', 'leap', 'volley', 'jab3'], whiff: ['lunge', 'kick2', 'jab3'], cast: ['lunge', 'vanish', 'jab3'], far: ['lunge', 'leap', 'vanish'], wind: ['slam', 'vanish'], corner: ['lunge', 'jab3', 'flurry'], wary: ['volley', 'fan', 'vanish'], kill: ['flurry', 'vanish', 'jab3'], follow: { volley: ['lunge', 'leap'], fan: ['leap', 'vanish'], slam: ['kick2', 'flurry'], jab3: ['slam'], lunge: ['kick2'] }, link: .4 },
  // the swordsman of one cut: waits just outside your reach and goes when you miss
  omega: OMEGA,
  // busy with the ritual: buys room for the chant
  ritual: { ...OMEGA, keep: [3.4, 5.6], charge: ['serpents', 'dash', 'rifts'], cast: ['dash', 'step'], far: ['serpents', 'dash', 'step'], corner: ['serpents', 'dash'], wary: ['rifts', 'step'], follow: { rifts: ['dash', 'step'], serpents: ['dash', 'step'], dash: ['pyre'], pyre: ['combo', 'flurry'] } },
  // kali: never lets go. On the dragon he strikes and passes
  trovao: { keep: [1.8, 2.8], pace: 3.6, riposte: ['flurry', 'combo', 'tail'], slips: .5, charge: ['rush', 'talon', 'arrows', 'charge', 'breath'], whiff: ['flurry', 'combo', 'charge', 'maul'], cast: ['rush', 'step', 'charge'], far: ['rush', 'arrows', 'charge', 'swoop'], wind: ['step', 'talon', 'tail'], corner: ['rush', 'talon', 'flurry'], wary: ['arrows', 'storm', 'breath', 'swoop'], kill: ['rush', 'flurry', 'hunt'], follow: { arrows: ['rush'], storm: ['step', 'charge'], talon: ['flurry', 'combo'], combo: ['talon'], breath: ['charge', 'hunt'], tail: ['maul'], swoop: ['hunt'] }, link: .5 },
  // Trent stands tall and lets you come. He breathes before he strikes, and he hates whoever keeps away
  trent: TRENT, fallen: { ...TRENT, keep: [2, 3.4], pace: 3.4, link: .5 },
  // the reaper: holds you at the length of his whip and closes the ground under you
  azazel: AZAZEL,
  engine: { keep: [2.6, 4.4], pace: 2.4, riposte: ['jab3', 'slam'], slips: 0, charge: ['lunge', 'grind', 'cogs'], whiff: ['lunge', 'fold', 'jab3'], cast: ['lunge', 'grind', 'jab3'], far: ['cogs', 'grind', 'fold'], wind: ['slam', 'grind'], corner: ['lunge', 'jab3', 'folds'], wary: ['cogs', 'fold', 'grind'], kill: ['folds', 'slam', 'jab3'], follow: { cogs: ['lunge', 'grind'], grind: ['fold', 'cogs'], slam: ['jab3'], jab3: ['slam'], lunge: ['jab3'] }, link: .35 },
  headmaster: { ...AZAZEL, charge: ['choke', 'spikes', 'pyre', 'hurl'], whiff: ['claw', 'whip', 'mist'], cast: ['choke', 'mist', 'hurl'], far: ['pyre', 'spikes', 'mist'], corner: ['whip', 'hurl', 'spikes'], wary: ['pyre', 'spikes', 'mist'], kill: ['choke', 'mist', 'claw'], follow: { spikes: ['choke', 'mist'], pyre: ['mist', 'whip'], hurl: ['pyre', 'spikes'], whip: ['claw'], bloom: ['whip'], mist: ['bloom', 'claw'] } },
  reaper: { ...AZAZEL, charge: ['choke', 'cage', 'chairs', 'rows'], far: ['rows', 'chairs', 'cage', 'mist'], corner: ['whip', 'cage', 'choke'], wary: ['cage', 'rows', 'mist'], whiff: ['claw', 'whip', 'mist'], follow: { cage: ['mist', 'choke'], rows: ['mist', 'cage'], chairs: ['cage', 'rows'], whip: ['claw'], bloom: ['whip'], mist: ['bloom', 'claw'] } },
  // the beast: everything is a reason to run at you
  hooded: { keep: [2.6, 5.0], pace: 3.6, riposte: ['nick', 'heel'], slips: .5, charge: ['heel', 'cross', 'drop'], whiff: ['cross', 'nick'], cast: ['heel', 'still'], far: ['shards', 'heel', 'cross', 'still'], wind: ['heel', 'drop'], corner: ['heel', 'still'], wary: ['shards', 'still', 'many'], kill: ['heel', 'cross'], follow: { shards: ['heel', 'cross'], nick: ['drop'], heel: ['nicks', 'nick'], still: ['cross'], drop: ['nick'] }, link: .35 },
  eclipse: { keep: [3.0, 5.2], pace: 2.0, riposte: ['bash', 'sweep'], slips: 0, charge: ['charge', 'crush'], whiff: ['sweep', 'bash'], cast: ['charge', 'breath'], far: ['charge', 'breath'], wind: ['quake'], corner: [], wary: ['breath', 'charge', 'sweep'], kill: ['crush', 'bash'], follow: { bash: ['sweep', 'crush'], breath: ['charge'], sweep: ['quake'] }, link: .25 },
  x09: { keep: [3.4, 6.5], pace: 3.2, riposte: ['spin', 'rake'], slips: 0, charge: ['charge', 'hurl', 'maul'], whiff: ['rake', 'spin', 'frenzy'], cast: ['charge', 'hurl'], far: ['charge', 'hurl', 'maul'], wind: ['spin', 'maul'], corner: [], wary: ['roar', 'charge', 'spin'], kill: ['rake', 'charge', 'frenzy'], follow: { roar: ['charge'], hurl: ['charge', 'maul'], rake: ['spin'], maul: ['rake', 'frenzy'] }, link: .35 },
  // the Turnkey: comes in low, and wants what is in your hand
  agouro: { keep: [2.8, 5.6], pace: 3.7, riposte: ['rend', 'wings'], slips: .35, charge: ['pierce', 'feathers', 'swoop'], whiff: ['wings', 'rend', 'pierce'], cast: ['pierce', 'flock'], far: ['pierce', 'feathers', 'swoop'], wind: ['flock', 'wings'], corner: ['wings', 'swoop'], wary: ['flock', 'feathers'], kill: ['pierce', 'rend'], follow: { feathers: ['pierce', 'swoop'], swoop: ['rend'], flock: ['wings', 'rend'], pierce: ['wings'], storm: ['flock', 'pierce'] }, link: .5 },
  alkor: { keep: [5.0, 8.5], pace: 3.4, riposte: ['burst', 'hidden', 'cuts'], slips: .4, charge: ['burst', 'hidden', 'stars'], whiff: ['hidden', 'rush', 'cuts'], cast: ['stars', 'bolts', 'rush'], far: ['bolts', 'moons', 'rush'], wind: ['burst', 'hidden'], corner: ['burst', 'cuts', 'sigils'], wary: ['hidden', 'sigils'], kill: ['hidden', 'rush'], follow: { moons: ['hidden', 'rush', 'cuts'], stars: ['sigils'], sigils: ['stars', 'rush'], bolts: ['moons'], burst: ['bolts'] }, link: .4 },
  bruce: { keep: [3.0, 5.6], pace: 3.8, riposte: ['three', 'smoke'], slips: .55, charge: ['line', 'spread', 'smoke'], whiff: ['line', 'five', 'three'], cast: ['line', 'knives'], far: ['knives', 'line'], wind: ['drop', 'smoke'], corner: ['smoke', 'twice', 'drop'], wary: ['smoke', 'twice', 'knives'], kill: ['line', 'five'], follow: { spread: ['line', 'drop'], knives: ['line', 'smoke'], three: ['spread'], five: ['spread', 'smoke'], drop: ['three'] }, link: .45 },
  claw: { keep: [2.6, 4.6], pace: 3.1, riposte: ['clutch', 'slam'], slips: .1, charge: ['pounce', 'clutch', 'rake'], whiff: ['clutch', 'rake', 'frenzy'], cast: ['pounce', 'rake'], far: ['pounce', 'roar'], wind: ['clutch', 'slam'], corner: ['pounce', 'rake'], wary: ['slam', 'roar', 'rake'], kill: ['rake', 'frenzy', 'pounce'], follow: { rake: ['clutch', 'slam'], pounce: ['rake', 'clutch'], roar: ['pounce'], slam: ['rake'] }, link: .35 },
  // empty hands: it stays close and turns you towards the drop
  depths: { keep: [1.8, 3.4], pace: 3.4, riposte: ['boot', 'reap', 'claws'], slips: .5, charge: ['behind', 'hammer', 'boot'], whiff: ['claws', 'boot', 'grasp'], cast: ['behind', 'hammer'], far: ['behind', 'hammer'], wind: ['reap', 'behind'], corner: ['hammer', 'claws'], wary: ['behind', 'hammer', 'reap'], kill: ['boot', 'storm', 'grasp'], follow: { reap: ['claws', 'boot'], claws: ['reap', 'grasp'], hammer: ['storm', 'claws'], behind: ['claws', 'storm'] }, link: .4 },
  // chained: he cannot chase, so he punishes whoever stands still
  guardian: { keep: [3.2, 6], pace: 2.4, riposte: [], slips: 0, charge: ['crack', 'fissure', 'whip', 'storm'], whiff: ['swipe', 'slam', 'whip'], cast: ['fissure', 'crack', 'whip'], far: ['fissure', 'storm', 'tide'], wind: ['stomp', 'slam'], corner: [], wary: ['storm', 'stomp', 'tide'], kill: ['whip', 'swipe'], follow: { fissure: ['crack', 'whip'], stomp: ['swipe'], whip: ['fissure'], gale: ['twice'], storm: ['slam', 'crack'] }, link: .4 },
  // the young Cronos: distance is his weapon. Near he leaves, far he writes
  crono: { keep: [4.4, 7.5], pace: 2.8, riposte: ['away', 'glare', 'slam'], slips: .55, charge: ['fold', 'folds', 'flame', 'gust'], whiff: ['jab3', 'lunge', 'fold'], cast: ['fold', 'gust', 'bind'], far: ['gust', 'folds', 'flame'], wind: ['away', 'glare'], corner: ['gust', 'folds', 'bind'], wary: ['away', 'glare', 'carve'], kill: ['siege', 'folds', 'lunge'], follow: { bind: ['lunge', 'fold'], carve: ['folds', 'gust'], away: ['gust', 'flame'], glare: ['jab3', 'folds'], flame: ['folds'], gust: ['lunge'] }, link: .5 },
  // Mamon plays: stands idle, invites the blow and is behind you when it lands
  blackring: { keep: [2.6, 4.6], pace: 1.9, riposte: ['shroud', 'cleave', 'combo'], slips: .5, charge: ['lunge', 'shroud'], whiff: ['shroud', 'lunge'], cast: ['shroud', 'lunge'], far: ['crescents', 'beam', 'shroud'], wind: ['cleave', 'shroud'], corner: ['lunge', 'beam'], wary: ['beam', 'crescents', 'shroud'], kill: ['flurry', 'shroud'], follow: { crescents: ['shroud'], beam: ['lunge'], combo: ['shroud'] }, link: .4 },
  mamonfury: { keep: [1.8, 3.4], pace: 2.8, riposte: ['answer', 'nova', 'claws'], slips: .45, charge: ['rush', 'dive'], whiff: ['claws', 'rush'], cast: ['rush', 'dive'], far: ['hurl', 'roots', 'dive', 'rush'], wind: ['nova', 'answer'], corner: ['rush', 'roots'], wary: ['roots', 'snare', 'hurl'], kill: ['frenzy', 'rush', 'dive'], follow: { snare: ['hurl', 'roots'], roots: ['rush', 'dive'], hurl: ['dive'], claws: ['nova'] }, link: .5 },
  mamon: { keep: [2.4, 4.2], pace: 2.2, riposte: ['behind', 'taunt', 'rend'], slips: .6, charge: ['dash', 'flick', 'behind'], whiff: ['behind', 'dash', 'rend'], cast: ['behind', 'dash'], far: ['flick', 'flame', 'net', 'dash'], wind: ['taunt', 'behind'], corner: ['dash', 'flick', 'net'], wary: ['net', 'flick', 'taunt'], kill: ['flurry', 'behind', 'dash'], follow: { net: ['dash', 'flame', 'behind'], flick: ['dash', 'behind'], flame: ['dash'], rend: ['behind'] }, link: .45 },
  // The One: contempt. Walks at you, grabs whoever hides behind a guard
  one: { keep: [1.8, 3.4], pace: 3, riposte: ['nova', 'jab3', 'hammer'], slips: .25, charge: ['lunge', 'grab', 'gaze'], whiff: ['grab', 'lunge', 'hammer', 'jab3'], cast: ['grab', 'lunge', 'gaze'], far: ['gaze', 'lunge', 'grab'], wind: ['jab3', 'nova'], corner: ['lunge', 'nova', 'grab'], wary: ['nova', 'gaze'], kill: ['hammer', 'grab', 'lunge'], follow: { gaze: ['lunge', 'grab'], jab3: ['grab', 'nova'], lunge: ['jab3', 'hammer'], hammer: ['nova'] }, link: .45 },
  // the Shadow: reach and ambush
  shade: { keep: [2.8, 4.8], pace: 2.4, riposte: ['cleave', 'combo'], slips: .35, charge: ['lunge', 'sink', 'crescents'], whiff: ['combo', 'lunge', 'sink'], cast: ['lunge', 'sink'], far: ['crescents', 'sink', 'lunge'], wind: ['cleave', 'sink'], corner: ['sink', 'lunge', 'crescents'], wary: ['sink', 'crescents'], kill: ['flurry', 'sink', 'combo'], follow: { crescents: ['sink', 'lunge'], sink: ['cleave', 'combo'], cleave: ['flurry', 'combo'], lunge: ['cleave'] }, link: .45 },
};
const ODDS = { drink: 1.5, charge: .95, whiff: .6, cast: .55, far: .9, wind: .7, flee: .85 }, red = A => A.hits.some(h => h.kind === 'r') || !A.hits.length;
export const Mind = {
  /** null while nobody should answer: guards follow their squad (squad.js), a wait this long means he was told to stand still, and so does training without a fight */
  get mind() { return this.sq || this.aloft || this.wait > 60 || this.g.setup.mode === 'training' && !this.g.opt.drill ? null : MINDS[this.id] || null; },
  resetMind() { this.want = null; this.see = null; this.seeT = 0; this.thinkT = 0; this.walled = this.iron = this.poise = this.crush = 0; this.tally = { parry: 0, dodge: 0, hit: 0 }; },
  usable(id) { const A = this.C.attacks[id], d = this.dist(); return !!A && A.w[this.phase] > 0 && d >= A.range[0] && d <= A.range[1] && !(A.roof && this.g.task?.below); },
  /** picks one of the list that fits here and now, and does it at once */
  answer(list) { const c = (list || []).filter(k => this.usable(k)), f = c.filter(k => k !== this.last[0]); if (!c.length) return false; this.want = pick(f.length ? f : c); this.wait = Math.min(this.wait, this.t); return true; },
  /** what the hero is doing that asks for an answer */
  threat(P) {
    const s = P.st; if (s === 'drink') return 'drink'; if (s === 'dodge' && P.tired > 0) return 'flee'; if (s === 'charge') return 'charge'; if (s === 'heavy' && P.fired < 1 && P.ch > .22) return 'wind'; if (s === 'aim' || s === 'cast' || s === 'beam') return 'cast';
    if ((s === 'heavy' && P.fired >= 1 || s === 'art' && P.fired > 0 && P.art.hits.length || s === 'attack' && P.fired) && P.time - P.landT > P.t) return 'whiff';
    return this.dist() > Math.max(6.5, this.mind.keep[1] + 1.5) ? 'far' : null;
  },
  /** while he waits: see it, take a moment, decide once */
  think(dt) {
    const M = this.mind, g = this.g, P = g.player, W = TUNE.mind; if (!M || g.over || g.cine || this.mounted && this.beast.mnt < 1) return; const s = this.threat(P), wit = g.diff.wit; this.thinkT = Math.max(0, this.thinkT - dt);
    if (s !== this.see) { this.see = s; this.seeT = 0; this.go = !!s && Math.random() < ODDS[s] * wit; } if (!s) return; this.seeT += dt; if (!this.go || this.thinkT > 0 && s !== 'drink' || this.seeT < (s === 'far' ? W.patience : s === 'flee' ? .1 : W.react / wit)) return;
    this.go = false; this.thinkT = W.rest / wit; if (s === 'drink') { if (!this.answer(M.drink) && !this.answer(M.cast) && !this.answer(M.far) && !this.answer(M.whiff)) this.wait = Math.min(this.wait, this.t); return; } if (s === 'wind' && !this.huge && this.dist() < 4.5 && Math.random() < M.slips) return this.slip(); if (s === 'flee') return this.answer(M.flee) || this.answer(M.far) || this.answer(M.whiff); this.answer(M[s]);
  },
  /** where he would like to stand. Added to his circling */
  drift(d) { const M = this.mind; if (!M) return d > 5 ? 2.6 : this.brace > 0 ? 0 : d < 2 ? -1.8 : .4; const [a, b] = M.keep; return d > b ? M.pace * (d > b + 2 ? 1.25 : 1) : this.brace > 0 || this.cornered ? 0 : d < a ? -1.9 : .2; },
  /** how the hero met his last blow. He leans towards what works */
  study(res) { const H = this.tally; if (!H) return; const k = { perfect: 'parry', guard: 'parry', dodge: 'dodge', hit: 'hit' }[res]; if (!k) return; for (const q in H) H[q] *= .82; H[k] += 1; },
  /** something he saw the hero do, without a blow of his to answer it: counts for less than study() */
  sees(k) { if (this.tally && this.dist() < 9) this.tally[k] += .6; },
  /** 0..1: how much the hero lives by dodging */
  get dodgy() { const H = this.tally; return H ? H.dodge / (H.parry + H.dodge + H.hit + 1.5) : 0; },
  /** The start of an attack: will he hold a blow back, or break it off? Decided once, and only for plain attacks, whose steps can wait. The tell itself is never touched: from the glint or the ring to the blow the time is always the same. */
  bait() {
    const M = this.mind, A = this.atk, W = TUNE.mind, wit = this.g.diff.wit; this.stall = this.trick = null; const was = this.tricked; this.tricked = 0;
    if (!M || this.mounted || !A.hits.length || A.leap || A.inv || A.center || A.dial || A.listen || A.dash || this.aid === this.C.special || this.g.cine) return;
    const near = this.dist() < 7, plain = !A.cues && !A.blink && !A.blinks && !A.rifts && !A.lanes && !A.dives && !A.bolts && !A.serpents && !A.proj && !A.fan && !A.rings;
    if (near && plain && !was && !this.huge && A.hits[0].kind === 'p' && Math.random() < (W.feint + W.feinter * this.dodgy) * wit) { this.trick = this.tellAt(0) + this.T.tell * this.rate * .55; return; }
    if (!near || Math.random() > (W.odds + W.dodger * this.dodgy) * wit) return; const R = this.rate, lead = this.T.tell * R, open = i => { const at = this.tellAt(i) - .02; return !A.fan && at > (i ? A.hits[i - 1].t + .075 * R : .03) && !(A.proj || []).some(p => at > p.t - lead && at < p.t + .05); }; /* never while another blow is out or already announced */ const c = A.hits.map((h, i) => i).filter(open); if (c.length) { const at = this.tellAt(pick(c)) - .02; this.stall = { at, left: rand(...W.hold) }; }
  },
  /** when the tell of blow i begins, in the time of the attack */
  tellAt(i) { const A = this.atk, h = A.hits[i]; return h.kind === 'r' && A.tellAt != null ? A.tellAt : Math.max(h.t - this.T.tell * this.rate, (i ? A.hits[i - 1].t : -1) + .03, .02); },
  /** each step of an attack: how fast its time runs, or null if he broke it off and began another */
  timing(dt) {
    if (this.trick != null && this.at >= this.trick) { this.trick = null; const id = this.aid, c = Object.keys(this.C.attacks).filter(k => k !== id && k !== this.C.special && this.usable(k) && !this.C.attacks[k].center && this.C.attacks[k].hits.length); if (c.length && this.g.player.st !== 'parry') { this.fig.ghost(this.pal.a, .35); this.g.audio.swing(0); this.tricked = 1; this.start(pick(c)); return null; } }
    const H = this.stall; if (!H || this.at < H.at || H.left <= 0) return 1; H.left -= dt; if (this.g.player.st === 'dodge') H.left = Math.min(H.left, .04); /* he moved first: now it comes */ return .06;
  },
  /** multiplies the weight of an attack: identity, situation, and the habits of the hero */
  taste(id, A) { const M = this.mind; if (!M) return 1; const H = this.tally, n = H.parry + H.dodge + H.hit + 1.5; let k = 1; if (red(A)) k *= 1 + 1.3 * H.parry / n; if (A.hits.length > 2) k *= 1 + H.dodge / n - .4 * H.parry / n; if (this.posture > 60 && M.wary.includes(id)) k *= 1.9; if (this.g.player.hp < .35 * this.g.player.maxHp && M.kill.includes(id)) k *= 1.7; return k; },
  /** the end of an attack: his favourite way of going on */
  follow(id) { const M = this.mind, F = M?.follow[id]; if (!F || Math.random() > M.link * this.g.diff.wit) return; const c = F.filter(k => this.usable(k)); if (c.length) { this.want = pick(c); this.wait *= .35; } },

  // ---- walls ----
  get cornered() { const A = this.g.arena, m = TUNE.mind.wall; return A.clampIn ? !A.inside(this.pos, m) : Math.hypot(this.pos.x, this.pos.z) > this.g.arenaR - m; },
  /** back on his feet with a wall behind him: he is past the hero before the next blow */
  slipOut() {
    if (!this.mind || this.huge || this.dead || this.g.over || this.g.cine || this.g.task?.sc || this.st !== 'idle' || !this.cornered) return false; const g = this.g, P = g.player.pos, to = P.clone().addScaledVector(V(-P.x, 0, -P.z).normalize(), 3.2);
    this.fig.ghost(this.pal.a, .4); g.fx.puff(this.pos.clone().setY(1), '#c9bdb4', 6, 1, 3, .5); this.blink(to); this.yaw = this.toPlayer(); this.vel.set(0, 0, 0); g.duel.shut(); g.audio.dodge(1); if (!this.answer(this.mind.corner)) this.wait = 0; this.wait = this.t + .22; return true;
  },
  mindTimers(dt) { this.walled = Math.max(0, this.walled - dt); this.iron = Math.max(0, this.iron - dt); },
};
