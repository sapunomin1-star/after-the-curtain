// sim.mjs 加上真正的人物、對話（自動）與事件
import { d, G, THREE, said } from '../sim.mjs';
globalThis.ImageData = class { constructor(a, b, c) { if (typeof a === 'number') { this.width = a; this.height = b; this.data = new Uint8ClampedArray(a * b * 4); } else { this.data = a; this.width = b; this.height = c; } } };
const R = new URL('../../src/', import.meta.url).href;
export { d, G, THREE, said };
export const T = (h, m = 0) => (h * 60 + m) * 60;
const layers = []; G.ui.stack = layers; G.ui.layer = o => { const L = { id: o.id, el: document.querySelector('x'), on() {}, close() { const i = layers.indexOf(L); if (i >= 0) layers.splice(i, 1); } }; layers.push(L); return L; }; G.ui.top = () => layers[layers.length - 1]; G.ui.blocking = () => layers.length > 0; G.ui.fade = () => Promise.resolve(); G.ui.choose = async o => { said.push('CHOOSE:' + o.title + '｜' + (o.text || '') + '｜' + o.options.map(x => x.label).join('/')); return G._pick ?? 0; };
export const opt = { npcs: true, events: true };
export async function boot(o = {}) {
  const { makeNpcs } = await import(R + 'npc/npc.js'), { makeDialogue } = await import(R + 'npc/dialogue.js'), { makeEvents } = await import(R + 'systems/events.js');
  const cls = { add() {}, remove() {}, toggle() {} };
  Object.assign(G.finale, {}); G.finale = { active: false, end(x) { said.push('END:' + x); G.state.flag('ended', true); }, accuse(x) { said.push('ACCUSE:' + x); } }; G.prologue = { active: false };
  G.weather.lightning = () => said.push('S:lightning');
  G.closeup.active = null; G.player.lookAt ||= () => {}; 
  G.dialogue = makeDialogue(); G.npcs = makeNpcs(); if (o.events !== false) G.events = makeEvents();
  G.state.S.flags.prologue = 1; await G.npcs.ready(); G.events?.ready?.(); G.dialogue.ready?.();
  G.state.playing = true;
  G.updaters.add(dt => { G.npcs.update(dt); G.events?.update?.(dt); G.dialogue.update?.(dt); });
  return G;
}
