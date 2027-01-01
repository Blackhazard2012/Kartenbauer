// Straßennetz: Kreuzungen, Einmündungen und ihre Darstellung nach den Regeln des Spiels (W3DRoadBuffer)
import {klemme,misch,abstand} from './karte.js';
const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),gl=(a,b)=>Math.abs(a[0]-b[0])<.002&&Math.abs(a[1]-b[1])<.002;
const ART=/Lane|Cobble|Dirt|Gravel/,rang=t=>/Lane|Cobble/.test(t)?2:1;
export const istStrasse=t=>ART.test(t)&&!/Tracks/.test(t);
/** Lotfußpunkt auf einem Linienzug: {p,i,d} */
export function fuss(P,q){let b=null;for(let i=0;i+1<P.length;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dy=c[1]-a[1],t=klemme(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1),p=[a[0]+dx*t,a[1]+dy*t],d=hyp(p,q);if(!b||d<b.d)b={p,i,d}}return b}
export function grad(k,typ,p){let n=0;for(const w of k.wege)if(w.typ===typ)for(let i=0;i<w.punkte.length;i++)if(gl(w.punkte[i],p))n+=(i>0)+(i<w.punkte.length-1);return n}
const ersetze=(k,w,n)=>{k.wege=k.wege.map(x=>x===w?n:x);return n};
/** gemeinsamen Punkt in eine Straße einsetzen; gibt den tatsächlich benutzten Punkt zurück */
function knoten(k,w,q,ganz=2.6){const f=fuss(w.punkte,q),P=w.punkte;let j=-1,m=ganz;P.forEach((p,i)=>{const d=hyp(p,f.p);if(d<m){m=d;j=i}});if(j>=0)return P[j];
  const N=[...P.slice(0,f.i+1),f.p,...P.slice(f.i+1)],fest=p=>grad(k,w.typ,p)>2;
  // Knicke direkt neben der Kreuzung stören den Anschluss
  const L=N.filter((p,i)=>p===f.p||i===0||i===N.length-1||hyp(p,f.p)>3.6||fest(p));ersetze(k,w,{...w,punkte:L});return f.p}
const schnitt=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],n=r[0]*s[1]-r[1]*s[0];if(Math.abs(n)<1e-9)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/n,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/n;return t>-1e-6&&t<1+1e-6&&u>-1e-6&&u<1+1e-6?[a[0]+r[0]*t,a[1]+r[1]*t]:null};
/** Straße w mit allen vorhandenen verbinden: Kreuzung, Einmündung oder weicher Anschluss bei anderem Belag */
export function verknuepfe(k,w,breite=()=>3){if(!istStrasse(w.typ)||!k.wege.includes(w))return;
  const andere=()=>k.wege.filter(x=>x!==w&&istStrasse(x.typ));
  // Enden einrasten
  for(const e of[0,1]){const P=w.punkte,z=e?P.length-1:0,p=P[z];let b=null;for(const x of andere()){const f=fuss(x.punkte,p);if(f.d<2.4&&(!b||f.d<b.f.d))b={x,f}}if(!b||b.f.d<.002&&b.x.typ===w.typ&&b.x.punkte.some(q=>gl(q,p)))continue;
    if(b.x.typ===w.typ){const q=knoten(k,b.x,p),N=P.slice();N[z]=q;w=ersetze(k,w,{...w,punkte:N})}
    else{const Q=b.x.punkte,end=[Q[0],Q[Q.length-1]].find(q=>hyp(q,p)<1.4),N=P.slice();if(end)N[z]=end;else{const v=P[e?z-1:1],l=hyp(v,b.f.p)||1,h=breite(b.x.typ)*.46;N[z]=[b.f.p[0]+(v[0]-b.f.p[0])/l*h,b.f.p[1]+(v[1]-b.f.p[1])/l*h];const na=[...(w.naht||[false,false])];na[e]=true;w={...w,naht:na,_a:w};k.wege=k.wege.map(x=>x===w._a?w:x);delete w._a}w=ersetze(k,w,{...w,punkte:N})}}
  // Überschneidungen gleicher Straßen: gemeinsamer Punkt
  for(let v=0;v<40;v++){let g=null;such:for(const x of andere()){if(x.typ!==w.typ)continue;for(let i=0;i+1<w.punkte.length;i++)for(let j=0;j+1<x.punkte.length;j++){const s=schnitt(w.punkte[i],w.punkte[i+1],x.punkte[j],x.punkte[j+1]);if(!s)continue;if(w.punkte.some(p=>gl(p,s))&&x.punkte.some(p=>gl(p,s)))continue;const nahW=w.punkte.find(p=>hyp(p,s)<2.4&&x.punkte.some(q=>gl(q,p)));if(nahW)continue;g={x,s};break such}}if(!g)break;
    const q=knoten(k,g.x,g.s),f=fuss(w.punkte,q);if(w.punkte.some(p=>gl(p,q)))break;const N=[...w.punkte.slice(0,f.i+1),q,...w.punkte.slice(f.i+1)].filter((p,i,a)=>p===q||i===0||i===a.length-1||hyp(p,q)>3.6||grad(k,w.typ,p)>2);w=ersetze(k,w,{...w,punkte:N})}
  // anderer Belag: der einfachere Weg endet links und rechts am Straßenrand
  for(let v=0;v<40;v++){let g=null;such2:for(const x of andere()){if(x.typ===w.typ)continue;const[u,o]=rang(w.typ)<=rang(x.typ)?[w,x]:[x,w];for(let i=0;i+1<u.punkte.length;i++)for(let j=0;j+1<o.punkte.length;j++){const s=schnitt(u.punkte[i],u.punkte[i+1],o.punkte[j],o.punkte[j+1]);if(!s||hyp(s,u.punkte[0])<2.2||hyp(s,u.punkte[u.punkte.length-1])<2.2)continue;g={u,o,s,i};break such2}}if(!g)break;
    const{u,o,s,i}=g,h=breite(o.typ)*.46,A=u.punkte.slice(0,i+1).filter(p=>hyp(p,s)>2.5),B=u.punkte.slice(i+1).filter(p=>hyp(p,s)>2.5),an=(p)=>{const l=hyp(p,s)||1;return[s[0]+(p[0]-s[0])/l*h,s[1]+(p[1]-s[1])/l*h]},na=u.naht||[false,false],T=[];
    if(A.length)T.push({...u,punkte:[...A,an(A[A.length-1])],naht:[na[0],true]});if(B.length)T.push({...u,punkte:[an(B[0]),...B],naht:[true,na[1]]});const ich=u===w;k.wege=k.wege.flatMap(x=>x===u?T:[x]);if(ich){if(!T.length)return;for(const t of T.slice(1))rest.push(t);w=T[0]}}
  while(rest.length){const r=rest.pop();if(k.wege.includes(r))verknuepfe(k,r,breite)}return w}
