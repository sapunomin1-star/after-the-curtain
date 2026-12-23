// 序幕：21:48 戲院門口 → 22:10 B 排 07 座 → 22:12 空蕩的舞台。全程在真實場景裡進行，坐著時可以自由環顧。
import * as THREE from 'three';
import { G, clamp, smooth } from '../core/g.js';
import { actor, hideCast, lamp, audience } from './cine.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function makePrologue() {
  let skip = null, cast = [], tickers = new Set();
  /* 等待跟著主迴圈走：打開暫停選單、切到別的分頁時，序幕停在原地 */
  const wait = s => new Promise(r => { let t = 0; const f = dt => { if ((t += dt) >= s) { tickers.delete(f); r(); } }; tickers.add(f); });
  const api = {
    active: false,
    update(dt) { if (!api.active || G.ui.stack.length) return; for (const t of tickers) t(dt); for (const a of cast) a?.tick(dt); },
    skip() { skip?.(); },
    async play() {
      api.active = true; const S = G.state.S, release = G.clock.pause(), lamps = []; let skipped = false, stop; const stopped = new Promise(r => { stop = r; }); skip = () => { if (skipped) return; skipped = true; stop(); };
      const bar = document.createElement('button'); bar.className = 'pro-skip'; bar.type = 'button'; bar.innerHTML = '按住 <b>空白鍵</b> 略過序幕'; bar.onclick = skip; G.ui.root.append(bar); let hold = 0; const kd = e => { if (e.code === 'Space') hold ||= performance.now(); }, ku = e => { if (e.code === 'Space') hold = 0; }, hk = () => { const k = hold ? clamp((performance.now() - hold) / 900, 0, 1) : 0; bar.style.setProperty('--k', k); if (k >= 1) skip(); }; window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); tickers.add(hk);
      const pause = s => Promise.race([wait(s), stopped]), say = (t, who, s) => { if (!skipped) G.ui.caption(t, s, who); };
      G.input.enabled = false; const lookOnly = () => { G.input.enabled = true; G.player.control = false; }; hideCast(true); G.interact.sealed = true; G.ui.root.classList.add('prologue');
      try {
        /* 一、雨夜門口 */
        await G.ui.fade(1, 0); G.player.teleport(2.2, 0, 3.8, .32, .12); G.world.enter(G.world.zone('street') || G.world.current, true); G.weather.snap(); G.lights.snap(G.camera); G.audio.scene?.('title'); G.ui.card('霧　港', '一九六八年十一月十六日', 3.6); await pause(1.2); G.ui.fade(0, 2.4); G.ui.relock(); lookOnly();
        if (!skipped) { const pts = [V(1.4, 0, .5), V(.5, 0, -3.4)]; G.player.moveAlong(pts, 7); } await pause(3.6); say('21:48。離開場還有一段時間，雨先下了一整晚。', null, 3.6); await pause(3.8);
        const man = actor({ id: 'usher', at: [-.9, 0, -5.6], yaw: .2, pose: 'stand' }); if (man) cast.push(man); G.player.lookAt(V(-.7, 1.5, -5.6), 1); await pause(.9); if (man) man.set('hold'); const env = envelope(); await pause(.4); say('「偵探小姐？沈小姐交代的。她說，等幕升起再拆。」', '門僮', 4.4); if (env) flyTo(env, tickers); await pause(4.6); say('信封上沒有寄件人。封口的蠟，還是溫的。', null, 3.4); await pause(3.2); env?.removeFromParent();
        /* 二、B 排 07 座 */
        await Promise.race([G.ui.fade(1, .9), stopped]); for (const a of cast) a?.remove(); cast = []; const seat = G.world.seatB07 || [3.6, -.75, -34.4], curtain = G.world.curtain; curtain?.set?.(0); const crowd = audience(); G.player.sit(seat[0], seat[1], seat[2], 0, 1.5); G.world.enter(G.world.zone('hall') || G.world.current, true); lamps.push(lamp('hall', { at: [0, 6.2, -30], color: '#c9d4dc', i: 7, d: 16, p: 6 })); const beam = lamp('hall', { at: [2, 6, -20], dir: [-.1, -.12, -1], color: '#dfe8f0', i: 50, d: 30, angle: .34, p: 9 }); lamps.push(beam); G.lights.snap(G.camera); G.ui.card('B 排 07 座', '22:10　銀星大戲院', 3); const reel = G.audio.loop?.({ id: '~pro', name: 'projector', at: [1.5, 6, -19], vol: .7, range: 40 }), murmurs = G.audio.loop?.({ id: '~crowd', name: 'crowd', at: [0, 0, -27], vol: .16, range: 40 }); const flick = () => { beam.level = .7 + Math.random() * .3; }; tickers.add(flick); await pause(.6); await Promise.race([G.ui.fade(0, 1.2), stopped]); G.ui.relock(); if (!skipped) G.ui.tip('look', '移動<b>滑鼠</b>環顧四周。');
        await pause(3.4); say('第六卷放完了。銀幕暗下來，片尾還沒到。', null, 3.2); tickers.delete(flick); beam.set?.(false); reel?.set?.(0); await pause(3.4);
        say('「晚安，霧港。」', '布幕後的聲音', 2.6); G.audio.murmur?.('shen', 1.6, { at: [0, 1.6, -43], vol: 1, phone: true }); await pause(2.8); if (!skipped) G.audio.sfx?.('horn', { at: [0, 2, -46], vol: .3, rate: 1.25 }); await pause(1.5); if (!skipped) G.audio.sfx?.('horn', { at: [0, 2, -46], vol: .3, rate: 1.25 }); say('「最後這一卷，獻給那個沒人記得名字的人。」', '布幕後的聲音', 4); G.audio.murmur?.('shen', 3, { at: [0, 1.6, -43], vol: 1, phone: true }); await pause(3.1); if (!skipped) G.audio.sfx?.('glass', { at: [-9, 1, -43], vol: .6 }); await pause(1.6);
        /* 三、空的舞台 */
        say('22:11。布幕升起。', null, 2.2); if (!skipped) { G.audio.sfx?.('ratchet', { at: [-13, 3, -40] }); murmurs?.set?.(.34); } curtain?.go ? curtain.go(1, 4.5) : curtain?.set?.(1); lamps.push(lamp('stage', { at: [0, 8.4, -40.6], dir: [0, -1, -.22], color: '#dfeaf2', i: 95, d: 14, angle: .3, p: 12, shadow: true })); await pause(4.6); say('台上只有一支麥克風，和一瓶白花。', null, 3); await pause(3.4);
        const gao = actor({ id: 'gao', at: [10.4, 0, -42], yaw: -Math.PI / 2, pose: 'run' }); if (gao) { cast.push(gao); gao.walk([[1.6, 0, -41.6]], 3.4, 'point'); } G.audio.sfx?.('doorshut', { at: [12, 1, -39], vol: 1 }); await pause(3.1); gao?.face([0, 0, -30]); if (gao) gao.talk = 5; murmurs?.set?.(.6); say('「第七卷被拿走了！月白呢？剛剛明明還在這裡！」', '高啟明', 4.4); await pause(4.8); say('22:12。整座戲院都在找她。沒有人在看我手裡的信。', null, 3.6); await pause(3.6);
        await Promise.race([G.ui.fade(1, 1), stopped]); curtain?.set?.(.15); crowd?.();
      } catch (e) { console.error('[prologue]', e); G.errors.push('prologue: ' + e.message); }
      /* 收拾現場，回到大廳 */
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); tickers.clear(); bar.remove(); for (const a of cast) a?.remove(); cast = []; for (const l of lamps) G.lights.remove(l); for (const id of ['~pro', '~crowd']) G.audio.loops?.get?.(id)?.stop(); G.scene.getObjectByName('~audience')?.removeFromParent(); G.scene.getObjectByName('~envelope')?.removeFromParent(); G.world.curtain?.set?.(.15);
      await G.ui.fade(1, skipped ? .4 : 0); hideCast(false); G.interact.sealed = false; G.input.enabled = true; G.player.control = true; G.player.stand(); G.player.tween = null; G.player.teleport(-1.4, 0, -9.4, 0); G.world.enter(G.world.zone('lobby') || G.world.current, true); G.weather.snap(); G.lights.snap(G.camera); G.audio.scene?.('lobby'); G.story.addEvidence('letter', { silent: true, how: '門僮轉交' });
      await new Promise(done => { G.ui.fade(0, 1); G.audio.sfx?.('paper'); const L = G.ui.letter(() => done()); if (!L) done(); });
      release(); G.ui.root.classList.remove('prologue'); G.ui.card('售票大廳', '22:14　銀星大戲院'); G.story.quest('main', 0); api.active = false; skip = null; G.ui.relock();
      setTimeout(() => G.ui.tip('move', '<b>W A S D</b> 移動，<b>滑鼠</b>環顧。<b>E</b> 互動，<b>F</b> 手電筒。沒有標記會告訴妳該去哪裡。'), 1200); setTimeout(() => G.ui.tip('bag', '<b>Tab</b> 隨身證物，<b>M</b> 地圖，<b>J</b> 筆記，<b>Q</b> 推理板。<b>X</b> 或 <b>Ctrl</b> 蹲下。'), 12000);
    },
  };
  /* 白蠟封口的信封，飛到手邊 */
  function envelope() { const g = new THREE.Group(); g.name = '~envelope'; const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .13, .004), new THREE.MeshStandardMaterial({ color: '#d9cdb0', roughness: .9 })), w = new THREE.Mesh(new THREE.CylinderGeometry(.013, .014, .006, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8c2f2a', roughness: .35 })); w.position.set(0, -.008, .004); g.add(m, w); g.position.set(-.7, 1.15, -5.1); G.scene.add(g); return g; }
  function flyTo(g, set) { const a = g.position.clone(), q = g.quaternion.clone(); let t = 0; const f = dt => { t = Math.min(1, t + dt / 1.5); const c = G.camera, e = smooth(t), p = V(.02, -.12, -.42).applyMatrix4(c.matrixWorld); g.position.lerpVectors(a, p, e); g.quaternion.slerpQuaternions(q, c.quaternion, e); }; set.add(f); }
  return api;
}
