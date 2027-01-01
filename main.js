// Kartenbauer – Hauptprozess: Fenster, Ordnersuche, Dateizugriff
const {app,BrowserWindow,ipcMain,dialog,shell,net}=require('electron');
const orte=require('./orte.js');
const fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const P=(...a)=>path.join(...a);
let win,erlaubtSchliessen=false;
const cfgDatei=()=>P(app.getPath('userData'),'einstellungen.json');
let cfg={};
const ladeCfg=()=>{try{cfg=JSON.parse(fs.readFileSync(cfgDatei(),'utf8'))}catch{cfg={}}};
const speichereCfg=()=>{try{fs.mkdirSync(path.dirname(cfgDatei()),{recursive:true});fs.writeFileSync(cfgDatei(),JSON.stringify(cfg,null,1))}catch{}};
const ist=(p)=>{try{return fs.existsSync(p)}catch{return false}};
const ordner=(p)=>{try{return fs.readdirSync(p,{withFileTypes:true})}catch{return[]}};
const finde=(p,n)=>{const t=ordner(p).find(e=>e.name.toLowerCase()===n.toLowerCase());return t?P(p,t.name):null};
const istSpiel=(p)=>!!p&&!!finde(p,'INIZH.big')&&!!finde(p,'W3DZH.big');

function reg(schluessel,wert){return new Promise(r=>{if(process.platform!=='win32')return r(null);
  execFile('reg',['query',schluessel,'/v',wert],{windowsHide:true,timeout:4000},(e,o)=>{const m=!e&&/REG_\w+\s+(.+)/.exec(o);r(m?m[1].trim():null)})})}
const RK=['HKLM\\SOFTWARE\\WOW6432Node','HKLM\\SOFTWARE','HKCU\\SOFTWARE'].map(b=>b+'\\Electronic Arts\\EA Games\\Command and Conquer Generals Zero Hour');
const RG=['HKLM\\SOFTWARE\\WOW6432Node','HKLM\\SOFTWARE','HKCU\\SOFTWARE'].map(b=>b+'\\Electronic Arts\\EA Games\\Generals');
async function regErste(S,w){for(const k of S){const v=await reg(k,w);if(v)return v}return null}

async function sucheSpiel(){
  const K=[cfg.spiel,process.env.KB_SPIEL,await regErste(RK,'InstallPath')];
  for(const l of 'CDEFGH')for(const n of['Games\\Command and Conquer Generals Zero Hour','Games\\Command & Conquer Generals Zero Hour','Program Files (x86)\\Steam\\steamapps\\common\\Command & Conquer Generals - Zero Hour','SteamLibrary\\steamapps\\common\\Command & Conquer Generals - Zero Hour','Program Files (x86)\\EA Games\\Command & Conquer Generals Zero Hour','Program Files (x86)\\Origin Games\\Command and Conquer Generals Zero Hour\\Command and Conquer Generals Zero Hour','Program Files\\EA Games\\Command and Conquer Generals Zero Hour\\Command and Conquer Generals Zero Hour'])K.push(l+':\\'+n);
  return K.find(istSpiel)||null}
async function sucheDaten(){
  if(cfg.daten&&ist(cfg.daten))return cfg.daten;
  if(process.env.KB_DATEN)return process.env.KB_DATEN;
  const blatt=await regErste(RK,'UserDataLeafName');
  const wurzeln=[app.getPath('documents'),process.env.LOCALAPPDATA].filter(Boolean),K=[];
  for(const w of wurzeln){if(blatt)K.push(P(w,blatt));K.push(P(w,'Command and Conquer Generals Zero Hour Data'));
    for(const e of ordner(w))if(e.isDirectory()&&/(zero hour|stunde null)/i.test(e.name))K.push(P(w,e.name))}
  alleDaten=[...new Set(K.filter(ist))];
  return K.find(p=>ist(P(p,'generals-modernized')))||K.find(p=>ist(P(p,'Options.ini')))||K.find(ist)||P(wurzeln[0],blatt||'Command and Conquer Generals Zero Hour Data')}
let alleDaten=[],datenOrdner=null;
/** Mods und ihre Profile: unter Windows in %LOCALAPPDATA%\\GeneralsModernized, sonst neben den Spieldaten (ModManager.cpp, startup) */
function modWurzeln(daten){const l=process.env.KB_LOCAL||(process.platform==='win32'&&process.env.LOCALAPPDATA)||null;return[l&&P(l,'GeneralsModernized'),daten&&P(daten,'generals-modernized')].filter(p=>p&&ist(p))}

