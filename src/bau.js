// Baumeister: lässt Straßennetze wachsen und setzt Häuser nur auf freien Grund
import {klemme,misch,zufall,KLIPPE,verein} from './karte.js';
import {verknuepfe,fuss,istStrasse,grad} from './netz.js';
export const STILE={de:'Mitteleuropa',sued:'Mittelmeer',us:'Amerika',asien:'Ostasien',stan:'Zentralasien',nah:'Naher Osten',trop:'Hütten'};
export const HAEUSER={
  de:{h:['GermanTownHouse1','GermanTownHouse2','GermanPub02','GermanPub01'],rand:['GermanCotage01','GermanTownHouse2','GermanPub02','Chalet'],dicht:['GermanTownHouse1','GermanTownHouse2','GermanPub01','EuroHighrise2'],gross:['EuroHighrise','EuropeanParkingGarage','CivilianHighrise02'],mitte:['GermanTownHall','GermanMuseum'],deko:['StreetLamp03','ParkBench','CarCompact','CarBug2']},
  sued:{h:['GreekHouse1','GreekHouse2','GreekHouse3','GreekShop'],rand:['GreekHouse1','GreekHouse3'],dicht:['GreekShop','EuroHighrise2','GreekHouse2'],gross:['EuroHighrise','CivilianHighrise01'],mitte:['EuropeanMuseum'],deko:['StreetLamp03','CarCompact']},
  us:{h:['ConvienceStore','AmericanShop01','AmericanShop02','Chalet','GasStation'],rand:['Chalet','GasStation','ConvienceStore'],dicht:['AmericanShop01','AmericanShop02','CivilianHighrise01'],gross:['CivilianHighrise01','CivilianHighrise02'],mitte:['EuropeanMuseum'],deko:['StreetLamp03','CarSUV01','MailBox']},
  asien:{h:['AsianRetailStore01','AsianRetailStore02','AsianApartmentUnit','AsianArcade','AsianElectricRetail'],rand:['AsianApartmentUnit','AsianRetailStore01','AsiaApartment02'],dicht:['AsianRetailStore02','AsianApartment01','AsianOffice01','AsianHotel01'],gross:['AsianOffice02','AsianBank','AsianHotel01'],mitte:['AsiaTownHall01'],deko:['AsianStreetLight','CarAsian1','AsianVendingMachine']},
  stan:{h:['StanSmallRetail01','StanSmallRetail03','StanApartment01','StanApartment02','StanRestaurant02'],rand:['StanSmallRetail01','StanSmallRetail03','StanApartment02'],dicht:['StanApartment02','StanHotel01','StanApartment01'],gross:['SovietBuilding','StanHotel01'],mitte:['StanHotel02'],deko:['CarSedan01','Barrel','StreetLamp']},
  nah:{h:['MogadishuHouse01','MogadishuShop01','MogadishuShop02','MogadishuGarage','MogadishuHouse02','MogadishuGarage02','MogadishuHouse05'],rand:['MogadishuHouse05','MogadishuShop01','MogadishuGarage'],dicht:['MogadishuShop01','MogadishuShop02','MogadishuHighrise02','MogadishuHouse01'],gross:['MogadishuHighrise01','MogadishuHighrise02'],mitte:['MogadishuTower05'],deko:['CarScrap','Barrel','Cart']},
  trop:{h:['GrassHut01','GrassHut02','GrassHut03','GrassHut04','RiverHouse01'],rand:['GrassHut01','GrassHut02'],dicht:['GrassHut03','GrassHut04','RiverHouse01'],gross:['RiverHouse01'],mitte:['GrassHut04'],deko:['BigWoodenBarrels','Torches']}};