const rest=[];
/** Neuen Weg ab seinem Anfang nur bis zum ersten vorhandenen Weg führen und dort im rechten Winkel anschließen */
export function anschluss(k,typ,pfad,o={}){const br=o.breite||(()=>3),N=k.wege.filter(w=>istStrasse(w.typ)),dist=p=>{let b=null;for(const w of N){const f=fuss(w.punkte,p);if(f&&(!b||f.d<b.d))b={...f,w}}return b};let P=pfad,ziel=null;const nah=o.nah||2.6;
  for(let i=o.ab||3;i<P.length;i++){const d=dist(P[i]);if(d&&d.d<nah){let j=i;while(j>0&&dist(P[j]).d<7.5)j--;ziel=dist(P[j]);P=P.slice(0,j+1);if(j===0&&ziel.d<2)return null;break}}
  P=o.vereinfache(P);P=P.filter((p,i,a)=>!i||i===a.length-1||hyp(p,a[i-1])>4.5);const w={typ,punkte:P.map(p=>p.slice(0,2)),ecke:'rund',...(o.extra||{})},na=[!!o.weich,!!o.weich&&!ziel];
  if(ziel){const x=ziel.w,Q=P[P.length-1],E=[x.punkte[0],x.punkte[x.punkte.length-1]].find(e=>hyp(e,ziel.p)<2.6);let q=E&&grad(k,x.typ,E)<4?E:null;
    if(!q&&x.typ===typ){q=knoten(k,x,ziel.p);if(grad(k,typ,q)>3){const R=k.wege.find(w=>w.typ===typ&&w.punkte.some(p=>p===q))||x,f=fuss(R.punkte,[q[0]+(Q[0]-q[0])*.2,q[1]+(Q[1]-q[1])*.2]);q=knoten(k,R,[f.p[0]+4,f.p[1]+4],1)}}
    if(!q){const l=hyp(Q,ziel.p)||1,h=br(x.typ)*.46;q=[ziel.p[0]+(Q[0]-ziel.p[0])/l*h,ziel.p[1]+(Q[1]-ziel.p[1])/l*h];na[1]=true}
    if(hyp(q,Q)<3.5&&w.punkte.length>1)w.punkte.pop();w.punkte.push(q)}
  if(w.punkte.length<2||hyp(w.punkte[0],w.punkte[1])<1&&w.punkte.length===2)return null;w.naht=na;k.wege=[...k.wege,w];return w}