function bigsIn(p){return ordner(p).filter(e=>/\.(big|gib)$/i.test(e.name)&&!/^(audio|speech|music|gensec|movie)/i.test(e.name)).map(e=>P(p,e.name)).sort()}
async function mods(daten){const aus=[];
  for(const w of modWurzeln(daten)){let t='';try{t=fs.readFileSync(P(w,'Mods.ini'),'utf8')}catch{}
    const aktiv=(/^ActiveMod=(\w*)/m.exec(t)||[])[1]||'';
    for(const m of t.matchAll(/^Mod=(\w+)\s+\w+\s+(\d)\s+"((?:[^"\\]|\\.)*)"/gm)){const o=P(w,'mods',m[1]);if(m[2]!=='0'&&ist(o)&&!aus.some(a=>a.id===m[1]))aus.push({id:m[1],name:m[3],ordner:o,aktiv:m[1]===aktiv,bigs:bigsIn(o),profil:ist(P(w,'profiles',m[1]))})}}
  return aus}
/** alle Kartenordner: Spiel ohne Mod zuerst, dann jedes Mod-Profil. Wird bei jedem Zugriff neu gelesen, weil Profile erst beim ersten Start einer Mod entstehen */
function kartenOrdner(daten=datenOrdner){if(!daten)return[];const L=[P(daten,'Maps'),...alleDaten.map(d=>P(d,'Maps'))];for(const w of modWurzeln(daten))for(const e of ordner(P(w,'profiles')))if(e.isDirectory())L.push(P(w,'profiles',e.name,'Maps'));return[...new Set(L)]}
const UML={'ä':'ae','ö':'oe','ü':'ue','Ä':'Ae','Ö':'Oe','Ü':'Ue','ß':'ss','ł':'l','Ł':'L','ø':'o','Ø':'O','đ':'d','Đ':'D','æ':'ae','Æ':'Ae','œ':'oe','ı':'i','þ':'th','ð':'d'};
/** Ordner- und Dateiname ohne Umlaute: das Spiel liest Pfade in der Windows-Codepage und zeigt sie sonst verstümmelt */
const dateiname=n=>sauber(sauber(n.normalize('NFC')).replace(/[^\x20-\x7e]/g,c=>UML[c]??c.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/[^\x20-\x7e]/g,'_').replace(/[%;]/g,'_'))||'Karte';
const beiwerkVon=p=>{try{return JSON.parse(fs.readFileSync(P(p,'kartenbauer.json'),'utf8'))}catch{return null}};
/** Karten aus früheren Versionen: Namen mit Umlauten umstellen und in Mod-Profile nachtragen */
function abgleich(daten){const O=kartenOrdner(daten),haupt=O[0];let neu=0;
  for(const o of O)for(const e of ordner(o)){if(!e.isDirectory())continue;const a=P(o,e.name),n=dateiname(e.name);if(n===e.name||!ist(P(a,'kartenbauer.json'))||ist(P(o,n)))continue;
    try{const b=beiwerkVon(a);fs.renameSync(a,P(o,n));for(const x of['.map','.tga'])if(ist(P(o,n,e.name+x)))fs.renameSync(P(o,n,e.name+x),P(o,n,n+x));if(b&&!b.name){b.name=e.name.normalize('NFC');fs.writeFileSync(P(o,n,'kartenbauer.json'),JSON.stringify(b))}}catch{}}
  for(const e of ordner(haupt)){const q=P(haupt,e.name),k=P(q,e.name+'.map');if(!e.isDirectory()||!ist(P(q,'kartenbauer.json'))||!ist(k))continue;const z=fs.statSync(k).mtimeMs;
    for(const o of O.slice(1)){const a=P(o,e.name),d=P(a,e.name+'.map');try{if(ist(d)&&(!ist(P(a,'kartenbauer.json'))||fs.statSync(d).mtimeMs>=z-2000))continue;fs.mkdirSync(a,{recursive:true});for(const f of ordner(q))if(f.isFile())fs.copyFileSync(P(q,f.name),P(a,f.name));neu++}catch{}}}
  return neu}

