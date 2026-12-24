// Extra bars a battle may put on the screen: gauges.set('boss' | 'me', id, { label, text, k, state }) under the boss's bars or under the hero's; set(where, id) takes one away. clear() takes them all.
const all = {}, el = (where, id) => all[id] ||= (() => { const e = document.createElement('div'); e.className = 'gauge ' + where; e.innerHTML = '<b></b><div class="b"><i></i></div><span></span>'; const box = document.querySelector(where === 'me' ? '#me .bars' : '#boss'); box.append(e); return e; })();
export const gauges = {
  set(where, id, o) { if (!o) { if (all[id]) all[id].hidden = true; return; } const e = el(where, id); e.hidden = false; if (e._s !== o.state) { e._s = o.state; e.className = `gauge ${where} ${o.state || ''}`; } if (e._l !== o.label) e.children[0].textContent = e._l = o.label; if (e._t !== o.text) e.children[2].textContent = e._t = o.text || ''; const v = Math.max(0, Math.min(1, o.k)).toFixed(3); if (e._v !== v) { e._v = v; e.children[1].firstChild.style.transform = `scaleX(${v})`; } },
  clear() { for (const k in all) all[k].hidden = true; },
};
