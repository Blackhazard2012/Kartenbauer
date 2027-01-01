// Kartenmodell: Gelände, automatische Bodentexturen, Wasser, Befahrbarkeit
import {RAND,FORMEN} from './format.js';
export const HS=.625,KLIPPE=16,GRUND=60; // eine Höhenstufe = 0,625 Einheiten; ab 16 Stufen je Feld ist der Hang unpassierbar
export const klemme=(v,a,b)=>v<a?a:v>b?b:v,glatt=(a,b,x)=>{const t=klemme((x-a)/(b-a),0,1);return t*t*(3-2*t)},misch=(a,b,t)=>a+(b-a)*t;
export function zufall(s){s=(s|0)||1;return()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function rauschen(s){const p=new Uint8Array(512),r=zufall(s);for(let i=0;i<256;i++)p[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<256;i++)p[i+256]=p[i];
  const g=(h,x,y)=>{switch(h&7){case 0:return x+y;case 1:return x-y;case 2:return-x+y;case 3:return-x-y;case 4:return 1.4*x;case 5:return-1.4*x;case 6:return 1.4*y;default:return-1.4*y}},f=t=>t*t*t*(t*(t*6-15)+10);
  const n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,i=X&255,j=Y&255,u=f(a),v=f(b),A=p[i]+j,B=p[i+1]+j;return misch(misch(g(p[A],a,b),g(p[B],a-1,b),u),misch(g(p[A+1],a,b-1),g(p[B+1],a-1,b-1),u),v)};
  n.fbm=(x,y,o)=>{let s=0,a=1,w=0;for(let i=0;i<o;i++){s+=a*n(x,y);w+=a;a*=.5;x=x*2+17.3;y=y*2-9.1}return s/w};return n}

// Rollen: grund (unter Wasser), ufer, basis, basis2, sanft, steil, hoch, fels
export const THEMEN={
  wiese:{name:'Grasland',tex:['DirtMediumType3','SandMediumType3','GrassMediumType22','GrassMediumType30','GrassMediumType24','GrassMediumType23','GrassMediumType16','CliffMediumType5'],hochAb:120,strasse:'TwoLaneDark',weg:'DirtRoad',baeume:['TreeOak01','TreeMaple1','TreeDogwood1','TreeFir05','TreeSpruce2','TreePine2'],buesche:['Bush03','Bush01','Bush08'],steine:['Rocks1','Rocks2','RockClusterMedium01','RockClusterSmall01'],haus:'de'},
  wueste:{name:'Wüste',tex:['SandType3wet','SandType3wavy','SandLargeType3','SandLargeType3Rocky1','SandMediumType6','DirtMediumType11','SandMediumType10','CliffLargeType10'],hochAb:125,strasse:'TwoLaneOld',weg:'DirtRoad2',baeume:['TreePalm1','TreePalm2','TreePalm1short','TreePalm2short','TreePalm03'],buesche:['DesertShrub06','DesertShrub09','DesertShrub10'],steine:['Rocks1Brown','Rocks2Brown','Rocks3Brown','RockClusterSmall01'],haus:'nah',wald:.35},
  steppe:{name:'Hochland',tex:['SandType3wet','SandMediumType3','SandLargeType3Grassy','GrassMediumType32','GrassMediumType36','DirtMediumType10','GrassMediumType29','CliffLargeType12'],hochAb:120,strasse:'TwoLaneOld3',weg:'DirtRoad4',baeume:['TreeOakFall1','TreeOakFall3','TreeOakFall5','TreeBirch02','TreeOakFall6'],buesche:['DesertShrub06','Bush11'],steine:['Rocks1Brown','Rocks3Brown','RockClusterLarge01'],haus:'stan',wald:.6},
  winter:{name:'Winter',schnee:1,tex:['DirtMediumType4','DirtSnowType1','SnowLargeType1','SnowType6','SnowType4','RocksMediumType1Snow','SnowType2','CliffMediumType15snow'],hochAb:120,strasse:'TwoLaneOld2Snow',weg:'GravelRoadSnow',baeume:['TreeFir06Snow','TreePineSnow','TreePine4snow2','TreeSpruceSnow','TreePine5snow2'],buesche:['Bush13Snow','Bush14Snow'],steine:['RockClusterSmallSnow01','RockClusterMediumSnow01','RockClusterLargeSnow01'],haus:'de'},
  alpen:{name:'Gebirge',tex:['RocksType4','RocksType2','GrassMediumType31','GrassMediumType7','GrassMediumType26','GrassMediumType16','SnowLargeType1','CliffMediumType8'],hochAb:135,strasse:'TwoLane',weg:'GravelRoad',baeume:['TreePine','TreePine2','TreeSpruce','TreeSpruce2','TreeFir01'],buesche:['Bush06','Bush03'],steine:['Rocks1','Rocks3','RockClusterLarge01','RockClusterMedium01'],haus:'de'},
  herbst:{name:'Herbstwald',tex:['DirtMediumType5','DirtMediumType5','GrassMediumType17','GrassMediumType13Leaves','GrassMediumType11b','DirtType1','GrassMediumType12Leaves','CliffMediumType23'],hochAb:120,strasse:'TwoLaneDark',weg:'DirtRoad',baeume:['TreeOakFall1','TreeOakFall2','TreeOakFall4','TreeOakFall6','TreeOakFall8','TreeBirch01'],buesche:['Bush11','Bush04'],steine:['Rocks2','Rocks3','RockClusterMedium01'],haus:'de',wald:1.3},
  tropen:{name:'Tropen',tex:['SandMediumType5','SandLargeType3Light','GrassMediumType10b','GrassMediumType37f','GrassMediumType37e','SandMediumType7GrassyLight','GrassMediumType7','CliffLargeType6b'],hochAb:120,strasse:'TwoLaneOld2',weg:'DirtRoad',baeume:['TreePalm1','TreePalm03','TreePalm04','TreeBamboo01','TreeBamboo02'],buesche:['Bush07','Bush10'],steine:['Rocks1','Rocks6','RockClusterSmall01'],haus:'trop',wald:1.2}};
