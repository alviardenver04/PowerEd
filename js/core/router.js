// ROUTER: page switching (home / each library), loading screen, Switch-library menu, mobile menu and nav highlight.
// It reads the library list from config/libraries.config.js, so adding a library needs no change here.
(function(){
// 1) Build every library page (list + 3D viewer + controls) and any custom pages
PowerEd.mountLibraries();
PowerEd.pages=PowerEd.pages||{};
PowerEd.libraries.filter(l=>l.type==='custom').forEach(l=>{const p=PowerEd.pages[l.id];const body=document.querySelector('#'+l.id+' .page-body');if(p&&body)p.mount(body)});
// 2) Menus, routing and navigation
// Library tabs: switch between libraries without going back to the home page
const LIBS=PowerEd.libraries.map(l=>[l.id,l.name,l.icon,l.blurb,l.type==='soon'?1:0]);
// One switcher button per library page opens a single shared menu listing every library
const libmenu=document.createElement('div');libmenu.id='libmenu';libmenu.setAttribute('role','menu');libmenu.hidden=true;
libmenu.innerHTML='<div class="lm-h">Switch library</div>'+LIBS.map(([id,name,icon,desc,soon])=>`<a role="menuitem" href="#${id}" data-id="${id}"><i data-lucide="${icon}"></i><span><b>${name}</b></span>${soon?'<em>Soon</em>':''}</a>`).join('')+'<a role="menuitem" class="lm-home" href="#sections"><i data-lucide="layout-grid"></i><span><b>All libraries</b></span></a>';
document.body.appendChild(libmenu);
let menuBtn=null;
function closeMenu(){if(libmenu.hidden)return;libmenu.hidden=true;if(menuBtn)menuBtn.setAttribute('aria-expanded','false')}
function openMenu(b){menuBtn=b;libmenu.querySelectorAll('a[data-id]').forEach(a=>a.dataset.id===b.dataset.lib?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const r=b.getBoundingClientRect(),w=Math.min(340,innerWidth-24),top=r.bottom+8;libmenu.hidden=false;libmenu.style.width=w+'px';libmenu.style.left=Math.max(12,Math.min(r.left,innerWidth-w-12))+'px';libmenu.style.top=top+'px';libmenu.style.maxHeight=Math.max(160,innerHeight-top-12)+'px';
 b.setAttribute('aria-expanded','true');(libmenu.querySelector('[aria-current]')||libmenu.querySelector('a')).focus()}
document.querySelectorAll('.libsw').forEach(b=>{const l=LIBS.find(x=>x[0]===b.dataset.lib);b.innerHTML=`<i data-lucide="${l[2]}"></i><span>${l[1]}</span><i data-lucide="chevrons-up-down" class="chev"></i>`;b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');b.addEventListener('click',e=>{e.stopPropagation();if(libmenu.hidden||menuBtn!==b)openMenu(b);else closeMenu()})});
libmenu.addEventListener('click',closeMenu);
document.addEventListener('click',e=>{if(!libmenu.hidden&&!libmenu.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(libmenu.hidden)return;const items=[...libmenu.querySelectorAll('a')],i=items.indexOf(document.activeElement);
 if(e.key==='Escape'){closeMenu();menuBtn&&menuBtn.focus()}else if(e.key==='ArrowDown'){e.preventDefault();items[(i+1)%items.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();items[(i-1+items.length)%items.length].focus()}});
addEventListener('resize',closeMenu);addEventListener('hashchange',closeMenu);addEventListener('scroll',closeMenu,{passive:true});
try{lucide.createIcons()}catch(e){}
// Simple page routing: #equipment, #instruments and #learning each show only that section; any other link shows the home page without them
const home=document.getElementById('home'),libs=PowerEd.libraries.map(l=>l.id);
function route(){const id=location.hash.slice(1),lib=libs.includes(id);[...home.children].forEach(s=>s.hidden=lib?s.id!==id:libs.includes(s.id));
document.title=lib?PowerEd.libraries.find(l=>l.id===id).name+' — '+PowerEd.config.siteName.plain+PowerEd.config.siteName.accent:PowerEd.config.pageTitle;
document.querySelector('footer').hidden=lib;if(lib)scrollTo(0,0);else{const t=id&&document.getElementById(id);if(t)t.scrollIntoView()}}
// Page transition: a blueprint panel opens over the page and draws itself, the page changes underneath, then it closes
function transitionTo(hash,label){const w=document.getElementById('warp');
if(matchMedia('(prefers-reduced-motion: reduce)').matches){if(location.hash===hash)route();else location.hash=hash;return}
document.getElementById('warp-label').textContent='Loading '+label;w.classList.remove('on');void w.offsetWidth;w.classList.add('on');
setTimeout(()=>{if(location.hash===hash)route();else location.hash=hash},950);setTimeout(()=>w.classList.remove('on'),1400)}
// Every move between pages (home, a library, or another library) plays the loading screen
const LABELS={home:'Home'};PowerEd.libraries.forEach(l=>LABELS[l.id]=l.name);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;
 const to=a.getAttribute('href').slice(1),pageOf=h=>libs.includes(h)?h:'home';if(pageOf(to)===pageOf(location.hash.slice(1)))return;
 e.preventDefault();transitionTo('#'+to,LABELS[pageOf(to)])});
addEventListener('hashchange',route);route();
const menu=document.getElementById('menu'),links=document.getElementById('links');
menu.addEventListener('click',()=>{const o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
links.addEventListener('click',e=>{if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded',false);document.body.style.overflow=''}});
// Navigation state: a sliding pill marks the current page or section, and the bar turns solid once the page scrolls
const header=document.querySelector('header'),pill=links.querySelector('.pill'),navLinks=[...links.querySelectorAll('a')];
function navState(){const id=location.hash.slice(1);let key='home';
if(libs.includes(id))key=PowerEd.config.libraryNavKey; // library and category pages light up "Libraries"
else{for(const s of PowerEd.config.nav.map(n=>n.href.slice(1)).filter(s=>s!=='home'&&document.getElementById(s))){const b=document.getElementById(s).getBoundingClientRect();if(b.top<innerHeight*.5&&b.bottom>innerHeight*.3)key=s}}
const a=navLinks.find(l=>l.getAttribute('href')==='#'+key)||navLinks[0];navLinks.forEach(l=>l===a?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current'));
pill.style.width=a.offsetWidth+'px';pill.style.transform=`translateX(${a.offsetLeft}px)`;header.classList.toggle('scrolled',scrollY>8)}
addEventListener('scroll',navState,{passive:true});addEventListener('hashchange',navState);addEventListener('resize',navState);
if(document.fonts)document.fonts.ready.then(navState);navState();
PowerEd.transitionTo=transitionTo;
})();
