const V=new URL('../vendor/', import.meta.url).href;const M={three:V+'three.module.min.js','three-addons':V+'three-addons.min.js',rapier:V+'rapier3d.min.js'};
export async function resolve(s,c,n){ if(M[s]) return {url:M[s],shortCircuit:true,format:'module'}; return n(s,c); }
export async function load(u,c,n){ if(u.startsWith('file:')&&u.endsWith('.js')) return n(u,{...c,format:'module'}); return n(u,c); }
