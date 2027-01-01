const {contextBridge,ipcRenderer}=require('electron');
const K=['umgebung','cfg','big','lies','datei','waehleOrdner','kartenListe','gibtEs','speichereKarte','loescheKarte','zeigeOrdner','sichere','sicherung','oeffneDatei','exportiere','schliessen','testbild','orte','geo','osm','dateiname'];
contextBridge.exposeInMainWorld('kern',{...Object.fromEntries(K.map(k=>[k,(...a)=>ipcRenderer.invoke(k,...a)])),beiSchliessen:(f)=>ipcRenderer.on('schliessen?',()=>f())});