export const INDUSTRIE=['IndustrialBuilding01','IndustrialBuilding02','WaterfrontWherehouse01','WaterfrontWherehouse02'];
export const NATUR=o=>o.w||/^(Tree|Bush|Rocks?\d|RockCluster|DesertShrub|Cactus|Shrub|Crop|Corn)/i.test(o.n);
const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const mass=(info,n)=>{const g=info&&info(n);return g&&g[0]?[Math.max(g[0],8)/10,Math.max(g[1]||g[0],8)/10]:[2.2,2.2]};
export const belag=t=>/Lane|Cobble/.test(t);
/** Punkte alle s Felder auf einem Linienzug: [x,y,tx,ty,länge] */
export function schritte(P,s=1){const o=[];let u=0,r=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=hyp(a,b);if(!l)continue;const tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l;for(;r<=l;r+=s)o.push([a[0]+tx*r,a[1]+ty*r,tx,ty,u+r]);r-=l;u+=l}return o}
/** Belegungsplan: 0 frei, 1 gesperrt (Wasser, Fels, Gleis, Basis), 2 Straße, 3 Gebäude */
export class Plan{
  constructor(k,o={}){this.k=k;this.B=k.spielB;this.H=k.spielH;this.d=new Uint8Array(this.B*this.H);this.info=o.info;const{B,H,d}=this,r=k.rand;
    for(let y=0;y<H;y++)for(let x=0;x<B;x++){const i=(y+r)*k.B+x+r;if(k.nass[i]||k.nass[i+1]||k.nass[i+k.B]||k.nass[i+k.B+1]||k.spanne(i)>=KLIPPE-4)d[y*B+x]=1}
    for(const s of k.starts.concat(k.plaetze))this.kreis(s.x,s.y,(s.r||24)+1,1);
    for(const w of k.wege)if(istStrasse(w.typ))this.linie(w.punkte,1.4,2);for(const b of k.bruecken)this.linie([b.a,b.b],3,1);for(const b of k.bahnen)for(const g of b.gleis)this.linie(g,2.4,1);
    for(const o of k.objekte)if(!NATUR(o))this.objekt(o)}
  objekt(o,z=3){const[a,b]=/^Supply|^Tech/.test(o.n)?mass(this.info,o.n).map(v=>v+2.5):mass(this.info,o.n);this.rechteck(o.x,o.y,a,b,o.a||0,(i)=>{this.d[i]=z})}
  kreis(x,y,r,z){for(let b=Math.max(0,Math.floor(y-r));b<=Math.min(this.H-1,y+r);b++)for(let a=Math.max(0,Math.floor(x-r));a<=Math.min(this.B-1,x+r);a++)if(Math.hypot(a+.5-x,b+.5-y)<=r)this.d[b*this.B+a]=z}
  linie(P,r,z){for(const[x,y]of schritte(P,.5))for(let b=Math.floor(y-r);b<=y+r;b++)for(let a=Math.floor(x-r);a<=x+r;a++)if(a>=0&&b>=0&&a<this.B&&b<this.H&&Math.hypot(a+.5-x,b+.5-y)<=r&&(this.d[b*this.B+a]!==1||z===1))this.d[b*this.B+a]=z}
  rechteck(x,y,a,b,w,f){const c=Math.cos(w),s=Math.sin(w),R=Math.hypot(a,b)+1;for(let Y=Math.floor(y-R);Y<=y+R;Y++)for(let X=Math.floor(x-R);X<=x+R;X++){const dx=X+.5-x,dy=Y+.5-y;if(Math.abs(dx*c+dy*s)>a+.35||Math.abs(-dx*s+dy*c)>b+.35)continue;if(X<0||Y<0||X>=this.B||Y>=this.H){if(f(-1)===false)return false;continue}if(f(Y*this.B+X)===false)return false}return true}
  bei(x,y){x=Math.floor(x);y=Math.floor(y);return x<0||y<0||x>=this.B||y>=this.H?1:this.d[y*this.B+x]}
}
/** Netz und Häuser wachsen lassen. dichte(x,y) 0…1; liefert {haeuser,strassen,k} */
export function wachse(k,o){const R=zufall((o.saat||1)+11),info=o.info,P=o.plan||new Plan(k,{info}),dichte=o.dichte,br=o.breite||(()=>3),neu=[];let kas=null,zahl=0;const max=o.max??400,rad=o.innen||(()=>true);
  const strassen=()=>k.wege.filter(w=>belag(w.typ));
  // ---- Querstraßen und Verlängerungen
  const versuch=(p,n,typ,Lmax,ende)=>{let L=0,ziel=null;for(let t=ende?1.8:2.2;t<=Lmax;t+=.5){const x=p[0]+n[0]*t,y=p[1]+n[1]*t;if(!k.innen(x,y,4)||!rad(x,y))break;const b=P.bei(x,y);if(b===1||b===3)break;if(b===2){if(t>6)ziel=[x,y];else return null;break}let eng=false;for(const q of[-8.5,-6,-3.5,3.5,6,8.5]){const c=P.bei(x-n[1]*q,y+n[0]*q);if(c===2&&t>4.5||Math.abs(q)<4&&(c===1||c===3)&&t>2.5){eng=true;break}}if(eng)break;L=t}
    if(ziel){let b=null;for(const w of strassen()){const f=fuss(w.punkte,ziel);if(f&&(!b||f.d<b.d))b={...f,w}}if(!b||b.w.typ!==typ||grad(k,typ,b.p)>3)ziel=null;else{const l=hyp(b.p,p),c=((b.p[0]-p[0])*n[0]+(b.p[1]-p[1])*n[1])/l;if(c<.96)ziel=null;else return{q:b.p,L:l}}}
    L-=ziel?3:1.5;return L>=8?{q:[p[0]+n[0]*L,p[1]+n[1]*L],L}:null};
  let offen=strassen().map(w=>w);
  for(let gen=0;gen<(o.gen??3);gen++){const dann=[];for(const w0 of offen){const w=k.wege.find(x=>x===w0)||w0,S=schritte(w.punkte,1);if(!S.length)continue;const ges=S[S.length-1][4],V=[];
      // Kreuzungen auf dieser Straße merken
      const Kn=[];{let u=0;w.punkte.forEach((p,i)=>{if(i)u+=hyp(p,w.punkte[i-1]);if(grad(k,w.typ,p)>2)Kn.push(u)})}
      for(const e of[0,1]){const p=e?w.punkte[w.punkte.length-1]:w.punkte[0],v=e?w.punkte[w.punkte.length-2]:w.punkte[1];if(grad(k,w.typ,p)!==1||!k.innen(...p,6)||w.naht?.[e])continue;const l=hyp(p,v)||1,n=[(p[0]-v[0])/l,(p[1]-v[1])/l],d=dichte(p[0]+n[0]*6,p[1]+n[1]*6);if(d>.3&&gen<2){const z=versuch(p,n,w.typ,12+R()*16*d,true);if(z)V.push({p,z})}}
      let letzte=-1e9;for(const[x,y,tx,ty,u]of S){const d=dichte(x,y);if(d<(o.ab??.3)||u<6&&ges>14||ges-u<6&&ges>14)continue;const ab=(o.abstand||14)+(1-d)*7;if(u-letzte<ab||Kn.some(q=>Math.abs(q-u)<ab&&Math.abs(q-u)>.5))continue;if(P.bei(x,y)!==2)continue;let g=0;for(const s of R()<.5?[1,-1]:[-1,1]){if(R()>(o.zweige??.7)+d*.3)continue;const z=versuch([x,y],[-ty*s,tx*s],w.typ,11+R()*22*d,false);if(z){V.push({p:[x,y],z});g=1}}if(g)letzte=u+R()*4}
      for(const{p,z}of V){if(P.bei(p[0]+(z.q[0]-p[0])/z.L*4,p[1]+(z.q[1]-p[1])/z.L*4)===2)continue;let n={typ:w.typ,punkte:[p,z.q],ecke:'rund'};k.wege=[...k.wege,n];n=verknuepfe(k,n,br)||n;if(k.trasse){const T=schritte(n.punkte,1).map(s=>[s[0],s[1]]);if(T.length>1)kas=verein(kas,k.trasse(T,br(w.typ)+2,1.6))}P.linie(n.punkte,1.4,2);neu.push(n);dann.push(n)}}
    offen=dann;if(!offen.length)break}
  // ---- Häuser
  const H=HAEUSER[o.haus]||HAEUSER.de,da=L=>(L||[]).filter(n=>!info||info(n)),A={h:da(H.h),rand:da(H.rand),dicht:da(H.dicht),gross:da(H.gross),mitte:da(H.mitte),ind:da(INDUSTRIE)},de=da(H.deko),hausneu=[];if(!A.h.length)return{haeuser:0,strassen:neu,kas};
  const lege=(n,x,y,a)=>{const e={n,x,y,a};hausneu.push(e);return e};
  const passt=(x,y,a,b,w)=>{let lo=1e9,hi=-1e9;if(!k.innen(x,y,Math.max(a,b)+1.5))return false;const g=P.rechteck(x,y,a,b,w,i=>{if(i<0||P.d[i])return false;const X=i%P.B,Y=i/P.B|0,h=k.hoehe[(Y+k.rand)*k.B+X+k.rand];lo=Math.min(lo,h);hi=Math.max(hi,h)});return g&&hi-lo<9?[lo,hi]:false};
  const L=[];for(const w of strassen()){const S=schritte(w.punkte,.5);for(const s of[1,-1])L.push([S,s,br(w.typ)/2])}
  // besondere Häuser zuerst: Mitte der Stadt
  let mitte=o.mitte===undefined?1:o.mitte;if(mitte&&A.mitte.length&&o.zentrum&&!k.objekte.some(q=>A.mitte.includes(q.n))){for(const n of A.mitte.slice(0,mitte)){const[a,b]=mass(info,n);let best=null,bw=1e9;for(const[S,s,h]of L)for(let i=0;i<S.length;i+=4){const[x,y,tx,ty]=S[i],d=Math.hypot(x-o.zentrum[0],y-o.zentrum[1]);if(d>bw||d>40)continue;const w=Math.atan2(ty,tx),X=x-ty*s*(b+h+1.2),Y=y+tx*s*(b+h+1.2);if(rad(X,Y)&&passt(X,Y,a,b,w)){bw=d;best=[X,Y,w+(s>0?0:Math.PI)]}}if(best){const e=lege(n,...best);P.objekt(e);zahl++}}}
  L.sort((p,q)=>{const m=S=>{const c=S[S.length>>1];return c?dichte(c[0],c[1]):0};return m(q[0])-m(p[0])});
  for(const[S,s,h]of L){for(let i=0;i<S.length&&zahl<max;){const[x,y,tx,ty]=S[i],d=dichte(x,y);if(d<.12||R()>.4+d){i+=3;continue}
      const ind=o.industrie&&o.industrie(x,y)>.5,gr=ind?A.ind:d>.8&&R()<(o.hoch??.1)?A.gross:d>.72?A.dicht:d<.4?A.rand:A.h,wahl=gr.length?gr:A.h,n=wahl[R()*wahl.length|0],[a,b]=mass(info,n),m=S[Math.min(S.length-1,i+Math.round(a*2))],e=S[Math.min(S.length-1,i+Math.round(a*4))];
      if(i+Math.round(a*4)>S.length+3||m[2]*tx+m[3]*ty<.985||e[2]*tx+e[3]*ty<.96){i+=1;continue}
      const w=Math.atan2(m[3],m[2]),v=b+h+1+R()*.5,X=m[0]-m[3]*s*v,Y=m[1]+m[2]*s*v,g=rad(X,Y)&&passt(X,Y,a,b,w);if(!g){i+=1;continue}
      if(g[1]-g[0]>2){const q=(g[0]+g[1])/2;k._f(X-a-2,Y-b-2,X+a+2,Y+b+2,2,(p,r,z)=>{const c=Math.cos(w),t=Math.sin(w),D=Math.max(Math.abs((p-X)*c+(r-Y)*t)-a,Math.abs(-(p-X)*t+(r-Y)*c)-b);return D<2?misch(q,z,klemme(D/2,0,1)):undefined});kas=verein(kas,k.kasten(X-a-4,Y-b-4,X+a+4,Y+b+4))}
      P.objekt(lege(n,X,Y,w+(s>0?0:Math.PI)));zahl++;i+=Math.round(a*4)+2+(R()*3*(1.4-d)|0)}
    if(de.length)for(let i=6;i<S.length-6;i+=14+(R()*22|0)){const[x,y,tx,ty]=S[i];if(dichte(x,y)<.35||zahl>=max)continue;const n=de[R()*de.length|0],X=x-ty*s*(h+.55),Y=y+tx*s*(h+.55);if(P.bei(X,Y)===1||P.bei(X,Y)===3)continue;hausneu.push({n,x:X,y:Y,a:Math.atan2(ty,tx)})}}
  // neue Stichstraßen ohne Häuser wieder entfernen
  if(o.stutzen){const nah=w=>hausneu.some(q=>fuss(w.punkte,[q.x,q.y]).d<7);for(let v=0;v<4;v++){let g=0;for(const w0 of neu.slice().reverse()){const w=k.wege.find(x=>x===w0)||k.wege.find(x=>x.typ===w0.typ&&x.punkte[0]===w0.punkte[0]&&x.punkte.length>=2&&neu.includes(w0)&&x.punkte[x.punkte.length-1]===w0.punkte[w0.punkte.length-1]);if(!w||nah(w))continue;const e=[w.punkte[0],w.punkte[w.punkte.length-1]].filter(p=>grad(k,w.typ,p)<2);if(!e.length&&v<3)continue;if(w.punkte.slice(1,-1).some(p=>grad(k,w.typ,p)>2))continue;k.wege=k.wege.filter(x=>x!==w);g++}if(!g)break}}
  // Natur unter neuen Straßen und Häusern weicht
  const nat=o.natur||NATUR;k.objekte=k.objekte.filter(q=>{if(!nat(q))return true;const b=P.bei(q.x,q.y);if(b===2||b===3)return false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(P.bei(q.x+dx,q.y+dy)===3)return false;return true}).concat(hausneu);
  return{haeuser:zahl,strassen:neu,kas,plan:P}}
