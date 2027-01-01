// Zufallskarten, Siedlungen, Vorräte
import {Karte,THEMEN,GRUND,HS,KLIPPE,klemme,glatt,misch,zufall,rauschen,klecks,verein,inPoly,abstand,kurve} from './karte.js';
import {verknuepfe,anschluss} from './netz.js';
import {siedle} from './bau.js';
export const GROESSEN={klein:.78,mittel:1,gross:1.28,riesig:1.55};
export const feldzahl=(n,g)=>Math.min(560,Math.round((176+28*n)*GROESSEN[g]/2)*2);
const da=(info,L)=>info?L.filter(n=>info(n)):L;

export function eben(k,x,y,r,max=4){const q=k.kasten(x-r,y-r,x+r,y+r);if(!k.innen(x,y,r))return false;for(let b=q[1];b<=q[3];b+=1)for(let a=q[0];a<=q[2];a+=1){if(Math.hypot(a-k.rand-x,b-k.rand-y)>r)continue;const i=b*k.B+a;if(k.nass[i]||k.spanne(i)>max)return false}return true}
export function polster(k,x,y,r){let s=0,n=0;const q=k.kasten(x-r,y-r,x+r,y+r);for(let b=q[1];b<=q[3];b++)for(let a=q[0];a<=q[2];a++){s+=k.hoehe[b*k.B+a];n++}s/=n;return k._f(x-r,y-r,x+r,y+r,4,(a,b,h)=>misch(h,s,1-glatt(r,r+4,Math.hypot(a-x,b-y))))}
const aufWeg=(k,x,y,r)=>k.wege.concat(k.bahnen.flatMap(b=>b.gleis.map(punkte=>({punkte})))).some(w=>{for(let i=0;i+1<w.punkte.length;i++){const a=w.punkte[i],b=w.punkte[i+1];if(Math.min(a[0],b[0])-r>x||Math.max(a[0],b[0])+r<x||Math.min(a[1],b[1])-r>y||Math.max(a[1],b[1])+r<y)continue;if(abstand(x,y,[a,b],true)<r)return true}return false});
export function platz(k,x,y,rmin,rmax,wi,rad,o={}){let best=null,bw=1e9;for(let r=rmin;r<=rmax;r+=1.5)for(let j=0;j<32;j++){const w=wi+(j%2?1:-1)*(j+1>>1)*Math.PI/16,a=x+Math.cos(w)*r,b=y+Math.sin(w)*r;if(!k.innen(a,b,rad+2))continue;const S=(r-rmin)*.6+Math.abs(w-wi)*(o.treue??7);if(S>=bw||!eben(k,a,b,rad,o.max||6)||!k.frei(a,b,rad+(rad>5?6:3)))continue;if(o.D&&o.D[k.i(Math.floor(a+k.rand),Math.floor(b+k.rand))]<0)continue;if(aufWeg(k,a,b,rad+1.5))continue;if(k.starts.concat(k.plaetze).some(s=>Math.hypot(s.x-a,s.y-b)<(o.abst||13)))continue;bw=S;best=[a,b]}return best}

export const siedlung=(k,cx,cy,r,o)=>siedle(k,cx,cy,r,{...o,eben:polster});

