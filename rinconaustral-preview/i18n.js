(()=> {
const rows=window.RINCON_I18N||[], dictionaries={en:new Map(),pt:new Map()}, reverse=new Map();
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
selectors.forEach(el=>el.addEventListener('change',()=>apply(el.value)));apply(lang);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','placeholder']});
})();