/** Siedlung im Kreis: neu anlegen oder eine vorhandene sauber erweitern */
export function siedle(k,cx,cy,r,o){const br=o.breite||(()=>3),R=zufall(o.saat||1);let kas=null,innen=(x,y)=>Math.hypot(x-cx,y-cy)<=r;
  let nah=null;for(const w of k.wege)if(belag(w.typ)){const f=fuss(w.punkte,[cx,cy]);if(f&&f.d<r*.92&&(!nah||f.d<nah.d))nah={...f,w}}
  const P=new Plan(k,{info:o.info}),erweitert=!!nah;
  if(!nah){// ebener Grund, dann eine Hauptstraße durch die Mitte
    let frei=true;const q=k.kasten(cx-r,cy-r,cx+r,cy+r);for(let y=q[1];y<=q[3]&&frei;y+=2)for(let x=q[0];x<=q[2];x+=2)if(innen(x-k.rand,y-k.rand)&&P.bei(x-k.rand,y-k.rand)===1){frei=false;break}
    if(frei&&o.eben){kas=verein(kas,o.eben(k,cx,cy,r+1))}
    const w=o.winkel||0,c=Math.cos(w),s=Math.sin(w),lauf=v=>{let t=0;for(;t<r-1;t+=.5){const x=cx+c*v*t,y=cy+s*v*t,b=P.bei(x,y);if(b===1||b===3||!k.innen(x,y,4))break}return Math.max(0,t-1.5)},a=lauf(-1),b=lauf(1);if(a+b<9)return{haeuser:0,strassen:[],kas,grund:'platz'};
    const n={typ:o.strasse,punkte:[[cx-c*a,cy-s*a],[cx+c*b,cy+s*b]],ecke:'rund'};k.wege=[...k.wege,n];verknuepfe(k,n,br);kas=verein(kas,k.trasse(schritte(n.punkte,1).map(q=>[q[0],q[1]]),br(o.strasse)+2,1.6))}
  const e=wachse(k,{...o,plan:new Plan(k,{info:o.info}),innen,dichte:(x,y)=>{const d=Math.hypot(x-cx,y-cy)/r;return d>1.02?0:d>.75?.62:.95-d*.35},gen:5,abstand:12,mitte:erweitert?0:1,zentrum:[cx,cy],hoch:r>26?.12:0});
  return{...e,kas:verein(kas,e.kas),erweitert}}
