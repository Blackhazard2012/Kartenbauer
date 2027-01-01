// Spieldateien: Archive, INI-Definitionen, Texturen, Modelle
import * as T from 'three';
const L1=new TextDecoder('latin1');
export class Archiv{constructor(){this.spiel=new Map();this.mod=new Map()}
  async lade(bigs,ziel){const m=this[ziel];m.clear();for(const b of bigs)for(const[n,a,l]of await kern.big(b))m.set(n.toLowerCase().replace(/\//g,'\\'),[b,a,l])}
  hat(n){n=n.toLowerCase();return this.mod.has(n)||this.spiel.has(n)}
  async lies(n,nurSpiel){n=n.toLowerCase();const e=(!nurSpiel&&this.mod.get(n))||this.spiel.get(n);if(!e)return null;return new Uint8Array(await kern.lies(...e))}
  async text(n){const u=await this.lies(n);return u?L1.decode(u):''}}

// ---------- INI
const wert=(z)=>z.replace(/;.*/,'').trim();
export function liesTerrain(t){const o=[];for(const m of t.matchAll(/^\s*Terrain\s+(\S+)([\s\S]*?)^\s*End\b/gm)){const x=/Texture\s*=\s*(\S+)/.exec(m[2]);if(x)o.push({name:m[1],tex:x[1],klasse:(/Class\s*=\s*(\S+)/.exec(m[2])||[])[1]||''})}return o}
export function liesWege(t){const s=[],b=[];for(const m of t.matchAll(/^\s*(Road|Bridge)\s+(\S+)([\s\S]*?)^\s*End\b/gm)){const g=(k,d)=>{const x=new RegExp('^\\s*'+k+'\\s*=\\s*([^\\s;]+)','m').exec(m[3]);return x?x[1]:d};
    if(m[1]==='Road')s.push({name:m[2],tex:g('Texture'),breite:+g('RoadWidth',30),anteil:+g('RoadWidthInTexture',.9)});else b.push({name:m[2],modell:g('BridgeModelName'),tex:g('Texture'),skala:+g('BridgeScale',1)})}return{strassen:s,bruecken:b}}
export function liesObjekte(t,D,datei){let o=null,tiefe=0,zug=false,hatModell=false;for(const roh of t.split(/\r?\n/)){const z=wert(roh);if(!z)continue;
    let m=/^(Object|ChildObject|ObjectReskin)\s+(\S+)(?:\s+(\S+))?/.exec(z);if(m&&!/^\s/.test(roh)){const v=m[3]&&D.get(m[3]);o=v&&m[1]!=='Object'?{...v,modelle:[...v.modelle],n:m[2],datei}:{n:m[2],modelle:[],skala:1,sorte:'',kind:'',datei,geo:[0,0,0]};if(m[1]!=='Object')o.ersatz=true;D.set(m[2],o);zug=false;continue}
    if(!o)continue;const i=z.indexOf('=');if(i<0)continue;const k=z.slice(0,i).trim(),v=z.slice(i+1).trim();
    if(k==='Draw'){zug=true;hatModell=false;if(o.ersatz){o.modelle=[];o.ersatz=false}o.zugart=v.split(/\s+/)[0]}
    else if((k==='Model'||k==='ModelName')&&zug&&!hatModell){hatModell=true;if(!/^none$/i.test(v))o.modelle.push({m:v.split(/\s+/)[0].toLowerCase(),t:null})}
    else if(k==='TextureName'&&o.modelle.length)o.modelle[o.modelle.length-1].t=v
    else if(k==='Scale')o.skala=parseFloat(v)||1
    else if(k==='EditorSorting')o.sorte=v.split(/\s+/)[0].toUpperCase()
    else if(k==='DisplayName')o.titel=v
    else if(k==='KindOf')o.kind=v
    else if(k==='Side')o.seite=v
    else if(k==='GeometryMajorRadius')o.geo[0]=parseFloat(v)||0
    else if(k==='GeometryMinorRadius')o.geo[1]=parseFloat(v)||0
    else if(k==='Geometry')o.form=v}}
export function liesCsf(u){const D=new Map();if(!u||L1.decode(u.subarray(0,4))!==' FSC')return D;const v=new DataView(u.buffer,u.byteOffset);const n=v.getUint32(8,true);let p=24;
  for(let i=0;i<n&&p<u.length-12;i++){p+=4;const a=v.getUint32(p,true),l=v.getUint32(p+4,true);p+=8;const k=L1.decode(u.subarray(p,p+l));p+=l;for(let j=0;j<a;j++){const w=L1.decode(u.subarray(p,p+4))==='WRTS',m=v.getUint32(p+4,true);p+=8;let s='';for(let q=0;q<m;q++)s+=String.fromCharCode(~v.getUint16(p+2*q,true)&65535);p+=2*m;if(w){p+=4+v.getUint32(p,true)}if(!j)D.set(k.toUpperCase(),s)}}return D}

// ---------- Bilder
export function liesTga(u){const b=u[12]|u[13]<<8,h=u[14]|u[15]<<8,bit=u[16],n=bit>>3,o=new Uint8Array(b*h*4),art=u[2],pal=u[1]?{a:18+u[0],n:u[7]>>3,s:u[3]|u[4]<<8,l:u[5]|u[6]<<8}:null;let p=18+u[0]+(pal?pal.l*pal.n:0);
  const px=(q,d)=>{let s=u,a=q,c=n;if(pal){a=pal.a+(u[q]-pal.s)*pal.n;c=pal.n}if(art===3||art===11){o[d]=o[d+1]=o[d+2]=s[a];o[d+3]=255}else if(c===2){const v=s[a]|s[a+1]<<8;o[d]=(v>>10&31)*8;o[d+1]=(v>>5&31)*8;o[d+2]=(v&31)*8;o[d+3]=255}else{o[d]=s[a+2];o[d+1]=s[a+1];o[d+2]=s[a];o[d+3]=c===4?s[a+3]:255}};
  const N=b*h;if(art<8)for(let i=0;i<N;i++,p+=n)px(p,i*4);else for(let i=0;i<N;){const c=u[p++],l=(c&127)+1;if(c&128){for(let j=0;j<l&&i<N;j++,i++)px(p,i*4);p+=n}else for(let j=0;j<l&&i<N;j++,i++,p+=n)px(p,i*4)}
  if(u[17]&32){const z=b*4,t=new Uint8Array(z);for(let y=0;y<h>>1;y++){const c=y*z,d=(h-1-y)*z;t.set(o.subarray(c,c+z));o.copyWithin(c,d,d+z);o.set(t,d)}}
  return{b,h,d:o}} // Zeile 0 = unten
function kippe(b){const z=b.b*4,o=new Uint8Array(b.d.length);for(let y=0;y<b.h;y++)o.set(b.d.subarray(y*z,y*z+z),(b.h-1-y)*z);return{b:b.b,h:b.h,d:o}}
const FMT={DXT1:[33777,8],DXT3:[33778,16],DXT5:[33779,16]};
export function liesDds(u){const v=new DataView(u.buffer,u.byteOffset),h=v.getUint32(12,true),b=v.getUint32(16,true),m=Math.max(1,v.getUint32(28,true)),f=L1.decode(u.subarray(84,88)),F=FMT[f];if(!F)return null;let p=128;const M=[];let w=b,g=h;
  for(let i=0;i<m;i++){const l=Math.max(1,w+3>>2)*Math.max(1,g+3>>2)*F[1];if(p+l>u.length)break;M.push({data:u.subarray(p,p+l),width:w,height:g});p+=l;w=Math.max(1,w>>1);g=Math.max(1,g>>1)}return{b,h,M,f,F:F[0]}}
export class Texturen{constructor(A,r){this.A=A;this.r=r;this.C=new Map();this.weiss=new T.DataTexture(new Uint8Array([200,200,200,255]),1,1);this.weiss.needsUpdate=true}
  leere(){for(const t of this.C.values())t.then?.(x=>x!==this.weiss&&x.dispose());this.C.clear()}
  hole(n){n=(n||'').toLowerCase();if(!this.C.has(n))this.C.set(n,this.lade(n));return this.C.get(n)}
  async lade(n){const s=n.replace(/\.\w+$/,'');
    try{const o=['art\\textures\\','art\\terrain\\'];for(const w of o)for(const e of['.dds','.tga'])if(this.A.hat(w+s+e)){const u=await this.A.lies(w+s+e);
      let t;if(e==='.dds'){const d=liesDds(u);if(!d)continue;let M=d.M;const voll=M.length>1&&M[M.length-1].width===1&&M[M.length-1].height===1;t=new T.CompressedTexture(M,d.b,d.h,d.F);t.minFilter=voll?T.LinearMipmapLinearFilter:T.LinearFilter;if(!voll)t.mipmaps=[M[0]];t.alphaArt=d.f!=='DXT1'}
      else{const d=kippe(liesTga(u));t=new T.DataTexture(d.d,d.b,d.h);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.alphaArt=u[16]===32}
      t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.NoColorSpace;t.needsUpdate=true;return t}}catch(e){console.warn('Textur',n,e)}
    return this.weiss}}

// ---------- W3D
function*bl(u,a,e){const v=new DataView(u.buffer,u.byteOffset);while(a+8<=e){const t=v.getUint32(a,true),l=v.getUint32(a+4,true)&0x7fffffff;yield[t,a+8,Math.min(e,a+8+l)];a+=8+l}}
const str=(u,a,n)=>{let e=a;while(e<a+n&&u[e])e++;return L1.decode(u.subarray(a,e))};
export function liesW3d(u){const v=new DataView(u.buffer,u.byteOffset,u.byteLength),X={netze:[],knochen:null,teile:null,hname:''};
  for(const[t,a,e]of bl(u,0,u.length)){
    if(t===0){const n={farbe:[1,1,1]};let nst=0,nm=[];for(const[c,p,q]of bl(u,a,e)){
        if(c===0x1f){n.flag=v.getUint32(p+4,true);n.name=(str(u,p+24,16)+'.'+str(u,p+8,16)).toLowerCase();n.kurz=str(u,p+8,16)}
        else if(c===2)n.p=new Float32Array(u.slice(p,q).buffer);else if(c===3)n.n=new Float32Array(u.slice(p,q).buffer);
        else if(c===0x20){const m=(q-p)/32;n.t=new Uint32Array(m*3);for(let i=0;i<m;i++)for(let j=0;j<3;j++)n.t[i*3+j]=v.getUint32(p+i*32+j*4,true)}
        else if(c===0xe){n.haut=new Uint16Array((q-p)/8);for(let i=0;i<n.haut.length;i++)n.haut[i]=v.getUint16(p+i*8,true)}
        else if(c===0x29){n.sh=[];for(let i=p;i<q;i+=16)n.sh.push({dest:u[i+3],src:u[i+7],at:u[i+12],tz:u[i+1]})}
        else if(c===0x2a)for(const[c2,p2,q2]of bl(u,p,q)){if(c2===0x2b)for(const[c3,p3]of bl(u,p2,q2))if(c3===0x2d&&!n.vm)n.vm=[u[p3+8],u[p3+9],u[p3+10],v.getFloat32(p3+24,true)]}
        else if(c===0x30){n.tex=[];for(const[c2,p2,q2]of bl(u,p,q))if(c2===0x31)for(const[c3,p3,q3]of bl(u,p2,q2))if(c3===0x32)n.tex.push(str(u,p3,q3-p3))}
        else if(c===0x38){const l={};for(const[c2,p2,q2]of bl(u,p,q)){if(c2===0x3a)l.sid=v.getUint32(p2,true);if(c2===0x48&&!l.uv)for(const[c3,p3,q3]of bl(u,p2,q2)){if(c3===0x49){const k=(q3-p3)/4;l.tid=new Uint32Array(k);for(let i=0;i<k;i++)l.tid[i]=v.getUint32(p3+i*4,true)}if(c3===0x4a)l.uv=new Float32Array(u.slice(p3,q3).buffer)}}(n.lagen??=[]).push(l)}}
      // Mehrere Lagen: unten liegt die Spiegelung, die eigentliche Fassade ist die letzte nicht leuchtende Lage
      if(n.lagen){let l=n.lagen[0];for(const x of n.lagen.slice(1)){const s=n.sh&&n.sh[x.sid||0];if(x.uv&&x.tid&&s&&s.dest===5&&s.src===2&&!/^sdwhite/i.test(n.tex?.[x.tid[0]]||''))l=x}if(!l.uv&&n.lagen.length>1)l=n.lagen.find(x=>x.uv&&x.tid)||l;n.sid=l.sid;n.tid=l.tid;n.uv=l.uv;n.voll=l!==n.lagen[0]}
      if(n.p&&n.t)X.netze.push(n)}
    else if(t===0x100)X.knochen=liesKnochen(u,v,a,e);
    else if(t===0x700){X.teile=[];for(const[c,p,q]of bl(u,a,e)){if(c===0x701)X.hname=str(u,p+24,16);if((c===0x702&&!X.teile.length)||c===0x705)for(const[c2,p2]of bl(u,p,q))if(c2===0x704)X.teile.push([v.getUint32(p2,true),str(u,p2+4,32).toLowerCase(),c===0x705])}}}
  return X}
function liesKnochen(u,v,a,e){const K=[];for(const[c,p,q]of bl(u,a,e))if(c===0x102)for(let i=p;i<q;i+=60){const el=v.getInt32(i+16,true),f=(k)=>v.getFloat32(i+20+k*4,true),m=new T.Matrix4().compose(new T.Vector3(f(0),f(1),f(2)),new T.Quaternion(f(6),f(7),f(8),f(9)),new T.Vector3(1,1,1));K.push(el>=0&&K[el]?m.premultiply(K[el]):m)}return K}

/** Modelle: liefert je Modell eine Liste {geo, tex, art} – art: voll, stanz, glas, licht */
export class Modelle{constructor(A){this.A=A;this.C=new Map()} leere(){for(const p of this.C.values())p.then(g=>g&&g.teile.forEach(t=>t.geo.dispose()));this.C.clear()}
  hole(n,te){const k=n+'|'+(te||'');if(!this.C.has(k))this.C.set(k,this.bau(n,te).catch(e=>{console.warn('Modell',n,e);return null}));return this.C.get(k)}
  async bau(n,ersatz,tiefe=0){const u=await this.A.lies('art\\w3d\\'+n+'.w3d');if(!u)return null;const X=liesW3d(u);let K=X.knochen;if(!K&&X.hname){const h=await this.A.lies('art\\w3d\\'+X.hname.toLowerCase()+'.w3d');if(h)K=liesW3d(h).knochen}
    const E=new T.Matrix4(),G=new Map(),liste=[];const N=new Map(X.netze.map(m=>[m.name,m]));
    if(X.teile)for(const[b,nm,agg]of X.teile){const m=N.get(nm);if(m)liste.push([m,K&&K[b]||E]);else if(agg&&tiefe<2){const s=await this.bau(nm,null,tiefe+1);if(s)for(const t of s.teile){const g=t.geo.clone().applyMatrix4(K&&K[b]||E);liste.push([{fertig:{...t,geo:g}},E])}}}else for(const m of X.netze)liste.push([m,E]);
    const gruppe=(tex,art,farbe)=>{const k=(tex||'')+'|'+art+(tex?'':farbe.join());let g=G.get(k);if(!g){g={tex,art,farbe,p:[],n:[],uv:[]};G.set(k,g)}return g};const fertig=[];
    const V=new T.Vector3(),Nm=new T.Matrix3();
    for(const[m,M]of liste){if(m.fertig){fertig.push(m.fertig);continue}if(m.flag&0x1000||/^(shadow|bbox|boundingbox|obbox|muzzle|fxmuzzle|headlight|light0|glow)/i.test(m.kurz))continue;
      const s=m.voll?{dest:0,at:0}:m.sh&&m.sh[m.sid||0]||{dest:0,at:0},art=s.dest===0?(s.at?'stanz':'voll'):s.dest===1||s.dest===3?'licht':(s.at?'stanz':'glas');if(art==='licht'&&s.tz===0&&0)continue;
      const NT=m.t.length/3;Nm.getNormalMatrix(M);const haut=m.haut&&K;
      for(let i=0;i<NT;i++){const ti=m.tid?(m.tid.length>1?m.tid[i]:m.tid[0]):-1;let tn=m.tex&&ti>=0&&ti<m.tex.length?m.tex[ti]:null;if(ersatz&&tn)tn=ersatz;const g=gruppe(tn,art,m.vm&&!tn?m.vm.slice(0,3).map(x=>x/255):[1,1,1]);
        for(let j=0;j<3;j++){const q=m.t[i*3+j],MM=haut?K[m.haut[q]]||M:M;V.set(m.p[q*3],m.p[q*3+1],m.p[q*3+2]).applyMatrix4(MM);g.p.push(V.x,V.y,V.z);if(m.n){V.set(m.n[q*3],m.n[q*3+1],m.n[q*3+2]);haut?V.transformDirection(MM):V.applyMatrix3(Nm).normalize();g.n.push(V.x,V.y,V.z)}else g.n.push(0,0,1);m.uv?g.uv.push(m.uv[q*2],1-m.uv[q*2+1]):g.uv.push(0,0)}}}
    const teile=[...G.values()].filter(g=>g.p.length).map(g=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));return{geo:b,tex:g.tex,art:g.art,farbe:g.farbe}}).concat(fertig);
    const box=new T.Box3();for(const t of teile){t.geo.computeBoundingBox();if(t.art!=='licht')box.union(t.geo.boundingBox)}return{teile,box}}}
