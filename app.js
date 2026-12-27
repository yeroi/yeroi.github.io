function safeGet(k){try{return localStorage.getItem(k)}catch{return null}} function safeSet(k,v){try{localStorage.setItem(k,v)}catch{}}
const user='yeroi', $=id=>document.getElementById(id);let lang=safeGet('portfolio-language')||((navigator.languages?.[0]||navigator.language||'en').toLowerCase().startsWith('es')?'es':'en'),profile=null,repos=[],loaded=false,error=false;
const words={es:{projects:'Proyectos',skills:'Skills',intro:'Creando proyectos, herramientas y experimentos.',explore:'Ver proyectos',featured:'Proyectos destacados',repositories:'Repositorios de GitHub',skillNote:'Lenguajes detectados en mis repositorios públicos. No representan niveles de dominio.',search:'Buscar repositorios',loading:'Cargando GitHub…',error:'GitHub no está disponible ahora. Visita mi perfil.',empty:'No hay resultados.',followers:'seguidores',public:'repositorios públicos',soon:'En desarrollo / anunciado',view:'Ver repositorio ↗',unknown:'Sin descripción',pending:'Detalles por confirmar'},en:{projects:'Projects',skills:'Skills',intro:'Building projects, tools and experiments.',explore:'Explore projects',featured:'Featured projects',repositories:'GitHub repositories',skillNote:'Languages detected in my public repositories. These do not represent proficiency levels.',search:'Search repositories',loading:'Loading GitHub…',error:'GitHub is unavailable right now. Visit my profile.',empty:'No results.',followers:'followers',public:'public repositories',soon:'In development / announced',view:'View repository ↗',unknown:'No description',pending:'Details to be confirmed'}};
const hidden=/^(mcc(?:$|[-_])|yeroi\.github\.io$|amegosegalo$|modsita$|garten-of-craftban$)/i;
const isSlendy=r=>/slendytubbies/i.test(r.name);
const isTool=r=>/pkg.*sign|sign.*pkg/i.test(r.name);
const isCalc=r=>/esp32.*calc|calc.*esp32/i.test(r.name);
// Copia de respaldo: los ports se ven aunque la API de GitHub falle
const ports=['1-Classic','1-Beta-V2','1-Anniversary','2','3-Campaign','3-Multiplayer','3-Apocalypse'].map(v=>({name:`Slendytubbies-${v}-PS3`,description:'PlayStation 3 · Windows x64 · Unity 5.4.0b3',language:'C#',html_url:`https://github.com/yeroi/Slendytubbies-${v}-PS3`}));
const pretty=n=>n.replace(/-PS3$/,'').replace(/-/g,' ').replace(/Slendytubbies (\d)/,'Slendytubbies $1 ·').replace(/ ·$/,'');
const T=(es,en)=>lang==='es'?es:en;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}
function tile(name,desc,meta,url,folder){const n=el(url?'a':'article',null,folder?'tile folder':'tile');if(url){n.href=url;if(!folder){n.target='_blank';n.rel='noopener noreferrer'}}n.append(el('h3',name),el('p',desc),el('span',meta,'meta'));return n}
function all(){const map=new Map(ports.map(r=>[r.name.toLowerCase(),r]));repos.forEach(r=>map.set(r.name.toLowerCase(),r));return [...map.values()].filter(r=>!hidden.test(r.name))}
const repoTile=r=>tile(isSlendy(r)?pretty(r.name):r.name,r.description||words[lang].unknown,r.language||'—',r.html_url);
function folder(id,title,count,children){const d=el('details',null,'project-group');d.id=id;d.open=!!$(id)?.open;const s=el('summary',title);s.append(el('span',String(count),'count'));d.append(s,...children);return d}
function grid(items){const g=el('div',null,'grid');g.append(...items);if(!items.length)g.append(el('p',loaded||error?words[lang].empty:words[lang].loading,'muted'));return g}
let current='';
function render(){const t=words[lang];document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t[n.dataset.t]);$('language').textContent=lang==='es'?'EN':'ES';$('back').textContent=T('← Volver','← Back');
if(profile){const name=profile.name||profile.login;$('name').textContent=$('brand').textContent=name;$('avatar').src=profile.avatar_url;$('bio').textContent=profile.bio||t.intro;$('location').textContent=profile.location||'';$('stats').textContent=`${profile.followers} ${t.followers} · ${profile.public_repos} ${t.public}`}
const list=all(),counts={};list.forEach(r=>{if(r.language)counts[r.language]=(counts[r.language]||0)+1});$('languages').replaceChildren(...Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([l,c])=>el('span',`${l} · ${c}`,'chip')));
const order=r=>ports.findIndex(p=>p.name===r.name),slendy=list.filter(isSlendy).sort((a,b)=>order(a)-order(b)),tools=list.filter(isTool).map(repoTile),others=list.filter(r=>!isSlendy(r)&&!isTool(r)&&!isCalc(r)).sort((a,b)=>a.name.localeCompare(b.name));
if(!list.some(r=>isTool(r)&&/sign/i.test(r.name)))tools.unshift(tile('PKG Signer',T('Firma PKG de desarrollo para PS3 con HEN (Windows).','Signs development PKGs for PS3 HEN (Windows).'),T('En desarrollo','In development')));
$('explorer').replaceChildren(
folder('f-ps3',T('Ports de PS3','PS3 ports'),1,[folder('f-slendy',T('Ports Slendytubbies','Slendytubbies ports'),slendy.length,[grid(slendy.map(repoTile))])]),
folder('f-personal',T('Proyectos personales','Personal projects'),1,[grid([tile('ESP32 Calculator',T('Calculadora en desarrollo para ESP32, programada en MicroPython.','Calculator for ESP32, currently in development using MicroPython.'),T('MicroPython · En desarrollo','MicroPython · In development'),list.find(isCalc)?.html_url||'https://github.com/yeroi/esp32-calculadora')])]),
folder('f-tools',T('Herramientas','Tools'),tools.length,[grid(tools)]),
folder('f-others',T('Otros','Other projects'),others.length,[grid(others.map(repoTile))]));
$('status').textContent=error?t.error:''}
function route(){const hash=location.hash.slice(1),inside=hash.startsWith('projects'),was=current.startsWith('projects');$('home-view').hidden=inside;$('projects-view').hidden=!inside;
const view=inside?$('projects-view'):$('home-view');view.classList.remove('from-right','from-left');
if(inside!==was){if(current){void view.offsetWidth;view.classList.add(inside?'from-right':'from-left')}
if(inside){document.querySelectorAll('#explorer details').forEach(d=>d.open=false);scrollTo({top:0,behavior:'instant'});if(current)$('folder-title').focus({preventScroll:true})}
else $(hash)?.scrollIntoView()}
current=hash||'home'}
async function api(path){const r=await fetch('https://api.github.com'+path,{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error(r.status);return r.json()}
async function init(){try{const cached=JSON.parse(localStorage.getItem('yeroi-data')||'null');if(cached){profile=cached.profile;repos=cached.repos;render()}}catch{}try{profile=await api('/users/'+user);render();let all=[];for(let page=1;;page++){const batch=await api(`/users/${user}/repos?per_page=100&page=${page}&sort=updated`);all.push(...batch);if(batch.length<100)break}repos=all;loaded=true;try{localStorage.setItem('yeroi-data',JSON.stringify({profile,repos}))}catch{}}catch{error=true}render()}
$('language').onclick=()=>{lang=lang==='es'?'en':'es';safeSet('portfolio-language',lang);render()};addEventListener('hashchange',route);$('year').textContent=new Date().getFullYear();render();route();init();
