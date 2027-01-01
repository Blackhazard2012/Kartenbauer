// Kartenformat von Generals / Zero Hour (CkMp): lesen und schreiben
const td=new TextDecoder('latin1'),dez=(u,a,b)=>td.decode(u.subarray(a,b));
export const RAND=20;
export function entpacke(u){ // RefPack ("EAR\0")
  let p=0;if(u[0]===0x45&&u[1]===0x41&&u[2]===0x52&&u[3]===0)p=8;else if(!(u[1]===0xfb&&(u[0]&0x3e)===0x10))return u;
  const f=u[p];p+=2;if(f&1)p+=3;const n=u[p]<<16|u[p+1]<<8|u[p+2];p+=3;const o=new Uint8Array(n);let q=0;
  for(;;){const c=u[p];let l,r=0,m=0;
    if(!(c&0x80)){const d=u[p+1];l=c&3;p+=2;r=((c&0x60)<<3)+d+1;m=((c&0x1c)>>2)+3}
    else if(!(c&0x40)){const d=u[p+1],e=u[p+2];l=d>>6;p+=3;r=((d&0x3f)<<8)+e+1;m=(c&0x3f)+4}
    else if(!(c&0x20)){const d=u[p+1],e=u[p+2],g=u[p+3];l=c&3;p+=4;r=((c&0x10)<<12)+(d<<8)+e+1;m=((c&0x0c)<<6)+g+5}
    else{l=((c&0x1f)<<2)+4;p++;if(l>112){l=c&3;o.set(u.subarray(p,p+l),q);break}}
    for(let i=0;i<l;i++)o[q++]=u[p++];for(let i=0,s=q-r;i<m;i++)o[q++]=o[s++];if(q>=n&&!m&&!l)break}
  return o}
export async function auspacken(u){if(u[0]===0x5a&&u[1]===0x4c&&u[3]===0){const s=new Blob([u.subarray(8)]).stream().pipeThrough(new DecompressionStream('deflate'));return new Uint8Array(await new Response(s).arrayBuffer())}return entpacke(u)}

class Leser{constructor(u){this.u=u;this.v=new DataView(u.buffer,u.byteOffset,u.byteLength);if(dez(u,0,4)!=='CkMp')throw new Error('Das ist keine lesbare Karte.');
    let n=this.v.getInt32(4,true),p=8;this.N={};for(let i=0;i<n;i++){const l=u[p],s=dez(u,p+1,p+1+l);this.N[this.v.getUint32(p+1+l,true)]=s;p+=5+l}this.p=p}
  i(){const v=this.v.getInt32(this.p,true);this.p+=4;return v} f(){const v=this.v.getFloat32(this.p,true);this.p+=4;return v} b(){return this.u[this.p++]}
  s(){const l=this.v.getUint16(this.p,true);this.p+=2+l;return dez(this.u,this.p-l,this.p)}
  w(){const l=this.v.getUint16(this.p,true);this.p+=2+2*l;let s='';for(let i=0;i<l;i++)s+=String.fromCharCode(this.v.getUint16(this.p-2*l+2*i,true));return s}
  dict(){const n=this.v.getUint16(this.p,true);this.p+=2;const o=[];for(let i=0;i<n;i++){const k=this.i(),t=k&255;o.push([this.N[k>>>8],t,t===0?this.b():t===1?this.i():t===2?this.f():t===3?this.s():this.w()])}return o}
  block(){const k=this.v.getUint32(this.p,true),v=this.v.getUint16(this.p+4,true),z=this.v.getInt32(this.p+6,true);this.p+=10;return{n:this.N[k],v,e:this.p+z}}}