// ---- Darstellung: Bänder bis an die Kreuzungsstücke, Kreuzungsstücke aus der Straßentextur
const dreh=(v,w)=>[v[0]*Math.cos(w)-v[1]*Math.sin(w),v[0]*Math.sin(w)+v[1]*Math.cos(w)],kr=(a,b)=>a[0]*b[1]-a[1]*b[0],sk=(a,b)=>a[0]*b[0]+a[1]*b[1],mal=(a,f)=>[a[0]*f,a[1]*f],pl=(a,b)=>[a[0]+b[0],a[1]+b[1]],eins=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l]},vz=(a,b)=>{const c=kr(a,b);return c>0?1:c<0?-1:0};
function stueck(L,R,Nn,E,uo,vo,s,sv=s){R=eins(R);Nn=eins(Nn);return{E,uv:p=>{const d=[p[0]-L[0],p[1]-L[1]];return[uo+sk(R,d)/(s*4),vo-sk(Nn,d)/(sv*4)]}}}
function kreuzung(L,V,s,a){// L Ort (Welt), V Richtungen der Arme, s Breite, a Anteil in der Textur
  const n=V.length,D=(i,j)=>sk(V[i],V[j]),c45=.7071,aus=[];
  if(n===4){let b=[0,1],m=9;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(D(i,j)<m){m=D(i,j);b=[i,j]}const al=mal(eins([V[b[1]][0]-V[b[0]][0],V[b[1]][1]-V[b[0]][1]]),s/2),r=[0,1,2,3].filter(i=>!b.includes(i)),t=dreh(al,kr(al,V[r[0]])<0?-Math.PI/2:Math.PI/2);
    aus[b[0]]=[mal(al,-1),mal(al,-1)];aus[b[1]]=[al,al];aus[r[0]]=[t,t];aus[r[1]]=[mal(t,-1),mal(t,-1)];const A=al[0]<0?mal(al,-1):al,f=s*1.03/2,u=mal(eins(A),1),nn=[-u[1],u[0]];return{aus,S:stueck(L,u,nn,eck(pl(L,mal(u,-f*1.0)),u,nn,2*f,f),425/512,425/512,s)}}
  let g=null;if(D(0,1)>=-.866&&D(0,2)>=-.866&&D(1,2)>=-.866){let bw=9;for(let i=0;i<3;i++){const[j,q]=[0,1,2].filter(x=>x!==i),s1=vz(V[i],V[j]),s2=vz(V[i],V[q]);if(s1+s2===0&&s1!==s2&&D(i,j)<0&&D(i,q)<0){const w=Math.abs(D(i,j)+c45)+Math.abs(D(i,q)+c45);if(w<bw){bw=w;g=i}}}}
  if(g!==null){const up=mal(V[g],s/2),R=eins(dreh(up,-Math.PI/2)),nn=[-R[1],R[0]];for(let i=0;i<3;i++)if(i===g)aus[i]=[mal(up,.55),up];else{const arm=dreh(up,(vz(up,V[i])>0?3:-3)*Math.PI/4);aus[i]=[mal(arm,1.1),arm]}
    const rv=mal(R,s*1.59),N=mal(nn,s),tl=pl(pl(L,mal(N,.29)),mal(rv,-.5)),bl=pl(tl,mal(N,-1.08));return{aus,S:stueck(L,R,nn,[bl,pl(bl,rv),pl(tl,rv),tl],255/512,226/512,s)}}
  let b=[0,1],m=9;for(const[i,j]of[[0,1],[0,2],[1,2]])if(D(i,j)<m){m=D(i,j);b=[i,j]}const q=3-b[0]-b[1],up1=eins([V[b[1]][0]-V[b[0]][0],V[b[1]][1]-V[b[0]][1]]),up=mal(up1,s/2),sp=kr(up,V[q])<0,t=dreh(up,sp?-Math.PI/2:Math.PI/2),R=eins(t),nn=[-R[1],R[0]];
  if(Math.abs(sk(up1,V[q]))>.5){const fl=vz(t,V[q])===1;if(fl!==sp){aus[b[0]]=[mal(up,-2.05),mal(up,-1)];aus[b[1]]=[mal(up,.46),up]}else{aus[b[0]]=[mal(up,-.46),mal(up,-1)];aus[b[1]]=[mal(up,2.05),up]}const arm=dreh(t,fl?Math.PI/4:-Math.PI/4);aus[q]=[mal(arm,2.1),arm];
    const rv=mal(R,s),N=mal(nn,s*1.35),bl=pl(pl(L,mal(N,fl?-.2:-.8)),mal(rv,-a/2)),w=mal(rv,a/2+1.2);return{aus,S:stueck(L,R,fl?mal(nn,-1):nn,[bl,pl(bl,w),pl(pl(bl,w),N),pl(bl,N)],202/512,364/512,s)}}
  aus[b[0]]=[mal(up,-1),mal(up,-1)];aus[b[1]]=[up,up];aus[q]=[t,t];const f=s*1.03/2,l=a*s/2;return{aus,S:stueck(L,R,nn,eck(pl(L,mal(R,-l)),R,nn,l+f,f),425/512,255/512,s)}}