async function umgebung(){
  const spiel=await sucheSpiel(),daten=await sucheDaten();datenOrdner=daten;let basis=[];
  if(spiel){let g=finde(spiel,'ZH_Generals')||await regErste(RG,'InstallPath');
    const nachbar=[g,P(spiel,'..','Command and Conquer Generals'),P(spiel,'..','Command & Conquer Generals'),P(spiel,'..')].find(p=>p&&finde(p,'W3D.big')&&finde(p,'Textures.big'));
    if(nachbar)basis=bigsIn(nachbar);basis=basis.concat(bigsIn(spiel).filter(b=>!basis.includes(b)))}
  return{spiel,daten,bigs:basis,mods:daten?await mods(daten):[],nachgetragen:daten?abgleich(daten):0,kartenOrdner:kartenOrdner(daten),cfg,version:app.getVersion()}}

const offen=new Map();
function fd(p){let h=offen.get(p);if(h===undefined){h=fs.openSync(p,'r');offen.set(p,h)}return h}
ipcMain.handle('umgebung',umgebung);
ipcMain.handle('cfg',(_,n)=>{Object.assign(cfg,n);speichereCfg()});
ipcMain.handle('big',(_,p)=>{const h=fd(p),k=Buffer.alloc(16);fs.readSync(h,k,0,16,0);if(k.toString('latin1',0,3)!=='BIG')return[];
  const n=k.readUInt32BE(8),g=fs.fstatSync(h).size;let l=Math.min(g,Math.max(k.readUInt32BE(12)+65536,n*300));const b=Buffer.alloc(l);fs.readSync(h,b,0,l,0);
  const L=[];let q=16;for(let i=0;i<n;i++){const a=b.readUInt32BE(q),s=b.readUInt32BE(q+4);let e=b.indexOf(0,q+8);if(e<0)break;L.push([b.toString('latin1',q+8,e),a,s]);q=e+1}return L});
ipcMain.handle('lies',(_,p,o,l)=>{const b=Buffer.alloc(l);fs.readSync(fd(p),b,0,l,o);return b});
ipcMain.handle('datei',(_,p)=>fs.readFileSync(p));
ipcMain.handle('waehleOrdner',async(_,art)=>{const r=await dialog.showOpenDialog(win,{title:art==='spiel'?'Spielordner von Zero Hour wählen (dort liegt INIZH.big)':'Datenordner wählen (Dokumente\\Command and Conquer Generals Zero Hour Data)',properties:['openDirectory'],defaultPath:cfg[art]});
  if(r.canceled)return{abbruch:true};const p=r.filePaths[0];if(art==='spiel'&&!istSpiel(p))return{fehler:'In diesem Ordner liegt keine INIZH.big. Bitte den Ordner wählen, in dem die EXE von Zero Hour liegt.'};cfg[art]=p;speichereCfg();return{ok:p}});