/** Vorratslager und Ölbohrtürme gerecht um die Startpunkte verteilen */
export function versorge(k,o={}){const info=o.info,neu=[],mx=k.spielB/2,my=k.spielH/2,gibt=n=>!info||info(n),S=k.starts;const lege=(n,p,a,r)=>{polster(k,p[0],p[1],r);const e={n,x:p[0],y:p[1],a};k.objekte.push(e);neu.push(e)};
  if(!S.length)return neu;const D=k.flut(S[0].x,S[0].y);
  S.forEach((s,i)=>{const w=Math.atan2(s.y-my,s.x-mx);let p=platz(k,s.x,s.y,19,34,w+(o.seite??1)*Math.PI*.5,7,{D})||platz(k,s.x,s.y,17,45,w,6,{D,max:9,treue:2});if(p)lege('SupplyDock',p,Math.round(w/(Math.PI/2))*Math.PI/2,7);
    if((o.menge??1)>=1){p=platz(k,s.x,s.y,42,70,w-Math.PI*.62,7,{D,abst:26});if(p)lege('SupplyDock',p,0,7)}
    if((o.menge??1)>=2){p=platz(k,s.x,s.y,40,75,w+Math.PI*.75,7,{D,abst:26});if(p)lege('SupplyDock',p,0,7)}
    if(gibt('TechOilDerrick'))for(const q of[.8,-.8]){p=platz(k,s.x,s.y,34,58,w+Math.PI*q,4,{D,abst:22});if(p)lege('TechOilDerrick',p,0,4)}
    p=platz(k,s.x,s.y,28,52,w+Math.PI*.95,3,{D,abst:18});if(p)for(const[a,b]of[[0,0],[2.6,1],[.8,2.8]])lege('SupplyPileSmall',[p[0]+a,p[1]+b],0,2)});
  const T=['TechHospital','TechOilRefinery','TechReinforcementPad','TechArtilleryPlatform'].filter(gibt);T.slice(0,S.length>4?4:2).forEach((n,i)=>{const p=platz(k,mx,my,6+i*7,Math.min(mx,my)*.6,i*Math.PI/2+.6,9,{D,abst:35});if(p)lege(n,p,0,8)});return neu}

export function strecke(k,A,B,o={}){ // günstigster Weg über Gelände und Wasser
  const{B:W,H,nass}=k,N=W*H,C=new Float32Array(N).fill(1e9),V=new Int32Array(N).fill(-1),F=Array.from({length:512},()=>[]);const idx=p=>k.i(klemme(Math.round(p[0]+k.rand),1,W-3),klemme(Math.round(p[1]+k.rand),1,H-3)),a=idx(A),z=idx(B);C[a]=0;F[0].push(a);let n=1;
  for(let c=0;n>0&&c<2e5;c++){const L=F[c&511];while(L.length){const i=L.pop();n--;if(Math.floor(C[i])!==c)continue;if(i===z){const P=[];let j=z;while(j>=0){P.push([j%W-k.rand,(j/W|0)-k.rand]);j=V[j]}return P.reverse()}
      const x=i%W,y=i/W|0;for(let q=0;q<8;q++){const dx=[1,-1,0,0,1,1,-1,-1][q],dy=[0,0,1,-1,1,-1,1,-1][q],a=x+dx,b=y+dy;if(a<k.rand+2||b<k.rand+2||a>=W-k.rand-2||b>=H-k.rand-2)continue;const j=b*W+a,s=k.spanne(j);let f=2+(s>=KLIPPE?70:s>=9?14:s*.6)+(nass[j]?90:0);if(o.straf&&o.straf[j])f+=8;f*=q>3?1.41:1;const d=C[i]+f;if(d<C[j]){C[j]=d;V[j]=i;F[Math.floor(d)&511].push(j);n++}}}}return null}
export function vereinfache(P,e){if(P.length<3)return P;let m=0,q=0;const a=P[0],b=P[P.length-1];for(let i=1;i<P.length-1;i++){const d=abstand(P[i][0],P[i][1],[a,b],true);if(d>m){m=d;q=i}}return m<e?[a,b]:[...vereinfache(P.slice(0,q+1),e).slice(0,-1),...vereinfache(P.slice(q),e)]}
export function oeffne(k,A,B,br=9){const P=strecke(k,A,B);if(!P)return false;let zu=false;for(const p of P){const i=k.i(Math.round(p[0]+k.rand),Math.round(p[1]+k.rand));if(k.spanne(i)>=KLIPPE-2||k.nass[i]){zu=true;break}}if(!zu)return true;
  const G=P.filter((_,i)=>i%7===0||i===P.length-1).map((p,i,a)=>i&&i<a.length-1?[p[0]+k.n(p[0]*.21,p[1]*.21)*3,p[1]+k.n(p[1]*.21+9,p[0]*.21)*3]:p),Q=G.length>2?kurve(G,1.6):P.filter((_,i)=>i%2===0);let pg=0;for(const w of k.wasser)pg=Math.max(pg,w.z/HS);let fur=Q.some(p=>k.nass[k.i(Math.round(p[0]+k.rand),Math.round(p[1]+k.rand))]);k._nasszu=fur?pg+2.5:0;k.trasse(Q,br,5);k._nasszu=0;k.wasserNeu();return true}

