// Bahnstrecken: Gleis quer über die Karte, Rückweg außerhalb des Spielfelds, damit der Zug immer wiederkommt
import {misch,klemme,abstand,HS} from './karte.js';
import {vereinfache} from './gen.js';
export const ZUEGE={TrainEngine:'Personenzug',TrainEngineNoCars:'Personenzug, lang',TrainEngineAlpine:'Güterzug, sehr lang'};
const AUS=11,hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/** Ecken so runden, wie das Spiel Straßen rundet, damit der Zug auf dem Gleis bleibt */
export function runde(P,r=5.25){const o=[P[0]];for(let i=1;i+1<P.length;i++){const a=P[i-1],p=P[i],b=P[i+1],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,w=Math.acos(klemme((u[0]*v[0]+u[1]*v[1])/lu/lv,-1,1)),t=Math.min(r/Math.tan(w/2||.01),lu*.49,lv*.49);if(Math.PI-w<.05||t<.1){o.push(p);continue}const A=[p[0]+u[0]/lu*t,p[1]+u[1]/lu*t],B=[p[0]+v[0]/lv*t,p[1]+v[1]/lv*t],n=Math.max(2,Math.ceil((Math.PI-w)/.2));for(let j=0;j<=n;j++){const s=j/n;o.push([(1-s)*(1-s)*A[0]+2*s*(1-s)*p[0]+s*s*B[0],(1-s)*(1-s)*A[1]+2*s*(1-s)*p[1]+s*s*B[1]])}}o.push(P[P.length-1]);return o}
/** zu spitze oder zu dichte Knicke entfernen: Waggons sind acht Felder lang */
export function strecken(P,min=11){let Q=P.map(p=>p.slice());for(let v=0;v<60;v++){let b=-1,bw=1e9;for(let i=1;i+1<Q.length;i++){const a=Q[i-1],p=Q[i],c=Q[i+1],m=Math.min(hyp(a,p),hyp(p,c));if(m<min&&m<bw){bw=m;b=i}}if(b<0)break;Q.splice(b,1)}
  for(let v=0;v<40;v++){let g=false;for(let i=1;i+1<Q.length;i++){const a=Q[i-1],p=Q[i],c=Q[i+1],w=Math.abs(((Math.atan2(c[1]-p[1],c[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0])+9.4248)%6.2832)-3.1416);if(w>.75){Q[i]=[(a[0]+2*p[0]+c[0])/4,(a[1]+2*p[1]+c[1])/4];g=true}}if(!g)break}return Q}
