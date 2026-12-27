const user='yeroi', $=id=>document.getElementById(id);let lang=localStorage.getItem('portfolio-language')||((navigator.languages?.[0]||navigator.language||'en').toLowerCase().startsWith('es')?'es':'en'),profile=null,repos=[],loaded=false,error=false;
const words={es:{projects:'Proyectos',skills:'Skills',intro:'Creando proyectos, herramientas y experimentos.',explore:'Ver proyectos',featured:'Proyectos destacados',repositories:'Repositorios de GitHub',skillNote:'Lenguajes detectados en mis repositorios públicos. No representan niveles de dominio.',search:'Buscar repositorios',loading:'Cargando GitHub…',error:'GitHub no está disponible ahora. Visita mi perfil.',empty:'No hay resultados.',followers:'seguidores',public:'repositorios públicos',soon:'En desarrollo / anunciado',view:'Ver repositorio ↗',unknown:'Sin descripción',pending:'Detalles por confirmar'},en:{projects:'Projects',skills:'Skills',intro:'Building projects, tools and experiments.',explore:'Explore projects',featured:'Featured projects',repositories:'GitHub repositories',skillNote:'Languages detected in my public repositories. These do not represent proficiency levels.',search:'Search repositories',loading:'Loading GitHub…',error:'GitHub is unavailable right now. Visit my profile.',empty:'No results.',followers:'followers',public:'public repositories',soon:'In development / announced',view:'View repository ↗',unknown:'No description',pending:'Details to be confirmed'}};
const hidden=/^(mcc(?:$|[-_])|yeroi\.github\.io$|amegosegalo$|modsita$|garten-of-craftban$)/i;
const isSlendy=r=>/slendytubbies/i.test(r.name);
const isTool=r=>/pkg.*sign|sign.*pkg|calc/i.test(r.name);
// Copia de respaldo: los ports se ven aunque la API de GitHub falle
const ports=['1-Classic','1-Beta-V2','1-Anniversary','2','3-Campaign','3-Multiplayer','3-Apocalypse'].map(v=>({name:`Slendytubbies-${v}-PS3`,description:'PlayStation 3 · Windows x64 · Unity 5.4.0b3',language:'C#',html_url:`https://github.com/yeroi/Slendytubbies-${v}-PS3`}));
const pretty=n=>n.replace(/-PS3$/,'').replace(/-/g,' ').replace(/Slendytubbies (\d)/,'Slendytubbies $1 ·').replace(/ ·$/,'');
const T=(es,en)=>lang==='es'?es:en;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}
function tile(name,desc,meta,url,folder){const n=el(url?'a':'article',null,folder?'tile folder':'tile');if(url){n.href=url;if(!folder){n.target='_blank';n.rel='noopener noreferrer'}}n.append(el('h3',name),el('p',desc),el('span',meta,'meta'));return n}
function all(){const map=new Map(ports.map(r=>[r.name.toLowerCase(),r]));repos.forEach(r=>map.set(r.name.toLowerCase(),r));return [...map.values()].filter(r=>!hidden.test(r.name))}
const repoTile=r=>tile(isSlendy(r)?pretty(r.name):r.name,r.description||words[lang].unknown,r.language||'—',r.html_url);
function folders(){const list=all(),slendy=list.filter(isSlendy).sort((a,b)=>ports.findIndex(p=>p.name===a.name)-ports.findIndex(p=>p.name===b.name)),tools=list.filter(isTool);
const signer=tools.some(r=>/sign/i.test(r.name))?[]:[{name:'PKG Signer',description:T('Firma PKG de desarrollo para PS3 con HEN (Windows).','Signs development PKGs for PS3 HEN (Windows).'),meta:T('En desarrollo','In development')}];
return {'projects':{title:words[lang].projects,dirs:[['projects/ps3',T('Ports de PS3','PS3 ports'),slendy.length],['projects/tools',T('Herramientas','Tools'),tools.length+signer.length]]},
'projects/ps3':{title:T('Ports de PS3','PS3 ports'),dirs:[['projects/ps3/slendytubbies',T('Ports Slendytubbies','Slendytubbies ports'),slendy.length]]},
'projects/ps3/slendytubbies':{title:T('Ports Slendytubbies','Slendytubbies ports'),repos:slendy},
'projects/tools':{title:T('Herramientas','Tools'),repos:tools,extra:signer},}}
let current='';
function render(){const t=words[lang];document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t[n.dataset.t]);$('language').textContent=lang==='es'?'EN':'ES';
if(profile){const name=profile.name||profile.login;$('name').textContent=$('brand').textContent=name;$('avatar').src=profile.avatar_url;$('bio').textContent=profile.bio||t.intro;$('location').textContent=profile.location||'';$('stats').textContent=`${profile.followers} ${t.followers} · ${profile.public_repos} ${t.public}`}
const counts={};all().forEach(r=>{if(r.language)counts[r.language]=(counts[r.language]||0)+1});$('languages').replaceChildren(...Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([l,c])=>el('span',`${l} · ${c}`,'chip')));
const hash=location.hash.slice(1),inside=hash==='projects'||hash.startsWith('projects/');$('home-view').hidden=inside;$('projects-view').hidden=!inside;if(!inside)return;
const tree=folders(),path=tree[hash]?hash:'projects',node=tree[path];
const parts=path.split('/'),crumbs=[el('a',T('Inicio','Home'))];crumbs[0].href='#home';
parts.forEach((_,i)=>{const p=parts.slice(0,i+1).join('/'),a=el('a',tree[p].title);a.href='#'+p;if(p===path)a.setAttribute('aria-current','page');crumbs.push(el('span','/'),a)});$('crumbs').replaceChildren(...crumbs);
$('folder-title').textContent=node.title;$('search').hidden=!node.repos;$('search').placeholder=t.search;$('search').setAttribute('aria-label',t.search);
const q=node.repos?$('search').value.toLowerCase():'',has=s=>s.toLowerCase().includes(q);
const items=node.dirs?node.dirs.map(([p,n,c])=>tile(n,`${c} ${c===1?T('elemento','item'):T('elementos','items')}`,T('Abrir carpeta','Open folder'),'#'+p,true)):[...(node.extra||[]).filter(x=>has(x.name)).map(x=>tile(x.name,x.description,x.meta)),...node.repos.filter(r=>has(r.name+' '+(r.description||''))).map(repoTile)];
if(!items.length)items.push(el('p',loaded||error?t.empty:t.loading,'muted'));$('explorer').replaceChildren(...items);$('status').textContent=error?t.error:''}
function route(){const hash=location.hash.slice(1),inside=hash.startsWith('projects');$('search').value='';render();
if(inside){const back=current.startsWith(hash+'/'),view=$('projects-view');view.classList.remove('from-right','from-left');void view.offsetWidth;view.classList.add(back?'from-left':'from-right');scrollTo({top:0,behavior:'instant'});if(current)$('folder-title').focus({preventScroll:true})}
else if(current.startsWith('projects')){$(hash)?.scrollIntoView()}current=hash||'home'}
async function api(path){const r=await fetch('https://api.github.com'+path,{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error(r.status);return r.json()}
async function init(){try{const cached=JSON.parse(localStorage.getItem('yeroi-data')||'null');if(cached){profile=cached.profile;repos=cached.repos;render()}}catch{}try{profile=await api('/users/'+user);render();let all=[];for(let page=1;;page++){const batch=await api(`/users/${user}/repos?per_page=100&page=${page}&sort=updated`);all.push(...batch);if(batch.length<100)break}repos=all;loaded=true;try{localStorage.setItem('yeroi-data',JSON.stringify({profile,repos}))}catch{}}catch{error=true}render()}
$('language').onclick=()=>{lang=lang==='es'?'en':'es';localStorage.setItem('portfolio-language',lang);render()};$('search').oninput=render;addEventListener('hashchange',route);$('year').textContent=new Date().getFullYear();route();init();
