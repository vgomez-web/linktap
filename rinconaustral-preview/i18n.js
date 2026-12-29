(()=> {
const distanceRows=[
['Distancias desde nuestras cabañas','Distances from our cabins','Distâncias a partir dos nossos chalés'],
['Ensenada (plaza cívica)','Ensenada (civic square)','Ensenada (praça cívica)'],
['Saltos del Petrohué','Petrohué Waterfalls','Saltos do Petrohué'],
['Volcán Osorno (centro de esquí)','Osorno Volcano (ski center)','Vulcão Osorno (centro de esqui)'],
['4,1 km','4.1 km','4,1 km'],['14,8 km','14.8 km','14,8 km'],['19,3 km','19.3 km','19,3 km'],
['Distancias aproximadas por carretera.','Approximate driving distances.','Distâncias aproximadas por estrada.']
];
const locationCopy=document.querySelector('#ubicacion .location-copy');
if(locationCopy&&!document.getElementById('rincon-distance-card')){
const style=document.createElement('style');
style.textContent='#rincon-distance-card{width:100%;padding:16px 17px;background:#123b55;color:#fff;border-radius:12px;box-sizing:border-box;display:grid;gap:10px;box-shadow:0 6px 18px #123b5526}#rincon-distance-card h4{font:700 14px/1.4 system-ui;margin:0;color:inherit}#rincon-distance-card dl{display:grid;gap:8px;margin:0}#rincon-distance-card dl>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;border-bottom:1px solid #ffffff28;padding:0 0 8px}#rincon-distance-card dt,#rincon-distance-card dd{margin:0;font:500 13px/1.45 system-ui}#rincon-distance-card dd{font-weight:750;white-space:nowrap;font-variant-numeric:tabular-nums}#rincon-distance-card small{color:#d8e6ef;font-size:11px}';
document.head.append(style);
const card=document.createElement('section');card.id='rincon-distance-card';card.setAttribute('aria-labelledby','rincon-distance-title');
card.innerHTML='<h4 id="rincon-distance-title">Distancias desde nuestras cabañas</h4><dl><div><dt>Ensenada (plaza cívica)</dt><dd>4,1 km</dd></div><div><dt>Saltos del Petrohué</dt><dd>14,8 km</dd></div><div><dt>Volcán Osorno (centro de esquí)</dt><dd>19,3 km</dd></div></dl><small>Distancias aproximadas por carretera.</small>';
const anchor=locationCopy.querySelector('.location-places');if(anchor)anchor.after(card);else locationCopy.append(card);
}
const mapRows=[
['Lago Llanquihue','Llanquihue Lake','Lago Llanquihue'],
['Volcán Osorno','Osorno Volcano','Vulcão Osorno'],
['Ensenada','Ensenada','Ensenada'],
['Hacia Petrohué →','Toward Petrohué →','Sentido Petrohué →'],
['Mapa ilustrativo de Cabañas Rincón Austral','Illustrated map of Rincón Austral Cabins','Mapa ilustrado dos chalés Rincón Austral'],
['Mapa ilustrativo, no está a escala.','Illustrated map, not to scale.','Mapa ilustrativo, sem escala.'],
['Consulta Google Maps para conocer la ubicación exacta.','See Google Maps for the exact location.','Consulte o Google Maps para ver a localização exata.']
];
const mapHost=document.querySelector('#ubicacion .location-map');
if(mapHost&&!document.getElementById('rincon-illustrated-map')){
const mapStyle=document.createElement('style');
mapStyle.textContent='#ubicacion .location-map:has(#rincon-illustrated-map:not([hidden])){align-self:center;background:#102c24}#rincon-illustrated-map{position:relative;width:100%;aspect-ratio:1672/941;overflow:hidden;margin:0;isolation:isolate;container-type:inline-size}#rincon-illustrated-map img{display:block;width:100%;height:100%;object-fit:contain}#rincon-illustrated-map .map-label{position:absolute;z-index:1;transform:translate(-50%,-50%);font:700 clamp(8px,2.3cqw,17px)/1.15 system-ui,sans-serif;text-align:center;color:#fff;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 5px #000;padding:3px 6px;border-radius:5px;background:#102c2466}#rincon-illustrated-map .lake{left:24%;top:24%;background:#102c2433}#rincon-illustrated-map .volcano{left:88%;top:19%}#rincon-illustrated-map .ensenada{left:59%;top:43%}#rincon-illustrated-map .petrohue{right:1%;top:31%;transform:translateY(-50%);font-size:clamp(8px,1.95cqw,15px)}@media(max-width:540px){#ubicacion .location-map .map-caption{font-size:10px;padding:8px 12px}#rincon-illustrated-map .map-label{padding:2px 3px}}';
document.head.append(mapStyle);
const figure=document.createElement('figure');figure.id='rincon-illustrated-map';figure.hidden=true;
figure.innerHTML='<img width="1672" height="941" decoding="async" alt="Mapa ilustrativo de Cabañas Rincón Austral"><span class="map-label lake">Lago Llanquihue</span><span class="map-label volcano">Volcán Osorno</span><span class="map-label ensenada">Ensenada</span><span class="map-label petrohue">Hacia Petrohué →</span>';
const oldFrame=mapHost.querySelector('iframe'),caption=mapHost.querySelector('.map-caption'),note=locationCopy?.querySelector('small:not(#rincon-distance-card small)');
mapHost.prepend(figure);
const image=figure.querySelector('img');
image.addEventListener('load',()=>{figure.hidden=false;if(oldFrame)oldFrame.hidden=true;if(caption)caption.textContent='Mapa ilustrativo, no está a escala.';if(note)note.textContent='Consulta Google Maps para conocer la ubicación exacta.'},{once:true});
image.addEventListener('error',()=>{figure.remove()},{once:true});
image.src='assets/mapa-rincon-austral.webp';
}
const rows=[...(window.RINCON_I18N||[]),...distanceRows,...mapRows], dictionaries={en:new Map(),pt:new Map()}, reverse=new Map();
for(const [es,en,pt] of rows){dictionaries.en.set(es,en);dictionaries.pt.set(es,pt);if(en!==es&&!reverse.has(en))reverse.set(en,es);if(pt!==es&&!reverse.has(pt))reverse.set(pt,es)}
const saved=new WeakMap(), attrsSaved=new WeakMap();let lang='es';try{const v=localStorage.getItem('rincon-language');if(['es','en','pt'].includes(v))lang=v}catch{}
function translate(v){if(lang==='es')return v;const d=dictionaries[lang];if(d.has(v))return d.get(v);if(!v)return v;
if(v.includes('\n'))return v.split('\n').map(translate).join('\n');
if(v.includes(' · '))return v.split(' · ').map(translate).join(' · ');
const exact=v.match(/^(\d+) (vistas|personas)$/);if(exact)return exact[1]+' '+(exact[2]==='vistas'?(lang==='en'?'views':'vistas'):(lang==='en'?'guests':'pessoas'));
const prefix=[['Foto: ', 'Photo: ','Foto: '],['Fuente: ','Source: ','Fonte: '],['Ver ','View ','Ver '],['Explorar ','Explore ','Explorar '],['Llegada: ','Check-in: ','Chegada: '],['Salida: ','Check-out: ','Saída: ']];
for(const [a,b,c] of prefix)if(v.startsWith(a))return (lang==='en'?b:c)+translate(v.slice(a.length));
if(v==='hasta 4 personas'||v==='hasta 7 personas')return (lang==='en'?'up to ':'até ')+v.match(/\d+/)[0]+(lang==='en'?' guests':' pessoas');
if(v==='exterior')return 'exterior';if(v==='fachada')return lang==='en'?'exterior':'fachada';if(v==='interior')return 'interior';
if(v==='tocar para pausar')return lang==='en'?'tap to pause':'toque para pausar';if(v==='tocar para reanudar')return lang==='en'?'tap to resume':'toque para retomar';
return v;}
function original(v){return dictionaries.en.has(v)?v:reverse.get(v)||v}
function process(n){if(n.nodeType!==3||!n.parentElement||n.parentElement.closest('script,style,svg,[data-language-selector]'))return;const current=n.nodeValue,old=saved.get(n);if(!old||current!==old.last){const trimmed=current.trim();if(!trimmed)return;const leading=current.match(/^\s*/)[0],trailing=current.match(/\s*$/)[0];saved.set(n,{src:original(trimmed),leading,trailing,last:current})}const state=saved.get(n);if(!state)return;const next=state.leading+translate(state.src)+state.trailing;state.last=next;if(next!==current)n.nodeValue=next}
function attributes(el){if(el.closest('[data-language-selector],script,style,svg'))return;for(const key of ['alt','title','aria-label','placeholder']){if(!el.hasAttribute(key))continue;let current=el.getAttribute(key);let obj=attrsSaved.get(el);if(!obj){obj={};attrsSaved.set(el,obj)}let a=obj[key];if(!a||current!==a.last)a=obj[key]={src:original(current),last:current};const next=translate(a.src);a.last=next;if(next!==current)el.setAttribute(key,next)}}
function scan(root){if(root.nodeType===3){process(root);return}if(root.nodeType!==1)return;if(root.matches('script,style,svg,[data-language-selector]'))return;attributes(root);root.querySelectorAll('[alt],[title],[aria-label],[placeholder]').forEach(attributes);const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode())process(n)}
const selectors=[...document.querySelectorAll('[data-language-selector] select')];document.querySelectorAll('#cabin option').forEach(o=>{if(!o.hasAttribute('value'))o.value=o.textContent});
const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')process(r.target);else if(r.type==='attributes')attributes(r.target);else r.addedNodes.forEach(scan)}});
function apply(next){lang=next;try{localStorage.setItem('rincon-language',lang)}catch{}document.documentElement.lang=lang==='pt'?'pt-BR':lang==='es'?'es-CL':'en';selectors.forEach(s=>s.value=lang);scan(document.body);document.title=translate('Rincón Austral · Cabañas en Ensenada');}
selectors.forEach(el=>{const pt=el.querySelector('option[value="pt"]');if(pt)pt.textContent='PT-BR';el.addEventListener('change',()=>apply(el.value));});apply(lang);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','placeholder']});
})();