/** nächster Punkt auf dem Kartenrand, Ecken ausgespart */
export function randpunkt(k,p,q,ecke=14){const X=k.spielB,Y=k.spielH;let d=q?[p[0]-q[0],p[1]-q[1]]:[p[0]-X/2,p[1]-Y/2];const l=Math.hypot(...d)||1;d=[d[0]/l,d[1]/l];const T=[];if(d[0]>.05)T.push([(X-p[0])/d[0],1]);if(d[0]<-.05)T.push([-p[0]/d[0],3]);if(d[1]>.05)T.push([(Y-p[1])/d[1],2]);if(d[1]<-.05)T.push([-p[1]/d[1],0]);T.push([p[1]+25,0],[X-p[0]+25,1],[Y-p[1]+25,2],[p[0]+25,3]);T.sort((a,b)=>a[0]-b[0]);const[t,s]=T[0],x=klemme(p[0]+d[0]*Math.max(0,t),ecke,X-ecke),y=klemme(p[1]+d[1]*Math.max(0,t),ecke,Y-ecke);return s===0?[x,0]:s===1?[X,y]:s===2?[x,Y]:[0,y]}
const seite=(k,p)=>{const d=[p[1],k.spielB-p[0],k.spielH-p[1],p[0]];return d.indexOf(Math.min(...d))};
/** S: Streckenteile [[…],[…]] zwischen Randpunkten, dazwischen Brücken. Schließt den Kreis und ebnet das Gleisbett. */
export function legeBahn(k,S,o={}){const X=k.spielB,Y=k.spielH,A=S[0][0],T=S[S.length-1],E=T[T.length-1],U=2*(X+Y),raus=p=>{const s=seite(k,p);return s===0?[p[0],-AUS]:s===1?[X+AUS,p[1]]:s===2?[p[0],Y+AUS]:[-AUS,p[1]]};
  const um=p=>{const s=seite(k,p);return s===0?p[0]:s===1?X+p[1]:s===2?X+Y+X-p[0]:2*X+Y+Y-p[1]},eck=[[-AUS,-AUS,0],[X+AUS,-AUS,X],[X+AUS,Y+AUS,X+Y],[-AUS,Y+AUS,2*X+Y]],e=um(E),a=um(A);
  const ring=vor=>{const L=[];let l=((vor?a-e:e-a)%U+U)%U;for(const c of eck){const d=((vor?c[2]-e:e-c[2])%U+U)%U;if(d<l)L.push([d,c])}return[l,L.sort((m,n)=>m[0]-n[0]).map(m=>m[1].slice(0,2))]};
  const nassAuf=L=>{let n=0;const P=[raus(E),...L,raus(A)];for(let i=0;i+1<P.length;i++){const l=hyp(P[i],P[i+1]);for(let t=0;t<l;t+=2){const x=Math.round(misch(P[i][0],P[i+1][0],t/l)+k.rand),y=Math.round(misch(P[i][1],P[i+1][1],t/l)+k.rand);if(x>=0&&y>=0&&x<k.B&&y<k.H&&k.nass[y*k.B+x])n++}}return n};
  const R=[ring(true),ring(false)].map(([l,L])=>[nassAuf(L)*40+l,L]).sort((m,n)=>m[0]-n[0])[0][1];
  // Kreis: Rückweg hängt am letzten und ersten Streckenteil, Naht liegt außerhalb in der Mitte des Rückwegs
  const aussen=[E,raus(E),...R,raus(A),A],teile=S.map(s=>s.map(p=>p.slice(0,2)));
  let bi=1,bl=0;for(let i=1;i+2<aussen.length;i++){const l=hyp(aussen[i],aussen[i+1]);if(l>bl){bl=l;bi=i}}const naht=[misch(aussen[bi][0],aussen[bi+1][0],.5),misch(aussen[bi][1],aussen[bi+1][1],.5)];
  teile[0]=[naht,...aussen.slice(bi+1,-1),...teile[0]];const m=teile.length-1;teile[m]=[...teile[m],...aussen.slice(1,bi+1),naht];
  // weite Bögen aus vielen kleinen Knicken: die zeichnet das Spiel nahtlos, und die langen Waggons laufen ruhig
  const gleis=teile.map(t=>runde(t.filter((p,i)=>!i||hyp(p,t[i-1])>.5),16).filter((p,i,a)=>!i||i===a.length-1||hyp(p,a[i-1])>1.2));
  return schliesseAb(k,gleis,o)}
/** Fahrweg, Haltepunkt und Gleisbett aus fertigen Gleisteilen; zwischen zwei Teilen liegt eine Brücke */
function schliesseAb(k,gleis,o){const X=k.spielB,Y=k.spielH,lauf=[];
  gleis.forEach((g,i)=>{const r=g;r.forEach((p,j)=>lauf.push([p[0],p[1],j===r.length-1&&i<gleis.length-1?'bruecke':'']))});lauf.pop();
  if(o.halt){let b=-1,bw=14;lauf.forEach((p,i)=>{const d=Math.hypot(p[0]-o.halt[0],p[1]-o.halt[1]);if(!p[2]&&d<bw&&i>2){bw=d;b=i}});
    if(b<0){// Haltepunkt einfügen
      let q=0,m=1e9;for(let i=1;i<lauf.length;i++){const d=abstand(o.halt[0],o.halt[1],[lauf[i-1],lauf[i]],true);if(d<m){m=d;q=i}}if(m<20&&lauf[q-1][2]!=='bruecke'){const a=lauf[q-1],c=lauf[q],t=klemme(((o.halt[0]-a[0])*(c[0]-a[0])+(o.halt[1]-a[1])*(c[1]-a[1]))/(hyp(a,c)**2||1),.1,.9);lauf.splice(q,0,[misch(a[0],c[0],t),misch(a[1],c[1],t),'halt'])}}else lauf[b][2]='halt'}
  // Gleisbett
  let pg=0;for(const w of k.wasser)pg=Math.max(pg,w.z/HS);for(const g of gleis){const P=[],r=g;for(let i=0;i+1<r.length;i++){const l=hyp(r[i],r[i+1]),n=Math.max(1,Math.round(l));for(let j=0;j<n;j++)P.push([misch(r[i][0],r[i+1][0],j/n),misch(r[i][1],r[i+1][1],j/n)])}P.push(r[r.length-1]);k._nasszu=pg?pg+3:0;k.trasse(P.map(p=>[klemme(p[0],-k.rand+1,X+k.rand-2),klemme(p[1],-k.rand+1,Y+k.rand-2)]),4.6,1.3);k._nasszu=0}
  k.wasserNeu();const b={typ:'TrainTrack',gleis,lauf,...(o.br?{br:o.br}:{}),zug:o.zug===undefined?'TrainEngine':o.zug};k.bahnen=[...k.bahnen,b];return b}