class Schreiber{constructor(){this.u=new Uint8Array(1<<20);this.v=new DataView(this.u.buffer);this.p=0;this.N=new Map();this.o=[]}
  platz(n){if(this.p+n>this.u.length){const x=new Uint8Array(Math.max(this.u.length*2,this.p+n+1024));x.set(this.u);this.u=x;this.v=new DataView(x.buffer)}}
  id(s){let k=this.N.get(s);if(!k){k=this.N.size+1;this.N.set(s,k)}return k}
  i(v){this.platz(4);this.v.setInt32(this.p,v,true);this.p+=4} f(v){this.platz(4);this.v.setFloat32(this.p,v,true);this.p+=4} b(v){this.platz(1);this.u[this.p++]=v} h(v){this.platz(2);this.v.setUint16(this.p,v,true);this.p+=2}
  roh(a){this.platz(a.length);this.u.set(a,this.p);this.p+=a.length} s16(a){this.roh(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))}
  s(t){this.h(t.length);for(let i=0;i<t.length;i++)this.b(t.charCodeAt(i)&255)} w(t){this.h(t.length);for(let i=0;i<t.length;i++)this.h(t.charCodeAt(i))}
  auf(n,v){this.i(this.id(n));this.h(v);this.o.push(this.p);this.i(0)} zu(){const a=this.o.pop();this.v.setInt32(a,this.p-a-4,true)}
  dict(D){this.h(D.length);for(const[k,t,v]of D){this.i(this.id(k)<<8|t);t===0?this.b(v?1:0):t===1?this.i(v):t===2?this.f(v):t===3?this.s(v):this.w(v)}}
  fertig(){const K=[...this.N.keys()];let l=8;for(const k of K)l+=5+k.length;const o=new Uint8Array(l+this.p),v=new DataView(o.buffer);o.set([67,107,77,112]);v.setInt32(4,K.length,true);let p=8;K.forEach((k,i)=>{o[p++]=k.length;for(let j=0;j<k.length;j++)o[p++]=k.charCodeAt(j);v.setUint32(p,i+1,true);p+=4});o.set(this.u.subarray(0,this.p),p);return o}}
const dget=(D,k,d)=>{const e=D.find(x=>x[0]===k);return e?e[2]:d};

export function liesKarte(u){
  const r=new Leser(u),k={objekte:[],starts:[],wege:[],bruecken:[],wasser:[],gebiete:[],licht:null,welt:[],seiten:null,wegpunkte:[],verb:[]},roh=[];
  while(r.p<u.length-9){const{n,v,e}=r.block();
    if(n==='HeightMapData'){k.B=r.i();k.H=r.i();k.rand=v>=3?r.i():0;if(v>=4){const m=r.i();k.grenzen=[];for(let i=0;i<m;i++)k.grenzen.push([r.i(),r.i()])}const l=r.i();if(v<2)throw new Error('Sehr altes Kartenformat, das kann der Editor nicht lesen.');k.hoehe=Float32Array.from(u.subarray(r.p,r.p+l))}
    else if(n==='BlendTileData'){const l=r.i(),t=new Int16Array(u.slice(r.p,r.p+2*l).buffer);r.p+=2*l*(v>=6?4:v>=5?3:2);if(v>=7)r.p+=(v>7?k.B+7>>3:k.B+1>>3)*k.H;r.i();r.i();if(v>=5)r.i();const m=r.i(),K=[];for(let i=0;i<m;i++){const a=r.i(),c=r.i(),w=r.i();r.i();K.push({erste:a,zahl:c,breite:w,name:r.s()})}
      k.klassen=K.map(x=>x.name);k.tex=new Uint8Array(l);let q=0;for(let i=0;i<l;i++){const a=t[i]>>2;let c=K[q];if(!c||a<c.erste||a>=c.erste+c.zahl){q=K.findIndex(x=>a>=x.erste&&a<x.erste+x.zahl);if(q<0)q=0}k.tex[i]=q}}
    else if(n==='WorldInfo')k.welt=r.dict();
    else if(n==='SidesList')k.seiten={v,roh:u.slice(r.p,e),N:r.N};
    else if(n==='GlobalLighting'){k.licht={v,zeit:new DataView(u.buffer,u.byteOffset+r.p).getInt32(0,true),roh:u.slice(r.p,e)}}
    else if(n==='ObjectsList')while(r.p<e){const b=r.block(),x=r.f(),y=r.f(),z=b.v<3&&0||r.f(),a=r.f(),fl=r.i(),nm=r.s(),d=b.v>=2?r.dict():[];roh.push({n:nm,x,y,z,a,fl,d});r.p=b.e}
    else if(n==='PolygonTriggers'){const m=r.i();for(let i=0;i<m;i++){const nm=r.s(),eb=v>=4?r.s():'',id=r.i(),w=v>=2?r.b():0,f=v>=3?r.b():0,st=v>=3?r.i():0,c=r.i(),p=[];for(let j=0;j<c;j++)p.push([r.i(),r.i(),r.i()]);
        if(w)k.wasser.push({art:f?'fluss':'see',punkte:p.map(q=>[q[0]/10,q[1]/10]),z:p.length?p[0][2]:0,start:st,name:nm});else k.gebiete.push({nm,eb,p})}}
    else if(n==='WaypointsList'){const m=r.i();for(let i=0;i<m;i++)k.verb.push([r.i(),r.i()])}
    r.p=e}
  // Objekte aufteilen
  const offen={};let letzte=null;
  for(const o of roh){
    if(o.fl&2||o.fl&16){offen[o.fl&2?'s':'b']=o;continue}
    if(o.fl&4){const a=offen.s;offen.s=null;if(!a)continue;const A=[a.x/10,a.y/10],E=[o.x/10,o.y/10],ec=a.fl&8?'eckig':a.fl&64?'eng':'rund';
      const w=letzte;if(w&&w.typ===o.n){const q=w.punkte[w.punkte.length-1];if(Math.hypot(q[0]-A[0],q[1]-A[1])<.05&&!(w.naht[1])){w.punkte.push(E);w.naht=[w.naht[0],!!(o.fl&128)];continue}}
      letzte={typ:o.n,punkte:[A,E],ecke:ec,naht:[!!(a.fl&128),!!(o.fl&128)]};k.wege.push(letzte);continue}
    if(o.fl&32){const a=offen.b;offen.b=null;if(a)k.bruecken.push({typ:o.n,a:[a.x/10,a.y/10],b:[o.x/10,o.y/10]});continue}
    if(o.n==='*Waypoints/Waypoint'){const w=dget(o.d,'waypointName','');const m=/^Player_(\d+)_Start$/.exec(w);if(m)k.starts[+m[1]-1]={x:o.x/10,y:o.y/10};else if(w!=='InitialCameraPosition')k.wegpunkte.push(o);continue}
    k.objekte.push({n:o.n,x:o.x/10,y:o.y/10,z:o.z,a:o.a,d:o.d})}
  k.starts=[...k.starts].filter(Boolean);return k}