export function wald(k,o){const T=THEMEN[k.thema],R=zufall(o.saat+5),n=rauschen(o.saat+9),info=o.info,B=da(info,T.baeume),U=da(info,T.buesche),S=da(info,T.steine),di=o.dichte*(T.wald??1),max=o.max||2600,F=[];const sch=misch(.42,-.12,klemme(di,0,1.3));
  const wegPkt=[];for(const w of k.wege.concat(k.bahnen.flatMap(b=>b.gleis.map(punkte=>({punkte})))))for(let i=0;i+1<w.punkte.length;i++)wegPkt.push([w.punkte[i],w.punkte[i+1]]);
  const nah=(x,y)=>{for(const s of k.starts.concat(k.plaetze))if(Math.hypot(s.x-x,s.y-y)<(s.r||26)+3)return true;for(const[a,b]of wegPkt){if(Math.min(a[0],b[0])-4>x||Math.max(a[0],b[0])+4<x||Math.min(a[1],b[1])-4>y||Math.max(a[1],b[1])+4<y)continue;if(abstand(x,y,[a,b],true)<3.2)return true}for(const q of o.meide||[])if(Math.hypot(q.x-x,q.y-y)<q.r)return true;for(const g of k.objekte)if(Math.abs(g.x-x)<8&&Math.abs(g.y-y)<8&&!g.w&&Math.hypot(g.x-x,g.y-y)<7)return true;return false};
  for(let y=1;y<k.spielH-1;y+=2)for(let x=1;x<k.spielB-1;x+=2){const a=x+R()*1.8,b=y+R()*1.8,i=k.i(Math.floor(a+k.rand),Math.floor(b+k.rand)),d=n.fbm(a*.022,b*.022,3)*1.6;if(k.nass[i]||k.nass[i+1]||k.nass[i+k.B])continue;const s=k.spanne(i);
    if(d>sch&&s<13&&R()<.25+(d-sch)*2.2){if(!nah(a,b)&&B.length){const g=Math.floor((n(a*.05+40,b*.05)+1)*1.7);F.push([d+R()*.2,{n:R()<.12&&U.length?U[R()*U.length|0]:B[(g+(R()<.25?1:0))%B.length],x:a,y:b,a:R()*6.283,w:1}])}}
    else if(s<9&&S.length&&R()<.006+(fels(k,i)?.10:0)){if(!nah(a,b))F.push([2,{n:S[R()*S.length|0],x:a,y:b,a:R()*6.283,w:1}])}}
  F.sort((a,b)=>b[0]-a[0]);for(const f of F.slice(0,max))k.objekte.push(f[1])}
const fels=(k,i)=>{for(const j of[-3,3,-3*k.B,3*k.B])if(i+j>0&&i+j<k.hoehe.length-k.B-1&&k.spanne(i+j)>=KLIPPE)return true;return false};