// ---- Karten
const sauber=(n)=>n.replace(/[<>:"/\\|?*\x00-\x1f]/g,'').replace(/[. ]+$/,'').trim().slice(0,60);
ipcMain.handle('kartenListe',async(_)=>{const O=kartenOrdner(),m=new Map();for(const o of O)for(const e of ordner(o)){if(!e.isDirectory())continue;const k=P(o,e.name,e.name+'.map');if(!ist(k)||m.has(e.name.toLowerCase()))continue;
  m.set(e.name.toLowerCase(),{name:beiwerkVon(P(o,e.name))?.name||e.name,pfad:k,zeit:fs.statSync(k).mtimeMs,eigen:ist(P(o,e.name,'kartenbauer.json')),bild:[e.name+'.tga'].map(x=>P(o,e.name,x)).find(ist)||null})}return[...m.values()].sort((a,b)=>b.zeit-a.zeit)});
ipcMain.handle('gibtEs',(_,O,n)=>{n=dateiname(n);return kartenOrdner().some(o=>ist(P(o,n,n+'.map'))&&!ist(P(o,n,'kartenbauer.json')))});
ipcMain.handle('speichereKarte',async(_,O,name,dateien)=>{const titel=sauber(name);if(!titel)throw new Error('Der Kartenname ist leer.');const n=dateiname(name),aus=[],M=await mods(datenOrdner);
  for(const o of kartenOrdner()){const z=P(o,n);fs.mkdirSync(z,{recursive:true});for(const[d,inh]of Object.entries(dateien)){const f=P(z,d.replace('$',n)),t=f+'.neu';fs.writeFileSync(t,Buffer.from(inh));fs.renameSync(t,f)}aus.push(z);
    if(n!==titel&&ist(P(o,titel,'kartenbauer.json')))await shell.trashItem(P(o,titel)).catch(()=>{})}
  return{name:titel,ordner:aus,mit:M.filter(m=>m.profil).map(m=>m.name),ohne:M.filter(m=>!m.profil).map(m=>m.name)}});
ipcMain.handle('dateiname',(_,n)=>dateiname(n));
ipcMain.handle('loescheKarte',async(_,O,name)=>{const n=dateiname(name);let z=0;for(const o of kartenOrdner()){const p=P(o,n);if(ist(P(p,'kartenbauer.json'))){await shell.trashItem(p);z++}}return z});
const siD=()=>P(app.getPath('userData'),'sicherung.bin');
ipcMain.handle('sichere',(_,d)=>{if(!d){try{fs.unlinkSync(siD())}catch{}return}fs.writeFileSync(siD(),require('v8').serialize({name:d.name,gespeichert:d.gespeichert,map:Buffer.from(d.map),bei:Buffer.from(d.bei)}))});
ipcMain.handle('sicherung',()=>{try{return require('v8').deserialize(fs.readFileSync(siD()))}catch{return null}});
ipcMain.handle('zeigeOrdner',(_,p)=>shell.openPath(p));
ipcMain.handle('oeffneDatei',async()=>{const r=await dialog.showOpenDialog(win,{title:'Karte öffnen',filters:[{name:'Zero-Hour-Karte',extensions:['map']}],properties:['openFile']});return r.canceled?null:r.filePaths[0]});
ipcMain.handle('exportiere',async(_,name,inh)=>{const r=await dialog.showSaveDialog(win,{title:'Karte als ZIP weitergeben',defaultPath:dateiname(name)+'.zip',filters:[{name:'ZIP',extensions:['zip']}]});if(r.canceled)return null;fs.writeFileSync(r.filePath,Buffer.from(inh));return r.filePath});
ipcMain.handle('orte',(_,t)=>orte.suche(t));
// Ohne IPC-Hülle, damit die Meldung ohne technischen Vorspann ankommt
ipcMain.handle('geo',async(_,o)=>{try{return{d:await orte.geo(o,app.getPath('userData'),(u,p)=>net.fetch(u,p),app.getVersion())}}catch(e){return{fehler:e.message}}});
ipcMain.handle('osm',()=>shell.openExternal('https://www.openstreetmap.org/copyright'));
ipcMain.handle('schliessen',()=>{erlaubtSchliessen=true;win.close()});
ipcMain.handle('testbild',async(_,p)=>{const i=await win.webContents.capturePage();fs.writeFileSync(p,i.toPNG())});

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu');
if(process.env.KB_TEST){app.commandLine.appendSwitch('use-gl','angle');app.commandLine.appendSwitch('use-angle','swiftshader');app.commandLine.appendSwitch('enable-unsafe-swiftshader')}
if(!app.requestSingleInstanceLock()&&!process.env.KB_TEST)app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(()=>{ladeCfg();
  win=new BrowserWindow({width:cfg.breite||1600,height:cfg.hoehe||950,minWidth:1100,minHeight:680,backgroundColor:'#15181a',show:false,autoHideMenuBar:true,title:'Kartenbauer',icon:P(__dirname,'icon.png'),webPreferences:{preload:P(__dirname,'preload.js'),contextIsolation:true,sandbox:true,backgroundThrottling:false}});
  win.removeMenu();if(cfg.max)win.maximize();win.once('ready-to-show',()=>win.show());win.loadFile(P(__dirname,'dist','index.html'));
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F12')win.webContents.toggleDevTools();if(i.type==='keyDown'&&i.key==='F11')win.setFullScreen(!win.isFullScreen())});
  win.on('close',(e)=>{const b=win.getNormalBounds();Object.assign(cfg,{breite:b.width,hoehe:b.height,max:win.isMaximized()});speichereCfg();if(!erlaubtSchliessen){e.preventDefault();win.webContents.send('schliessen?')}});
  if(process.env.KB_TEST)win.webContents.on('console-message',(e)=>console.log('[seite]',e.message))});
app.on('window-all-closed',()=>app.quit());