/** kürzester Weg mit festen Fahrtrichtungen: Bogen, Gerade, Bogen. Liefert [Länge, Punkte] ohne den Startpunkt */
function bogenweg(a,wa,b,wb,r){const Z=6.283185307,nn=w=>{w=((w%Z)+Z)%Z;return w>Z-1e-6?0:w};let best=null;
  for(const s of[1,-1])for(const t of[1,-1]){const A=[a[0]-s*r*Math.sin(wa),a[1]+s*r*Math.cos(wa)],B=[b[0]-t*r*Math.sin(wb),b[1]+t*r*Math.cos(wb)],d=hyp(A,B);let w=Math.atan2(B[1]-A[1],B[0]-A[0]),g=d;
    if(s!==t){if(d<2*r)continue;g=Math.sqrt(d*d-4*r*r);w+=s*Math.atan2(2*r,g)}else if(d<1e-6)w=wa;
    const u=nn(s*(w-wa)),v=nn(t*(wb-w)),l=r*(u+v)+g;if(!best||l<best.l)best={l,s,t,A,B,u,v,w}}
  const o=[],{s,t,A,B,u,v,w}=best,bogen=(M,q,von,um)=>{const n=Math.ceil(um/.12);for(let j=0;j<=n;j++){const x=von+q*um*(n?j/n:0);o.push([M[0]+q*r*Math.sin(x),M[1]-q*r*Math.cos(x)])}};
  bogen(A,s,wa,u);bogen(B,t,w,v);o.push(b.slice(0,2));return[best.l,o]}
const winkelZu=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),MAXBR=95;
/** geschlossene weiche Linie genau durch alle Knoten. Knoten: [x,y,{w: feste Richtung, br: hier beginnt eine Brücke}] */
function ringlinie(N){const n=N.length,W=N.map((p,i)=>{if(p[2]?.w!==undefined)return p[2].w;const a=winkelZu(N[(i+n-1)%n],p),b=winkelZu(p,N[(i+1)%n]);let d=(b-a+9.42477796)%6.283185307-3.14159265;
    // die Richtung richtet sich stärker nach der kürzeren Nachbarstrecke, dort ist weniger Platz zum Einlenken
    const la=hyp(N[(i+n-1)%n],p),lb=hyp(p,N[(i+1)%n]);return a+d*klemme(la/(la+lb||1),.3,.7)});
  return N.map((p,i)=>{const q=N[(i+1)%n],l=hyp(p,q);if(p[2]?.br)return[q.slice(0,2)];let b=null;for(const r of[16,13,10.5,8.5,7,5.5,4,3,2,1]){const[m,L]=bogenweg(p,W[i],q,W[(i+1)%n],r);if(m<l*1.35+1){b=L;break}}return b||[q.slice(0,2)]})}