const SEITEN=[['PlyrCivilian','FactionCivilian'],...['America','China','GLA','AmericaAirForceGeneral','AmericaLaserGeneral','AmericaSuperWeaponGeneral','ChinaTankGeneral','ChinaNukeGeneral','ChinaInfantryGeneral','GLADemolitionGeneral','GLAToxinGeneral','GLAStealthGeneral'].map(s=>['Skirmish'+s,'Faction'+s])];
export const LICHT={
  mittag:{t:2,am:[.36,.36,.38],di:[.86,.83,.76],so:[-.58,.42,-.70],name:'Tag'},
  morgen:{t:1,am:[.40,.36,.34],di:[.86,.72,.60],so:[-.90,.20,-.38],name:'Morgen'},
  abend:{t:3,am:[.31,.25,.23],di:[.90,.60,.38],so:[.86,-.30,-.42],name:'Abend'},
  nacht:{t:4,am:[.13,.17,.34],di:[.28,.33,.48],so:[-.43,.43,-.80],name:'Nacht'}};
const FORMEN={1:[0,0,0,1,1,0,1],2:[0,0,1,0,1,0,0],4:[0,0,1,0,0,0,1],8:[0,0,0,1,0,0,0],6:[1,0,0,0,0,0,-1],9:[1,0,0,0,1,0,-1],12:[0,1,0,0,0,0,-1],3:[0,1,0,0,1,0,-1],7:[0,0,1,0,1,1,0],11:[0,0,0,1,1,1,1],13:[0,0,0,1,0,1,0],14:[0,0,1,0,0,1,1]};
export{FORMEN};