export const ROLLEN=['Gewässergrund','Ufer','Grundtextur','Abwechslung','Sanfter Hang','Steiler Hang','Hochlage','Fels (unpassierbar)'];
export const istFels=(n)=>/^Cliff/i.test(n);

export class Karte{
  constructor(b,h,thema,o={}){this.rand=o.rand??RAND;this.spielB=b;this.spielH=h;this.B=b+2*this.rand;this.H=h+2*this.rand;const L=this.B*this.H;
    this.hoehe=new Float32Array(L).fill(GRUND);this.tex=new Uint8Array(L);this.fest=new Uint8Array(L);this.nass=new Uint8Array(L);
    this.eff=new Uint8Array(L);this.u1=new Uint8Array(L);this.m1=new Uint8Array(L);this.u2=new Uint8Array(L);this.m2=new Uint8Array(L);
    this.klassen=[];this.objekte=[];this.starts=[];this.wege=[];this.bruecken=[];this.wasser=[];this.bahnen=[];this.plaetze=[];this.zeit='mittag';this.name='';this.saat=o.saat||1234;this.n=rauschen(this.saat+77);this.thema='';this.rolle=[];if(thema)this.setzeThema(thema)}
  i(x,y){return y*this.B+x}
  klasse(n){let k=this.klassen.indexOf(n);if(k<0){if(this.klassen.length>=60)return 0;this.klassen.push(n);k=this.klassen.length-1;this.rangNeu()}return k}
  setzeThema(t){this.thema=t;const alt=this.rolle;this.rolle=THEMEN[t].tex.map(n=>this.klasse(n));this.schnee=!!THEMEN[t].schnee;this.rangNeu()}
  rangNeu(){this.rang=this.klassen.map((n,i)=>{const r=this.rolle.indexOf(i);return istFels(n)?1000+i:r>=0?r*10:200+i})}
  // Weltkoordinaten in Feldern, (0,0) = linke untere Ecke der Spielfläche
  h(x,y){x=klemme(x+this.rand,0,this.B-1.001);y=klemme(y+this.rand,0,this.H-1.001);const a=x|0,b=y|0,u=x-a,v=y-b,i=b*this.B+a,h=this.hoehe;return misch(misch(h[i],h[i+1],u),misch(h[i+this.B],h[i+this.B+1],u),v)}
  hz(x,y){return Math.round(this.h(x,y)*100)/100*HS}
  spanne(i){const h=this.hoehe,B=this.B,a=Math.round(h[i]),b=Math.round(h[i+1]),c=Math.round(h[i+B]),d=Math.round(h[i+B+1]);return Math.max(a,b,c,d)-Math.min(a,b,c,d)}
  kasten(x0,y0,x1,y1,r=0){return[klemme(Math.floor(x0+this.rand)-r,0,this.B-1),klemme(Math.floor(y0+this.rand)-r,0,this.H-1),klemme(Math.ceil(x1+this.rand)+r,0,this.B-1),klemme(Math.ceil(y1+this.rand)+r,0,this.H-1)]}
  alles(){return[0,0,this.B-1,this.H-1]}