const eck=(m,r,n,len,h)=>[pl(m,mal(n,-h)),pl(pl(m,mal(r,len)),mal(n,-h)),pl(pl(m,mal(r,len)),mal(n,h)),pl(m,mal(n,h))];
/** wege → {baender:[{typ,punkte(Felder),ecke,n0,n1}],stuecke:[{typ,E,uv}]} */
export function zerlege(wege,def){const T=new Map(),B=[],S=[];for(const w of wege){let g=T.get(w.typ);if(!g)T.set(w.typ,g=[]);g.push(w)}
  for(const[typ,W]of T){const d=def.get(typ);if(!d)continue;const K=new Map(),E=[],s=d.breite,id=p=>Math.round(p[0]*500)+','+Math.round(p[1]*500),nk=p=>{const i=id(p);let n=K.get(i);if(!n)K.set(i,n={p,A:[]});return n},schon=new Set();
    for(const w of W)for(let i=0;i+1<w.punkte.length;i++){const a=nk(w.punkte[i]),b=nk(w.punkte[i+1]);if(a===b)continue;const ia=id(a.p),ib=id(b.p),z=ia<ib?ia+'|'+ib:ib+'|'+ia;if(schon.has(z))continue;schon.add(z);const e={a,b,ecke:w.ecke};E.push(e);a.A.push(e);b.A.push(e);if(w.naht?.[0]&&i===0)a.weich=true;if(w.naht?.[1]&&i+2===w.punkte.length)b.weich=true}
    for(const n of K.values())if(n.A.length===3||n.A.length===4){const V=n.A.map(e=>{const o=e.a===n?e.b:e.a;return eins([o.p[0]-n.p[0],o.p[1]-n.p[1]])}),q=kreuzung(mal(n.p,10),V,s,d.anteil);n.aus=new Map(n.A.map((e,i)=>[e,q.aus[i]]));S.push({typ,...q.S})}
    const an=(n,e)=>{const x=n.aus?.get(e);return x?{p:pl(n.p,mal(x[0],.1)),n:x[1]}:{p:n.p}},fertig=new Set();
    for(const e0 of E){if(fertig.has(e0))continue;fertig.add(e0);const lauf=(n,e)=>{const L=[];while(n.A.length===2){const f=n.A[0]===e?n.A[1]:n.A[0];if(fertig.has(f))break;L.push(n.p);fertig.add(f);n=f.a===n?f.b:f.a;e=f}return{L,n,e}},v=lauf(e0.b,e0),h=lauf(e0.a,e0),A=an(h.n,h.e),Z=an(v.n,v.e);
      B.push({typ,punkte:[A.p,...h.L.reverse(),...v.L,Z.p],ecke:e0.ecke,n0:A.n&&mal(A.n,1),n1:Z.n&&mal(Z.n,-1),fuss:e0});
      for(const[q,nn]of[[A,h.n],[Z,v.n]])if(nn.weich&&nn.A.length===1){const o=q===A?B[B.length-1].punkte[1]:B[B.length-1].punkte.at(-2),r=eins([o[0]-nn.p[0],o[1]-nn.p[1]]);let jv=r;for(const w of wege){if(w.typ===typ||!istStrasse(w.typ))continue;const f=fuss(w.punkte,nn.p),bo=def.get(w.typ)?.breite||30;if(f&&f.d*10<bo*.55){const c=w.punkte[f.i],x=w.punkte[f.i+1],rv=[x[0]-c[0],x[1]-c[1]];jv=eins(dreh(rv,vz(rv,r)===1?Math.PI/2:-Math.PI/2));break}}
        const L=mal(nn.p,10),N=[-jv[1],jv[0]],breit=s*d.anteil/Math.max(.35,Math.abs(sk(jv,r))),rv=mal(jv,s*48/128),nv=mal(N,breit*(1+8/128)),tl=pl(pl(L,mal(nv,.5)),mal(rv,-.65)),bl=pl(tl,mal(nv,-1));S.push({typ,...stueck(L,jv,N,[bl,pl(bl,rv),pl(tl,rv),tl],106/512,425/512,s,breit)});
        const b=B[B.length-1];if(q===A)b.n0=jv;else b.n1=mal(jv,-1)}}}
  return{baender:B,stuecke:S}}