/** k: {B,H,rand,hoehe,klassen:[{name,breite}],tex(eff),u1,m1,u2,m2 (Übergänge)}, ... */
export function schreibeKarte(k){
  const w=new Schreiber(),{B,H,rand}=k,L=B*H,h=new Uint8Array(L);for(let i=0;i<L;i++)h[i]=Math.max(0,Math.min(255,Math.round(k.hoehe[i])));
  w.auf('HeightMapData',4);w.i(B);w.i(H);w.i(rand);w.i(1);w.i(k.spielB);w.i(k.spielH);w.i(L);w.roh(h);w.zu();
  const K=k.klassen;let erste=0;const E=K.map(c=>{const e=erste;erste+=c.breite*c.breite;return e});
  const kachel=(x,y,c)=>{const b=K[c].breite;return(E[c]+((x>>1)%b)+b*((y>>1)%b)<<2)+2*(y&1)+(x&1)};
  const t=new Int16Array(L),b1=new Int16Array(L),b2=new Int16Array(L),nachschlag=new Map(),bl=[];
  const eintrag=(ka,m,fl)=>{const s=ka*64+m*2+(fl?1:0);let e=nachschlag.get(s);if(e===undefined){const f=FORMEN[m];bl.push([ka,f[0],f[1],f[2],f[3],f[4]|(fl?2:0),f[5]]);e=bl.length;nachschlag.set(s,e)}return e};
  for(let y=0;y<H;y++)for(let x=0;x<B;x++){const i=y*B+x;t[i]=kachel(x,y,k.tex[i]);const m1=k.m1[i],m2=k.m2[i];if(!m1)continue;
    let fl=0;for(const m of[m1,m2])if(m&&FORMEN[m][6]>0)fl=1;const beide=m2>0;
    if(bl.length<16000||nachschlag.has(kachel(x,y,k.u1[i])*64+m1*2+(FORMEN[m1][6]<0&&beide&&fl?1:0)))b1[i]=eintrag(kachel(x,y,k.u1[i]),m1,FORMEN[m1][6]<0&&beide&&fl);
    if(beide&&bl.length<16000)b2[i]=eintrag(kachel(x,y,k.u2[i]),m2,FORMEN[m2][6]<0&&fl)}
  const cl=klippen(k,h,E);
  w.auf('BlendTileData',6);w.i(L);w.s16(t);w.s16(b1);w.s16(b2);w.s16(cl.index);w.i(erste);w.i(bl.length+1);w.i(cl.info.length+1);w.i(K.length);
  K.forEach((c,i)=>{w.i(E[i]);w.i(c.breite*c.breite);w.i(c.breite);w.i(0);w.s(c.name)});w.i(0);w.i(0);
  for(const b of bl){w.i(b[0]);for(let j=1;j<7;j++)w.b(b[j]);w.i(-1);w.i(0x7ADA0000)}
  for(const c of cl.info){w.i(c.t);for(let j=0;j<4;j++){w.f(c.u[j]);w.f(c.v[j])}w.b(c.f);w.b(0)}w.zu();
  const welt=(k.welt||[]).filter(d=>!['weather','compression',...(k.titel?['mapName']:[])].includes(d[0]));w.auf('WorldInfo',1);w.dict([...welt,...(k.titel?[['mapName',3,k.titel]]:[]),['weather',1,k.schnee?1:0],['compression',1,0]]);w.zu();
  w.auf('SidesList',3);w.i(SEITEN.length+1);const seite=(n,a,f)=>{w.dict([['playerName',3,n],['playerIsHuman',0,0],['playerDisplayName',4,a],['playerFaction',3,f],['playerAllies',3,''],['playerEnemies',3,'']]);w.i(0)};
  seite('','Neutral','');for(const[n,f]of SEITEN)seite(n,n,f);w.i(SEITEN.length+1);w.dict([['teamName',3,'team'],['teamOwner',3,''],['teamIsSingleton',0,1]]);for(const[n]of SEITEN)w.dict([['teamName',3,'team'+n],['teamOwner',3,n],['teamIsSingleton',0,1]]);
  w.auf('PlayerScriptsList',1);for(let i=0;i<=SEITEN.length;i++){w.auf('ScriptList',1);w.zu()}w.zu();w.zu();
  w.auf('ObjectsList',3);let nr=1,wp=1;const obj=(n,x,y,z,a,fl,d)=>{w.auf('Object',3);w.f(x*10);w.f(y*10);w.f(z||0);w.f(a||0);w.i(fl);w.s(n);w.dict(d);w.zu()};
  const punkt=(n,x,y,eb,lab)=>{obj('*Waypoints/Waypoint',x,y,0,0,0,[['objectInitialHealth',1,100],['objectEnabled',0,1],['objectIndestructible',0,0],['objectUnsellable',0,0],['objectPowered',0,1],['objectRecruitableAI',0,1],['originalOwner',3,'team'],['uniqueID',3,n],['objectLayer',3,eb],['waypointID',1,wp],['objectSelectable',0,0],['waypointName',3,n],...(lab?[['waypointPathLabel1',3,lab],['waypointPathLabel2',3,''],['waypointPathLabel3',3,'']]:[])]);return wp++};
  k.starts.forEach((s,i)=>punkt(`Player_${i+1}_Start`,s.x,s.y,'Start Points'));const s0=k.starts[0]||{x:k.spielB/2,y:k.spielH/2};punkt('InitialCameraPosition',s0.x,s0.y,'Start Points');
  const verb=[];for(const g of k.kiWege||[]){let v=0;g.punkte.forEach((p,j)=>{const id=punkt(`${g.label}_von${g.von+1}_${j}`,p[0],p[1],'KI-Wege',g.label);if(v)verb.push([v,id]);v=id})}
  // Bahnstrecken: verkettete Wegpunkte, die Lok steht genau auf dem ersten; Gleis als Straße
  const gleise=[];(k.bahnen||[]).forEach((b,n)=>{if(b.lauf.length<4)return;const ids=b.lauf.map((p,j)=>punkt(`Railroad${n+1}_${j}${p[2]==='bruecke'?'Tunnel':p[2]==='halt'?'Station':''}`,p[0],p[1],'Bahn',''));for(let j=0;j<ids.length;j++)verb.push([ids[j],ids[(j+1)%ids.length]]);for(const g of b.gleis)gleise.push({typ:b.typ||'TrainTrack',punkte:g,ecke:'rund'});
    if(b.zug){const a=b.lauf[0],c=b.lauf[1];obj(b.zug,a[0],a[1],0,Math.atan2(c[1]-a[1],c[0]-a[0]),0,[['objectInitialHealth',1,100],['objectEnabled',0,1],['objectIndestructible',0,1],['objectUnsellable',0,1],['objectPowered',0,1],['objectRecruitableAI',0,0],['originalOwner',3,'team'],['uniqueID',3,`${b.zug} ${nr++}`],['objectLayer',3,'Bahn'],['objectSelectable',0,0]])}});
  for(const s of [...k.wege,...gleise]){const ec=s.ecke==='eckig'?8:s.ecke==='eng'?64:0;for(let i=0;i+1<s.punkte.length;i++){const a=s.punkte[i],b=s.punkte[i+1];obj(s.typ,a[0],a[1],0,0,2|ec|(i===0&&s.naht?.[0]?128:0),[['originalOwner',3,'team'],['uniqueID',3,`${s.typ} ${nr++}`],['objectLayer',3,'']]);obj(s.typ,b[0],b[1],0,0,4|ec|(i+2===s.punkte.length&&s.naht?.[1]?128:0),[['originalOwner',3,'team'],['uniqueID',3,`${s.typ} ${nr++}`],['objectLayer',3,'']])}}
  for(const s of k.bruecken){obj(s.typ,s.a[0],s.a[1],0,0,16,[['originalOwner',3,'team'],['uniqueID',3,`${s.typ} ${nr++}`],['objectLayer',3,'']]);obj(s.typ,s.b[0],s.b[1],0,0,32,[['originalOwner',3,'team'],['uniqueID',3,`${s.typ} ${nr++}`],['objectLayer',3,'']])}
  for(const o of k.objekte){const d=o.d&&o.d.length?o.d.map(e=>e[0]==='originalOwner'&&!/^team(PlyrCivilian)?$/.test(e[2])?['originalOwner',3,'team']:e):[['objectInitialHealth',1,100],['objectEnabled',0,1],['objectIndestructible',0,0],['objectUnsellable',0,0],['objectPowered',0,1],['objectRecruitableAI',0,1],['originalOwner',3,'team'],['uniqueID',3,`${o.n} ${nr++}`],['objectLayer',3,''],['objectSelectable',0,1]];obj(o.n,o.x,o.y,o.z||0,o.a,0,d)}w.zu();
  const G=[];k.wasser.forEach((q,i)=>{if(q.punkte.length>2)G.push([(q.art==='fluss'?'Fluss':'See')+(i+1),1,q.art==='fluss'?1:0,q.art==='fluss'?q.start:0,q.punkte,Math.round(q.z)])});
  k.starts.forEach((s,i)=>{let n=1e9;k.starts.forEach((o,j)=>{if(i!==j)n=Math.min(n,Math.hypot(o.x-s.x,o.y-s.y))});const a=Math.min(55,n*.45),b=Math.min(30,a*.6);for(const[nm,r]of[['InnerPerimeter',b],['OuterPerimeter',a]])G.push([nm+(i+1),0,0,0,Array.from({length:16},(_,j)=>[s.x+r*Math.cos(j*Math.PI/8),s.y+r*Math.sin(j*Math.PI/8)]),0])});
  w.auf('PolygonTriggers',4);w.i(G.length);G.forEach(([n,wa,fl,st,p,z],i)=>{w.s(n);w.s('');w.i(i+1);w.b(wa);w.b(fl);w.i(st);w.i(p.length);for(const q of p){w.i(Math.round(q[0]*10));w.i(Math.round(q[1]*10));w.i(z)}});w.zu();
  w.auf('GlobalLighting',3);const li=LICHT[k.zeit]||LICHT.mittag;w.i(li.t);for(const t of['morgen','mittag','abend','nacht']){const q=LICHT[t];for(let r=0;r<2;r++)for(const a of[q.am,q.di,q.so])a.forEach(v=>w.f(v));for(let j=0;j<4;j++){for(let c=0;c<8;c++)w.f(0);w.f(-1)}}w.zu();
  w.auf('WaypointsList',1);w.i(verb.length);for(const[a,b]of verb){w.i(a);w.i(b)}w.zu();
  return w.fertig()}