  // ---- Wasser
  wasserNeu(){this.nass.fill(0);for(const w of this.wasser){const P=w.punkte;if(P.length<3)continue;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}const K=this.kasten(a,b,c,d);
      for(let y=K[1];y<=K[3];y++){const wy=y-this.rand,S=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>wy)!==(q[1]>wy))S.push((q[0]-p[0])*(wy-p[1])/(q[1]-p[1])+p[0])}S.sort((m,n)=>m-n);
        for(let s=0;s+1<S.length;s+=2)for(let x=Math.max(K[0],Math.ceil(S[s]+this.rand));x<=Math.min(K[2],Math.floor(S[s+1]+this.rand));x++){const i=y*this.B+x;if(this.hoehe[i]*HS<w.z)this.nass[i]=1}}}}

  // ---- automatische Bodentexturen
  auto(k=this.alles()){if(!this.rolle.length)return;const{B,H,rand,rolle:R,n}=this,T=THEMEN[this.thema],h=this.hoehe;const[x0,y0,x1,y1]=k;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*B+x;if(x>=B-1||y>=H-1){this.tex[i]=this.tex[Math.min(y,H-2)*B+Math.min(x,B-2)];continue}
      const sp=this.spanne(i);if(sp>=KLIPPE){this.tex[i]=R[7];continue}if(this.fest[i])continue;
      const a=x-rand,b=y-rand,hh=(h[i]+h[i+1]+h[i+B]+h[i+B+1])/4;let r=2;
      const z=n.fbm(a*.045,b*.045,3),f=n(a*.31,b*.31);
      const unter=this.nass[i]+this.nass[i+1]+this.nass[i+B]+this.nass[i+B+1];
      if(unter>=2)r=0;else{let u=unter>0;if(!u)for(let q=1;q<=3&&!u;q++)if((x-q>=0&&this.nass[i-q])||(x+q<B&&this.nass[i+q])||(y-q>=0&&this.nass[i-q*B])||(y+q<H&&this.nass[i+q*B]))u=q<=1+(f+1)*1.3;
        if(u)r=1;else if(sp>=10+f*1.5)r=5;else if(sp>=5+f*1.2)r=4;else if(hh>T.hochAb+z*26)r=6;else if(z>.13)r=3}
      this.tex[i]=R[r]}}
  /** Übergänge zwischen Texturen wie im Spiel: höchstens zwei Lagen je Feld, nur darstellbare Formen */
  uebergang(k=this.alles()){const{B,H,tex,eff,rang}=this;const[x0,y0,x1,y1]=[Math.max(0,k[0]-3),Math.max(0,k[1]-3),Math.min(B-1,k[2]+3),Math.min(H-1,k[3]+3)];
    for(let y=y0;y<=y1;y++)eff.set(tex.subarray(y*B+x0,y*B+x1+1),y*B+x0);
    const C=[],M=[];const lagen=(x,y)=>{const ich=eff[y*B+x],ri=rang[ich];let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(a<0||b<0||a>=B||b>=H)continue;const t=eff[b*B+a];if(t===ich||rang[t]<=ri)continue;let m=0;if(dx>=0&&dy>=0)m|=4;if(dx>=0&&dy<=0)m|=2;if(dx<=0&&dy>=0)m|=8;if(dx<=0&&dy<=0)m|=1;let j=0;while(j<n&&C[j]!==t)j++;if(j===n){C[n]=t;M[n++]=0}M[j]|=m}
      if(!n)return 0;for(let a=1;a<n;a++)for(let b=a;b>0&&rang[C[b]]>rang[C[b-1]];b--){let t=C[b];C[b]=C[b-1];C[b-1]=t;t=M[b];M[b]=M[b-1];M[b-1]=t}
      let o=0,q=0;for(let a=0;a<n;a++){const m=o|M[a];if(m!==o){C[q]=C[a];M[q++]=m}o=m}return q};
    let S=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)S.push(y*B+x);
    for(let lauf=0;S.length&&lauf<60;lauf++){const G=[];for(const i of S){const n=lagen(i%B,i/B|0);if(!n)continue;let ok=n<=2,f=-1;for(let j=0;j<n&&ok;j++){const F=FORMEN[M[j]];if(!F)ok=false;else if(F[6]>=0){if(f>=0&&f!==F[6])ok=false;f=F[6]}}if(!ok){eff[i]=C[n-1];G.push(i)}}
      const s=new Set();for(const i of G){const x=i%B,y=i/B|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=y+dy;if(a>=x0&&b>=y0&&a<=x1&&b<=y1)s.add(b*B+a)}}S=[...s]}
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*B+x,n=lagen(x,y);this.m1[i]=this.m2[i]=0;if(n&&FORMEN[M[n-1]]){this.u1[i]=C[n-1];this.m1[i]=M[n-1];if(n>1&&FORMEN[M[n-2]]){this.u2[i]=C[n-2];this.m2[i]=M[n-2]}}}
    return[x0,y0,x1,y1]}
  neu(k=this.alles()){this.auto([Math.max(0,k[0]-4),Math.max(0,k[1]-4),Math.min(this.B-1,k[2]+4),Math.min(this.H-1,k[3]+4)]);return this.uebergang([Math.max(0,k[0]-4),Math.max(0,k[1]-4),Math.min(this.B-1,k[2]+4),Math.min(this.H-1,k[3]+4)])}

  // ---- Befahrbarkeit
  sperre(){const{B,H,nass}=this,S=new Uint8Array(B*H).fill(3);for(let y=this.rand;y<this.rand+this.spielH;y++)for(let x=this.rand;x<this.rand+this.spielB;x++){const i=y*B+x;if(x>=B-1||y>=H-1)continue;S[i]=this.spanne(i)>=KLIPPE?1:nass[i]+nass[i+1]+nass[i+B]+nass[i+B+1]>=2?2:0}
    for(const b of this.bruecken){const dx=b.b[0]-b.a[0],dy=b.b[1]-b.a[1],l=Math.hypot(dx,dy)||1;for(let t=-1.5;t<=l+1.5;t+=.5)for(let q=-1;q<=1;q+=.5){const x=Math.floor(b.a[0]+dx*t/l-dy/l*q+this.rand),y=Math.floor(b.a[1]+dy*t/l+dx/l*q+this.rand);if(x>=0&&y>=0&&x<B&&y<H)S[y*B+x]=0}}return S}
  flut(x,y,S=this.sperre()){const{B,H}=this,D=new Int32Array(B*H).fill(-1),Q=new Int32Array(B*H);let a=0,e=0;const s=this.i(klemme(Math.floor(x+this.rand),0,B-1),klemme(Math.floor(y+this.rand),0,H-1));let st=s;if(S[s]){st=-1;for(let r=1;r<8&&st<0;r++)for(let dy=-r;dy<=r&&st<0;dy++)for(let dx=-r;dx<=r;dx++){const j=s+dy*B+dx;if(j>=0&&j<S.length&&!S[j]){st=j;break}}if(st<0)return D}
    D[st]=0;Q[e++]=st;while(a<e){const i=Q[a++],d=D[i]+1;for(const j of[i+1,i-1,i+B,i-B])if(j>=0&&j<S.length&&D[j]<0&&!S[j]){D[j]=d;Q[e++]=j}}return D}
  weg(D,x,y){const{B}=this;let i=this.i(Math.floor(x+this.rand),Math.floor(y+this.rand));const P=[];if(D[i]<0)return P;while(D[i]>0){let b=-1;const N=[i+1,i-1,i+B,i-B];if(P.length&1)N.reverse();for(const j of N)if(D[j]===D[i]-1){b=j;break}if(b<0)break;i=b;P.push([i%B-this.rand,(i/B|0)-this.rand])}return P}
  kiWege(){const S=this.sperre(),aus=[];const Q=this.starts;Q.forEach((z,t)=>{const D=this.flut(z.x,z.y,S);Q.forEach((v,f)=>{if(f===t)return;const dx=z.x-v.x,dy=z.y-v.y,l=Math.hypot(dx,dy)||1;
        [['Center',0],['Flank',.3],['Backdoor',-.3]].forEach(([nm,bg])=>{let P=[];if(!bg)P=this.weg(D,v.x,v.y).filter((_,i)=>i%12===11);else{const n=Math.max(2,l/12|0);for(let k=1;k<n;k++){const u=k/n,bo=bg*l*4*u*(1-u),px=v.x+dx*u-dy/l*bo,py=v.y+dy*u+dx/l*bo;let g=null;for(let r=0;r<=10&&!g;r++)for(let oy=-r;oy<=r&&!g;oy++)for(let ox=-r;ox<=r&&!g;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const cx=Math.floor(px+ox+this.rand),cy=Math.floor(py+oy+this.rand);if(cx>=0&&cy>=0&&cx<this.B&&cy<this.H&&D[cy*this.B+cx]>=0)g=[cx-this.rand,cy-this.rand]}if(g)P.push(g)}}
          P.push([z.x,z.y]);aus.push({label:nm+(t+1),von:f,punkte:P})})})});return aus}
  frei(x,y,r){for(const o of this.objekte)if(Math.hypot(o.x-x,o.y-y)<r)return false;return true}

  // ---- Gelände formen; alle geben den veränderten Kasten zurück
  _f(x0,y0,x1,y1,r,f){const k=this.kasten(x0,y0,x1,y1,r);for(let y=k[1];y<=k[3];y++)for(let x=k[0];x<=k[2];x++){const i=y*this.B+x,v=f(x-this.rand,y-this.rand,this.hoehe[i],i);if(v!==undefined)this.hoehe[i]=klemme(v,0,255)}return k}
  ziehen(vor,O,r,form,d){let k=null;for(const[cx,cy]of O){const q=this._f(cx-r,cy-r,cx+r,cy+r,1,(x,y,h,i)=>{const e=Math.hypot(x-cx,y-cy);if(e>=r)return;const t=e/r;let g;if(form==='kegel')g=1-t;else if(form==='plateau'){const s=klemme(Math.abs(d)/20,1.2,r*.8);g=glatt(0,1,klemme((r-e)/s,0,1))}else g=(Math.cos(t*Math.PI)+1)/2;const v=vor[i]+d*g;return Math.abs(v-vor[i])>Math.abs(h-vor[i])||O.length===1?v:h});k=k?[Math.min(k[0],q[0]),Math.min(k[1],q[1]),Math.max(k[2],q[2]),Math.max(k[3],q[3])]:q}return k}
  pinsel(cx,cy,r,art,st,ziel){const A=art==='glaetten'?this.hoehe.slice():null,{B,H}=this;return this._f(cx-r,cy-r,cx+r,cy+r,0,(x,y,h,i)=>{const e=Math.hypot(x-cx,y-cy);if(e>r)return;const g=(Math.cos(e/r*Math.PI)+1)/2;
      if(art==='heben')return h+st*g;if(art==='senken')return h-st*g;if(art==='ebnen')return misch(h,ziel,klemme(g*st*.35,0,1));
      if(art==='rau')return h+this.n(x*.4,y*.4)*st*g*1.6;
      let s=0,n=0;const X=x+this.rand,Y=y+this.rand;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const a=X+dx,b=Y+dy;if(a>=0&&b>=0&&a<B&&b<H){s+=A[b*B+a];n++}}return misch(h,s/n,klemme(g*st*.3,0,1))})}
  /** Fläche insgesamt anheben oder absenken, Rand steil oder befahrbar, Wege als Rampen */
  flaeche(vor,P,o){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}
    const steil=o.rand==='steil',s=Math.max(steil?1.3:3,Math.abs(o.hoehe)/(steil?21:6.5)),nat=o.natur?Math.min(4,Math.hypot(c-a,d-b)*.05):0;let mit=0,n=0;const q=this.kasten(a,b,c,d);if(o.eben){for(let y=q[1];y<=q[3];y+=2)for(let x=q[0];x<=q[2];x+=2)if(inPoly(x-this.rand,y-this.rand,P)){mit+=vor[y*this.B+x];n++}mit/=n||1}
    let k=this._f(a,b,c,d,Math.ceil(nat+s*.5)+1,(x,y,h,i)=>{let e=abstand(x,y,P)*(inPoly(x,y,P)?1:-1);if(nat)e+=this.n(x*.13,y*.13)*nat;e+=s*.5;if(e<=0)return vor[i];const g=steil?klemme(e/s,0,1):glatt(0,1,klemme(e/s,0,1));return misch(vor[i],(o.eben?mit:vor[i])+o.hoehe,g)});
    const W=[];if(steil&&o.wege>0){const l=Math.max(6,Math.abs(o.hoehe)/(o.rampe||5)),U=[];let u=0;for(let i=0;i<P.length;i++){const p=P[i],r=P[(i+1)%P.length],m=Math.hypot(r[0]-p[0],r[1]-p[1]);U.push([u,m,p,r]);u+=m}
      for(let j=0;j<o.wege;j++){const t=((j+.5)/o.wege+(o.dreh||0)/360)%1*u,[u0,m,p,r]=U.find(e=>t<=e[0]+e[1])||U[0],f=(t-u0)/(m||1),x=misch(p[0],r[0],f),y=misch(p[1],r[1],f);let nx=(r[1]-p[1])/(m||1),ny=-(r[0]-p[0])/(m||1);
        // Richtung über ein längeres Randstück mitteln
        const at=(q)=>{q=(q%u+u)%u;const e=U.find(e=>q<=e[0]+e[1])||U[0],g=(q-e[0])/(e[1]||1);return[misch(e[2][0],e[3][0],g),misch(e[2][1],e[3][1],g)]},A=at(t-7),B=at(t+7),L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L>1){nx=(B[1]-A[1])/L;ny=-(B[0]-A[0])/L}if(inPoly(x+nx*2,y+ny*2,P)){nx=-nx;ny=-ny}
        const innen=[x-nx*l*.5,y-ny*l*.5],aussen=[x+nx*l*.5,y+ny*l*.5];W.push([innen,aussen])}
      for(const[i,e]of W){const z=this.rampe(i,e,o.breite||10);k=verein(k,z)}}
    return{k,W}}
  rampe(A,B,br,hA,hB){hA=hA??this.h(...A);hB=hB??this.h(...B);const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,r=br/2;return this._f(Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1]),Math.ceil(r)+3,(x,y,h)=>{const t=(x-A[0])*ux+(y-A[1])*uy,s=Math.abs(-(x-A[0])*uy+(y-A[1])*ux);if(t<-1.5||t>l+1.5||s>r+1.5)return;const g=s<=r?1:1-(s-r)/1.5,e=t<0?1+t/1.5:t>l?1-(t-l)/1.5:1;return misch(h,misch(hA,hB,klemme(t/l,0,1)),klemme(g,0,1)*klemme(e,0,1))})}
  /** Boden entlang eines Wegs so glätten, dass er befahrbar bleibt */
  trasse(P,br,max=6){if(P.length<2)return null;const S=[];for(let i=0;i<P.length;i++)S.push(this.h(...P[i]));const hoch=S.slice();for(let r=0;r<200;r++){let ok=true;for(let i=1;i<S.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])||1,d=S[i]-S[i-1],m=max*l;if(Math.abs(d)>m+.01){const z=(Math.abs(d)-m)/2*Math.sign(d);S[i]-=z;S[i-1]+=z;ok=false}}if(ok)break}
    for(let r=0;r<4;r++)for(let i=1;i<S.length-1;i++)S[i]=(S[i-1]+2*S[i]+S[i+1])/4;if(this._nasszu)for(let i=0;i<S.length;i++)S[i]=Math.max(S[i],this._nasszu);
    const D=new Map(),r=br/2,R=r+3;for(let i=0;i<P.length;i++){const k=this.kasten(P[i][0],P[i][1],P[i][0],P[i][1],Math.ceil(R));for(let y=k[1];y<=k[3];y++)for(let x=k[0];x<=k[2];x++){const e=Math.hypot(x-this.rand-P[i][0],y-this.rand-P[i][1]);if(e>R)continue;const j=y*this.B+x,a=D.get(j);if(!a||e<a[0])D.set(j,[e,S[i]])}}
    let k=null;for(const[j,[e,z]]of D){const x=j%this.B,y=j/this.B|0;this.hoehe[j]=klemme(misch(this.hoehe[j],z,1-glatt(r,R,e)),0,255);k=k?[Math.min(k[0],x),Math.min(k[1],y),Math.max(k[2],x),Math.max(k[3],y)]:[x,y,x,y]}return k}

  // ---- Gewässer anlegen
  see(P,tiefe=14,o={}){const n=P.length;let min=1e9;for(const p of P)min=Math.min(min,this.h(...p));const pegel=klemme(Math.round((o.pegel??min-2)),6,250),z=Math.round(pegel*HS),pg=z/HS;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}
    const k=this._f(a,b,c,d,14,(x,y,h)=>{const e=abstand(x,y,P)*(inPoly(x,y,P)?1:-1);if(e>=0){const g=glatt(0,1,klemme(e/6,0,1));return Math.min(h,pg+1.5-g*tiefe-1.5*klemme(e,0,1))}const m=pg+2,q=-e,st=7;if(h<m)return misch(m,h,glatt(6,13,q));const l=m+q*st;return h>l?l:h});
    const R=versetze(P,1.2);this.wasser.push({art:'see',punkte:R,z,start:0});return k}
  fluss(Q,br,o={}){const P=kurve(Q,1.5);let min=1e9;for(const p of P)if(this.innen(...p,-this.rand+2))min=Math.min(min,this.h(...p));const pegel=klemme(o.pegel??Math.min(min-2,GRUND-3),8,240),z=Math.round(pegel*HS),pg=z/HS,r=br/2,t=o.tiefe||12;
    const F=[];const len=P.length;for(let i=0;i<(o.furten||0);i++)F.push((i+1)/((o.furten||0)+1)*len);const D=new Map(),W=r+16;let k=null;
    for(let i=0;i<len;i++){const q=this.kasten(P[i][0],P[i][1],P[i][0],P[i][1],Math.ceil(W));k=verein(k,q);for(let y=q[1];y<=q[3];y++)for(let x=q[0];x<=q[2];x++){const e=Math.hypot(x-this.rand-P[i][0],y-this.rand-P[i][1]);if(e>W)continue;const j=y*this.B+x,a=D.get(j);if(!a||e<a[0])D.set(j,[e,i])}}
    const fb=(o.furtbreite||9)/1.5/2;for(const[j,[e,i]]of D){const w=r*(1+.18*this.n(P[i][0]*.05,P[i][1]*.05)),h=this.hoehe[j];let v;if(e<w){v=Math.min(h,pg+1-glatt(0,1,klemme((w-e)/(w*.6),0,1))*t)}else{const m=pg+2,l=m+(e-w)*6;v=h<m?misch(m,h,glatt(8,15,e-w)):Math.min(h,l)}
      let f=0;for(const q of F)f=Math.max(f,1-glatt(fb,fb+3,Math.abs(i-q)));if(f>0&&e<w+8)v=misch(v,Math.max(pg+2.4,Math.min(h,pg+2.4+Math.max(0,e-w)*4)),f);this.hoehe[j]=klemme(v,0,255)}
    const L=[],R=[];for(let i=0;i<len;i+=4){const a=P[Math.max(0,i-1)],b=P[Math.min(len-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=r*(1+.18*this.n(P[i][0]*.05,P[i][1]*.05))+1.5;L.push([P[i][0]-dy/l*w,P[i][1]+dx/l*w]);R.push([P[i][0]+dy/l*w,P[i][1]-dx/l*w])}
    this.wasser.push({art:'fluss',punkte:[...L.reverse(),...R],start:L.length-1,z,linie:P.filter((_,i)=>i%4===0)});return k}
  innen(x,y,r=0){return x>=r&&y>=r&&x<=this.spielB-r&&y<=this.spielH-r}
  // ---- Zustand für Rückgängig
  kopie(){return{hoehe:this.hoehe.slice(),tex:this.tex.slice(),fest:this.fest.slice(),objekte:this.objekte.slice(),starts:this.starts.slice(),wege:this.wege.slice(),bruecken:this.bruecken.slice(),wasser:this.wasser.slice(),bahnen:this.bahnen.slice(),plaetze:this.plaetze.slice(),klassen:this.klassen.slice(),thema:this.thema,rolle:this.rolle.slice(),zeit:this.zeit,schnee:this.schnee}}
  setze(k){for(const a of['hoehe','tex','fest'])this[a].set(k[a]);for(const a of['objekte','starts','wege','bruecken','wasser','bahnen','plaetze','klassen','rolle'])this[a]=k[a].slice();this.thema=k.thema;this.zeit=k.zeit;this.schnee=k.schnee;this.rangNeu();this.wasserNeu()}
}
export function verein(a,b){return!a?b:!b?a:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]}
export function inPoly(x,y,P){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
export function abstand(x,y,P,offen){let m=1e9;for(let i=0,j=offen?-1:P.length-1;i<P.length;j=i++){if(j<0)continue;const a=P[j],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?klemme(((x-a[0])*dx+(y-a[1])*dy)/l,0,1):0,q=(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2;if(q<m)m=q}return Math.sqrt(m)}
export function flaechenmass(P){let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++)s+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return s/2}
export function versetze(P,d){const s=flaechenmass(P)>0?1:-1,n=P.length;return P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[p[0]+dy/l*d*s,p[1]-dx/l*d*s]})}
export function kurve(Q,s=1){if(Q.length<3){const[a,b]=Q,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/s));return Array.from({length:n+1},(_,i)=>[misch(a[0],b[0],i/n),misch(a[1],b[1],i/n)])}
  const o=[];for(let i=0;i+1<Q.length;i++){const p=Q[Math.max(0,i-1)],a=Q[i],b=Q[i+1],q=Q[Math.min(Q.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/s));for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t2+(3*a[k]-p[k]-3*b[k]+q[k])*t3)))}}o.push(Q[Q.length-1]);return o}
export function klecks(x,y,r,saat){const n=rauschen(saat),m=Math.max(14,Math.min(48,Math.round(r*2)));return Array.from({length:m},(_,i)=>{const w=i/m*Math.PI*2,q=r*(1+.42*n.fbm(Math.cos(w)*1.3+5,Math.sin(w)*1.3+5,2));return[x+Math.cos(w)*q,y+Math.sin(w)*q]})}