const aussen=(k,p)=>!k.innen(p[0],p[1],0);
/** Knoten der ganzen Runde: die gesetzten Punkte und, wenn nötig, der Rückweg außerhalb des Spielfelds */
function rundeAus(k,P0){const X=k.spielB,Y=k.spielH,R=Math.max(1,k.rand-2),AU=Math.min(7,R),P=P0.map(p=>[klemme(p[0],-R,X+R),klemme(p[1],-R,Y+R)]).filter((p,i,a)=>!i||hyp(p,a[i-1])>3),n=P.length;
  if(n>3&&hyp(P[0],P[n-1])<8)return{N:P.slice(0,-1),P,zu:true};if(n<2)return{N:P,P,zu:false};
  const raus=p=>{const s=seite(k,p);return s===0?[p[0],-AU]:s===1?[X+AU,p[1]]:s===2?[p[0],Y+AU]:[-AU,p[1]]},U=2*(X+Y),um=p=>{const s=seite(k,p);return s===0?klemme(p[0],0,X):s===1?X+klemme(p[1],0,Y):s===2?X+Y+X-klemme(p[0],0,X):2*X+Y+Y-klemme(p[1],0,Y)};
  // Enden im Spielfeld laufen geradeaus bis hinter den Kartenrand, Enden außerhalb bleiben, wo sie gesetzt wurden
  const H=p=>[p[0],p[1],{hilf:1}],vorn=aussen(k,P[0])?[]:[H(raus(randpunkt(k,P[0],P[1])))],hint=aussen(k,P[n-1])?[]:[H(raus(randpunkt(k,P[n-1],P[n-2])))],A=vorn[0]||P[0],E=hint[0]||P[n-1],e=um(E),a=um(A),eck=[[-AU,-AU,0],[X+AU,-AU,X],[X+AU,Y+AU,X+Y],[-AU,Y+AU,2*X+Y]];
  const strecke=[...vorn,...P,...hint];let best=null;
  for(const vor of[true,false]){const ges=((vor?a-e:e-a)%U+U)%U,L=[];for(const c of eck){const d=((vor?c[2]-e:e-c[2])%U+U)%U;if(d<ges)L.push([d,c.slice(0,2)])}const K=L.sort((m,q)=>m[0]-q[0]).map(m=>m[1]).filter(c=>hyp(c,E)>12&&hyp(c,A)>12),Q=[E,...K,A];
    let w=0;for(let i=0;i+1<Q.length;i++){const l=hyp(Q[i],Q[i+1]);for(let t=0;t<l;t+=2){const p=[misch(Q[i][0],Q[i+1][0],t/l),misch(Q[i][1],Q[i+1][1],t/l)];w+=2;if(nassBei(k,p))w+=40;if(hyp(p,E)>14&&hyp(p,A)>14&&abstand(p[0],p[1],strecke,true)<5)w+=60}}
    if(!best||w<best[0])best=[w,K]}
  return{N:[...strecke,...best[1].map(H)],P,zu:false}}
const nassBei=(k,p)=>k.nass[k.i(klemme(Math.round(p[0]+k.rand),0,k.B-1),klemme(Math.round(p[1]+k.rand),0,k.H-1))];
/** Verlauf berechnen, ohne etwas zu ändern: dieselbe Linie zeigt die Vorschau und baut das Werkzeug.
    teile: je Abschnitt die Punkte ab einem Knoten, bruecken: [a,b], ausgelassen: gesetzte Punkte im Wasser, über die eine Brücke führt */