// Felswände bekommen eigene Texturkoordinaten nach der Höhe, sonst zieht das Spiel die Textur in die Länge
function klippen(k,h,E){const{B,H}=k,index=new Int16Array(B*H),Z=[];
  for(let y=0;y+1<H;y++)for(let x=0;x+1<B;x++){const i=y*B+x,c=k.tex[i];if(!k.klassen[c].fels)continue;const q=[h[i],h[i+1],h[i+B+1],h[i+B]],dx=[Math.abs(q[0]-q[1]),Math.abs(q[3]-q[2])],dy=[Math.abs(q[0]-q[3]),Math.abs(q[1]-q[2])],lx=Math.max(...dx)>=Math.max(...dy);
    if(Math.min(...(lx?dx:dy))<=12)continue;const lo=Math.min(...q),hi=Math.max(...q),br=k.klassen[c].breite,S=br*32,neu=Math.floor(lo/S)*S;if(hi-neu>S)continue;Z.push([hi-lo,i,x,y,c,q,lx,neu,br])}
  if(Z.length>32000){Z.sort((a,b)=>b[0]-a[0]);Z.length=32000}const info=[];
  for(const[,i,x,y,c,q,lx,neu,br]of Z){const l=lx?y:x,hinten=l-l%(2*br),ec=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];info.push({t:E[c]<<2,u:ec.map(e=>((lx?e[1]:e[0])-hinten)*32/2048),v:q.map(z=>-(z-neu)*2/2048),f:Math.abs(q[2]-q[0])>=Math.abs(q[3]-q[1])?1:0});index[i]=info.length}
  return{index,info}}