export function zufallskarte(o){for(let v=0;v<8;v++){const k=baue({...o,saat:o.saat+v*7919});if(k.pruefung.ok||v===7){k.versuch=v;return k}}}
function baue(o){const N=o.spieler,C=feldzahl(N,o.groesse),k=new Karte(C,C,o.thema,{saat:o.saat}),R=zufall(o.saat),n=k.n,n2=rauschen(o.saat+31),m=C/2,fair=o.fair,rel=o.relief;
  const w0=N===2?Math.PI/4+(R()<.5?Math.PI/2:0)+(R()-.5)*.3:N===4?Math.PI/4:R()*Math.PI*2/N,ring=C*(N===2?.40:N<=4?.37*(N===4?1.12:1):N<=6?.375:.395);
  const P=Array.from({length:N},(_,i)=>{const w=w0+i*2*Math.PI/N+(fair?0:(R()-.5)*.5/N*2),r=ring*(fair?1:.93+R()*.12);return{x:klemme(m+Math.cos(w)*r,31,C-31),y:klemme(m+Math.sin(w)*r,31,C-31),r:25,w}});
  const K=fair?N:1,f1=3.2/C*(1+N*.09),f2=4.4/C*(1+N*.1),dreh=Array.from({length:K},(_,i)=>[Math.cos(i*2*Math.PI/K),Math.sin(i*2*Math.PI/K)]),feld=(g,x,y,f,ok)=>{let s=0;for(const[c,d]of dreh)s+=g.fbm(((x-m)*c-(y-m)*d)*f+31,((x-m)*d+(y-m)*c)*f+57,ok);return s/Math.sqrt(K)};
  const nied=o.wasser!=='keins'?72:62,amp=[4,16,30,40][rel],bh=[0,34,52,66][rel],bs=[9,.34,.20,.11][rel];
  for(let y=0;y<k.H;y++)for(let x=0;x<k.B;x++){const a=x-k.rand,b=y-k.rand;let h=nied+feld(n,a,b,f1,4)*amp;let d=1e9;for(const p of P)d=Math.min(d,Math.hypot(p.x-a,p.y-b));const aus=glatt(28,42,d),mitte=glatt(8,24,Math.hypot(a-m,b-m));
    if(rel){let q=feld(n2,a,b,f2,3)+n(a*.11,b*.11)*.05;const rd=Math.min(a,b,C-a,C-b);if(o.randberge)q+=glatt(16,-6,rd)*.9;q*=aus*(rel>1?.55+.45*mitte:mitte);const g=klemme((q-bs)/(2.6*f2*1.5),0,1);h+=g*bh+g*n(a*.07,b*.07)*8;if(rel>1){const g2=klemme((q-bs-.24)/(2.6*f2*1.5),0,1);h+=g2*bh*.8}}
    k.hoehe[y*k.B+x]=klemme(h,20,235)}
  for(const p of P)polster(k,p.x,p.y,26);
  // Wasser
  const meide=[];if(o.wasser==='fluss'||o.wasser==='beides'){const lu=i=>{const w=w0+(i+.5)*2*Math.PI/N;return[m+Math.cos(w)*C*.82,m+Math.sin(w)*C*.82]},A=lu(0),B=lu(Math.floor(N/2)),j=()=>(fair?0:(R()-.5)*C*.09),br=Math.max(10,C*.036);const s=(p,t)=>[misch(m,p[0],t)+j(),misch(m,p[1],t)+j()],q=C*.05*(R()<.5?1:-1),nx=-(A[1]-B[1])/C/1.6,ny=(A[0]-B[0])/C/1.6;
    k.fluss([A,[s(A,.5)[0]+nx*q,s(A,.5)[1]+ny*q],[m+j(),m+j()],[s(B,.5)[0]-nx*q,s(B,.5)[1]-ny*q],B],br,{furten:N<=3?3:N<=5?4:5,furtbreite:11})}
  if(o.wasser==='seen'||o.wasser==='beides'){const Z=[];const ziel=Math.max(1,Math.round(N/2)+(rel<2?1:0));if(fair){const w=w0+Math.PI/N,r=C*(.2+R()*.12);for(let i=0;i<N;i++)Z.push([m+Math.cos(w+i*2*Math.PI/N)*r*(N>5?1.35:1),m+Math.sin(w+i*2*Math.PI/N)*r*(N>5?1.35:1)])}else for(let v=0;v<200&&Z.length<ziel;v++){const x=30+R()*(C-60),y=30+R()*(C-60);if(P.every(p=>Math.hypot(p.x-x,p.y-y)>48)&&Z.every(p=>Math.hypot(p[0]-x,p[1]-y)>50))Z.push([x,y])}
    const gr=9+C*.018;Z.forEach(([x,y],i)=>{if(P.every(p=>Math.hypot(p.x-x,p.y-y)>26+gr+5)){k.see(klecks(x,y,gr*(fair?1:.8+R()*.6),o.saat+(fair?0:i)*13),15)}})}
  k.wasserNeu();
  for(const p of P){let mx=0;for(const w of k.wasser)mx=Math.max(mx,w.z/HS);polster(k,p.x,p.y,24)}
  if(o.hochbasen)P.forEach((p,i)=>{const poly=klecks(p.x,p.y,31,o.saat+(fair?0:i*17)).map(q=>[klemme(q[0],-8,C+8),klemme(q[1],-8,C+8)]);k.flaeche(k.hoehe.slice(),poly,{hoehe:42,rand:'steil',eben:true,wege:0,natur:0});const zu=Math.atan2(m-p.y,m-p.x),W=o.zugaenge||2;for(let j=0;j<W;j++){const w=zu+(W===1?0:W===2?(j-.5)*1.7:(j-1)*1.35),A=[p.x+Math.cos(w)*23,p.y+Math.sin(w)*23],B=[p.x+Math.cos(w)*43,p.y+Math.sin(w)*43];if(k.innen(B[0],B[1],3))k.rampe(A,B,11)}});
  k.wasserNeu();for(let i=0;i<N;i++){oeffne(k,[P[i].x,P[i].y],[m,m]);if(N>2||i===0)oeffne(k,[P[i].x,P[i].y],[P[(i+1)%N].x,P[(i+1)%N].y])}
  k.wasserNeu();const T=THEMEN[o.thema];
  // Dörfer
  const Dö=[];for(let d=0,v=0;d<o.doerfer&&v<400;v++){const r=o.doerfer===1?18:13+R()*6,x=d===0&&v<40?m+(R()-.5)*C*.16:30+R()*(C-60),y=d===0&&v<40?m+(R()-.5)*C*.16:30+R()*(C-60);if(!P.every(p=>Math.hypot(p.x-x,p.y-y)>30+r)||!Dö.every(p=>Math.hypot(p.x-x,p.y-y)>r+p.r+12)||!eben(k,x,y,r+1,v<200?8:12))continue;siedlung(k,x,y,r,{saat:o.saat+d*3,winkel:Math.round(R()*8)*Math.PI/8,haus:T.haus,info:o.info,strasse:T.strasse,breite:o.breite});Dö.push({x,y,r:r+3});d++}
  k.wasserNeu();
  // Wege zwischen Basen und Mitte
  // Jeder neue Weg endet an der ersten vorhandenen Straße, so entstehen Einmündungen statt Überlagerungen
  if(o.strassen){const Z=Dö.length?Dö:[{x:m,y:m,r:0}],nass=p=>k.nass[k.i(Math.round(p[0]+k.rand),Math.round(p[1]+k.rand))];for(const w of k.wege.slice())verknuepfe(k,k.wege.find(x=>x===w));
    P.map(p=>({p,z:Z.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b)})).sort((a,b)=>Math.hypot(a.z.x-a.p.x,a.z.y-a.p.y)-Math.hypot(b.z.x-b.p.x,b.z.y-b.p.y)).forEach(({p,z})=>{let ziel=[z.x,z.y];if(Dö.length){let bw=1e9;for(const w of k.wege)if(!w.weg&&Math.hypot(w.punkte[0][0]-z.x,w.punkte[0][1]-z.y)<z.r+4)for(const q of[w.punkte[0],w.punkte[w.punkte.length-1]]){const d=Math.hypot(q[0]-p.x,q[1]-p.y);if(d<bw){bw=d;ziel=q}}}
      const q=strecke(k,[p.x+Math.cos(p.w+Math.PI)*22,p.y+Math.sin(p.w+Math.PI)*22],ziel);if(!q)return;if(Dö.length)q.push(ziel);const vorher=k.wege,w=anschluss(k,T.weg,q,{vereinfache:s=>vereinfache(s,2.2),weich:true,extra:{weg:1}});if(w&&w.punkte.some(nass))k.wege=vorher})}
  k.plaetze=P.map(({x,y,r})=>({x,y,r}));
  // Reihenfolge der Plätze so, dass sich 1 und 2 gegenüberliegen
  if(o.punkte){const L=k.plaetze.slice(),F=[];let a=L.shift();F.push(a);while(L.length){L.sort((p,q)=>Math.min(...F.map(f=>Math.hypot(f.x-q.x,f.y-q.y)))-Math.min(...F.map(f=>Math.hypot(f.x-p.x,f.y-p.y))));F.push(L.shift())}k.starts=F.map(({x,y})=>({x,y}));k.plaetze=[];versorge(k,{info:o.info,menge:o.menge})}
  k.wasserNeu();if(o.wald>0)wald(k,{dichte:o.wald,saat:o.saat,info:o.info,meide:Dö});k.neu();k.pruefung=pruefe(k);return k}