export function planeBahn(k,P0){let{N,P,zu}=rundeAus(k,P0);if(N.length<2||N.length===2&&zu)return null;
  for(let v=0;v<12;v++){const T=ringlinie(N),n=N.length,F=[];// fein abtasten: [x,y,Abschnitt,Brücke?]
    for(let i=0;i<n;i++){let a=N[i];for(const b of T[i]){const l=hyp(a,b),m=Math.max(1,Math.ceil(l/.5));for(let j=0;j<m;j++)F.push([misch(a[0],b[0],j/m),misch(a[1],b[1],j/m),i,!!N[i][2]?.br]);a=b}}
    const M=F.length,S=[0];for(let i=0;i<M;i++)S.push(S[i]+hyp(F[i],F[(i+1)%M]));const W=F.map(p=>!p[3]&&nassBei(k,p)?1:0);if(!W.includes(0))break;let st=W.indexOf(0);
    // erste noch nicht überbrückte Querung suchen
    let fund=null;for(let j=0;j<M&&!fund;j++){const i=(st+j)%M;if(!W[i]||F[i].dicht)continue;let a=j,b=j;while(W[(st+b)%M])b++;
      // schmale Landzungen mitnehmen
      for(let c=b,leer=0;leer<16&&c<M;c++){if(W[(st+c)%M]){b=c+1;leer=0}else leer++}
      a-=8;b+=8;const pa=F[((st+a)%M+M)%M],pb=F[(st+b)%M],weg=(b-a)*.5,ch=hyp(pa,pb);if(ch>MAXBR||ch<weg*.6||ch<4||b-a>M*.6){j=b;continue}// zu lang oder längs im Fluss: dort entsteht ein Damm
      let frei=true;for(let c=a;c<=b;c++)if(F[((st+c)%M+M)%M][3])frei=false;if(!frei){j=b;continue}fund=[pa,pb,a,b]}
    if(!fund)break;const[pa,pb]=fund,w=winkelZu(pa,pb),A=[pa[0],pa[1],{w,br:1}],B=[pb[0],pb[1],{w}];
    // Knoten zwischen den Ufern ersetzen
    const ia=pa[2],ib=pb[2],neu=[];if(ia===ib&&hyp(N[ia],pa)<=hyp(N[ia],pb)+1e-6){for(let i=0;i<n;i++){neu.push(N[i]);if(i===ia)neu.push(A,B)}}else{let i=(ib+1)%n;neu.push(B);for(let c=0;c<n;c++){neu.push(N[i]);if(i===ia)break;i=(i+1)%n}neu.push(A)}
    N=neu.filter((p,i,a)=>p[2]?.w!==undefined||!a.some(q=>q[2]?.w!==undefined&&hyp(p,q)<2.5))}
  const T=ringlinie(N),G=p=>[klemme(p[0],1.5-k.rand,k.spielB+k.rand-2.5),klemme(p[1],1.5-k.rand,k.spielH+k.rand-2.5)],teile=T.map((t,i)=>({von:G(N[i]),p:t.map(G),br:!!N[i][2]?.br,rueck:!!(N[i][2]?.hilf||N[(i+1)%N.length][2]?.hilf)}));
  const linie=[];for(const t of teile)linie.push(t.von,...t.p);
  let in_=0,ge=0;for(const t of teile){let a=t.von;for(const b of t.p){const l=hyp(a,b),m=Math.ceil(l);for(let j=0;j<m;j++){ge++;if(k.innen(misch(a[0],b[0],j/m),misch(a[1],b[1],j/m)))in_++}a=b}}
  return{teile,linie,zu,bruecken:teile.filter(t=>t.br).map(t=>[t.von,t.p[0]]),ausgelassen:P.filter(p=>abstand(p[0],p[1],linie,true)>1),draussen:1-in_/(ge||1)}}
/** von Hand gesetzte Punkte: das Gleis läuft genau hindurch, auch außerhalb des Spielfelds */
export function bahnAusPunkten(k,P,o={}){const pl=planeBahn(k,P);if(!pl)return null;
  // Naht, zugleich Startplatz der Lok: Mitte der längsten Geraden, möglichst außerhalb des Spielfelds
  let naht=null,bw=-1;pl.teile.forEach((t,i)=>{if(t.br)return;let a=t.von;t.p.forEach((b,j)=>{const l=hyp(a,b),m=[misch(a[0],b[0],.5),misch(a[1],b[1],.5)],w=l+(aussen(k,m)?1000:0);if(w>bw){bw=w;naht=[i,j,m]}a=b})});
  const n=pl.teile.length,[ni,nj,m]=naht,gleis=[[m,...pl.teile[ni].p.slice(nj)]];
  for(let c=1;c<=n;c++){const t=pl.teile[(ni+c)%n];if(t.br)gleis.push([t.p[0]]);else gleis[gleis.length-1].push(...(c===n?[...t.p.slice(0,nj),m]:t.p))}
  const fest=p=>P.some(q=>hyp(p,q)<.01);for(let i=0;i<gleis.length;i++)gleis[i]=gleis[i].filter((p,j,a)=>!j||hyp(p,a[j-1])>.01).reduce((L,p,j,a)=>{const l=L[L.length-1];if(l&&j<a.length-1&&hyp(p,l)<1.2&&!fest(p))return L;if(l&&L.length>1&&hyp(p,l)<1.2&&!fest(l))L.pop();L.push(p);return L},[]);
  k.bruecken=[...k.bruecken,...pl.bruecken.map(([a,b])=>({typ:'Industrial',a,b}))];return{bahn:schliesseAb(k,gleis,{...o,br:pl.bruecken}),plan:pl}}