export function tga(b,h,rgb){const o=new Uint8Array(18+b*h*3);o[2]=2;o[12]=b&255;o[13]=b>>8;o[14]=h&255;o[15]=h>>8;o[16]=24;let p=18;for(let i=0;i<b*h;i++){o[p++]=rgb[i*3+2];o[p++]=rgb[i*3+1];o[p++]=rgb[i*3]}return o}
export function zip(D){const T=new Int32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xedb88320:n>>>1;return n}),crc=(u)=>{let c=-1;for(const b of u)c=T[(c^b)&255]^c>>>8;return(c^-1)>>>0},te=new TextEncoder(),X=[],Y=[];let o=0,z=0;
  for(const[n,d]of D){const N=te.encode(n),c=crc(d),k=(sig,extra)=>{const v=new DataView(new ArrayBuffer(sig===0x04034b50?30:46));let p=0;v.setUint32(0,sig,true);p=4;if(extra!==undefined){v.setUint16(p,20,true);p+=2}v.setUint16(p,20,true);v.setUint16(p+2,0x800,true);v.setUint16(p+4,0,true);v.setUint16(p+6,0,true);v.setUint16(p+8,0x5c21,true);v.setUint32(p+10,c,true);v.setUint32(p+14,d.length,true);v.setUint32(p+18,d.length,true);v.setUint16(p+22,N.length,true);if(extra!==undefined)v.setUint32(42,extra,true);return new Uint8Array(v.buffer)};
    X.push(k(0x04034b50),N,d);Y.push(k(0x02014b50,o),N);o+=30+N.length+d.length;z++}
  const yl=Y.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,z,true);e.setUint16(10,z,true);e.setUint32(12,yl,true);e.setUint32(16,o,true);const A=[...X,...Y,new Uint8Array(e.buffer)],r=new Uint8Array(o+yl+22);let p=0;for(const a of A){r.set(a,p);p+=a.length}return r}