/** Prüfung vor dem Speichern: Startpunkte, Platz, Erreichbarkeit, Vorräte */
export function pruefe(k){const M=[],S=k.starts,A=S.length?S:k.plaetze;const f=(art,t,x,y)=>M.push({art,t,x,y});let ok=true;
  if(S.length<2)f(S.length||!k.plaetze.length?'fehler':'fehler',S.length?'Es gibt erst einen Startpunkt. Das Spiel braucht mindestens zwei.':'Es sind noch keine Startpunkte gesetzt.');
  if(A.length){const Sp=k.sperre(),D=k.flut(A[0].x,A[0].y,Sp);A.forEach((s,i)=>{const nm=S.length?`Startpunkt ${i+1}`:`Bauplatz ${i+1}`;if(!k.innen(s.x,s.y,5)){f('fehler',nm+' liegt zu nah am Kartenrand.',s.x,s.y);ok=false;return}
      const j=k.i(Math.floor(s.x+k.rand),Math.floor(s.y+k.rand));if(Sp[j]){f('fehler',nm+' liegt auf unbefahrbarem Gelände.',s.x,s.y);ok=false;return}if(D[j]<0){f('fehler',nm+' ist von den anderen aus nicht erreichbar. Setze eine Rampe, Furt oder Brücke.',s.x,s.y);ok=false}
      let g=0,b=0;for(let y=-20;y<=20;y+=2)for(let x=-20;x<=20;x+=2)if(x*x+y*y<=400){g++;const a=Math.floor(s.x+x+k.rand),c=Math.floor(s.y+y+k.rand);if(a>=0&&c>=0&&a<k.B-1&&c<k.H-1&&k.innen(s.x+x,s.y+y)&&!Sp[c*k.B+a]&&k.spanne(c*k.B+a)<7)b++}if(b/g<.72){f('warnung',`${nm} hat wenig ebene Baufläche (${Math.round(b/g*100)} %).`,s.x,s.y);if(!S.length||b/g<.6)ok=false}
      if(S.length){let v=1e9;for(const q of k.objekte)if(q.n==='SupplyDock'||q.n==='SupplyWarehouse'){const e=D[k.i(Math.floor(q.x+k.rand),Math.floor(q.y+k.rand))];v=Math.min(v,Math.hypot(q.x-s.x,q.y-s.y))}if(v>45)f('warnung',nm+' hat kein Vorratslager in der Nähe.',s.x,s.y);
        S.forEach((q,l)=>{if(l>i&&Math.hypot(q.x-s.x,q.y-s.y)<40)f('warnung',`Startpunkt ${i+1} und ${l+1} liegen sehr nah beieinander.`,s.x,s.y)})}})}
  k.starts.length>8&&f('fehler','Mehr als acht Startpunkte sind nicht möglich.');if(k.objekte.length>4500)f('warnung',`Die Karte hat ${k.objekte.length} Objekte. Ab etwa 4.500 kann es ruckeln.`);
  return{ok:ok&&!M.some(m=>m.art==='fehler'&&S.length),M}}
