// 各區域取景：P=lobby,hall node tools/play.cjs --size=1280x720 --q=high tools/qa/shots.cjs（視角清單在 views.cjs，照片在 tools/qa/shots/）
const L=require('./shots-lib.cjs'),{V}=require('./views.cjs');const pick=(process.env.P||'').split(',');
module.exports=async t=>L.run(t,pick.flatMap(k=>V[k]),{redo:!!process.env.REDO});
