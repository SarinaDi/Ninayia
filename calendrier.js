'use strict';
(() => {
const $=id=>document.getElementById(id);
const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const fmt=new Intl.DateTimeFormat('fr-BE',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Brussels'});
const date=s=>new Date(s+'T12:00:00+01:00');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'});
const key=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
let events=[],loaded=false;
const status=e=>e.status==='publie'?'Déjà publié':e.status==='confirme'?'Date fixée':'Prévisionnel';
function badge(e){return node('span',status(e)+(e.time?' · '+e.time.replace(':',' h '):''),'status '+(e.status==='previsionnel'?'':'fixed'));}
function show(e){$('detailTitle').textContent=e.title;$('detailDate').textContent=fmt.format(date(e.date))+(e.time?' à '+e.time.replace(':',' h ')+' · Belgique':'');$('detailArtist').textContent=e.artist;$('detailStatus').textContent=status(e);$('detailLink').hidden=true;try{const u=new URL(e.link);if(u.protocol==='https:'){$('detailLink').href=u.href;$('detailLink').hidden=false;}}catch(_){}$('detail').showModal();}
function render(){const y=$('year').value,m=$('month').value,k=$('kind').value;const filtered=events.filter(e=>e.date.startsWith(y)&&(m==='all'||e.date.slice(5,7)===m)&&(k==='all'||e.type===k));$('events').replaceChildren();$('calendar').replaceChildren();$('period').textContent=(m==='all'?'Toute l’année':months[Number(m)-1])+' '+y;$('loadState').hidden=filtered.length>0;$('loadState').textContent='Aucune sortie annoncée pour cette période. Le calendrier sera complété au fil des créations.';
$('gridWrap').hidden=m==='all';$('prev').disabled=$('next').disabled=m==='all';
if(m!=='all'){
 for(const name of ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'])$('calendar').append(node('div',name,'dow'));
 const leading=(new Date(Number(y),Number(m)-1,1).getDay()+6)%7;
 for(let i=0;i<leading;i++)$('calendar').append(node('div',undefined,'day blank'));
 const count=new Date(Number(y),Number(m),0).getDate();
 for(let day=1;day<=count;day++){const d=key(y,m,day);const cell=node('article',undefined,'day'+(d===today()?' today':''));const t=node('time',String(day),'num');t.dateTime=d;cell.append(t);for(const e of filtered.filter(e=>e.date===d)){const b=node('button',undefined,'event '+e.type);b.type='button';b.append(node('span',e.title),badge(e));b.addEventListener('click',()=>show(e));cell.append(b);}$('calendar').append(cell);}
 const trailing=(7-(leading+count)%7)%7;for(let i=0;i<trailing;i++)$('calendar').append(node('div',undefined,'day blank'));
}
for(const e of filtered){const li=node('li',undefined,'event-row '+e.type);const t=node('time',fmt.format(date(e.date)),'event-date');t.dateTime=e.date;const body=node('div');const b=node('button',e.title,'event-title');b.type='button';b.addEventListener('click',()=>show(e));body.append(b,node('p',e.artist),badge(e));li.append(t,body);$('events').append(li);}}
function setMonth(y,m){const ys=String(y);if(!Array.from($('year').options).some(o=>o.value===ys))$('year').append(new Option(ys,ys));$('year').value=ys;$('month').value=String(m).padStart(2,'0');render();}
function move(delta){const d=new Date(Number($('year').value),Number($('month').value)-1+delta,1);setMonth(d.getFullYear(),d.getMonth()+1);}
async function load(){const res=await fetch('calendrier-sorties.json',{cache:'no-store'});if(!res.ok)throw Error('load');const data=await res.json();if(!Array.isArray(data.events))throw Error('data');events=data.events.filter(e=>/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&['clip','album'].includes(e.type)).sort((a,b)=>a.date.localeCompare(b.date));$('albums').replaceChildren();
for(const e of events.filter(e=>e.type==='album')){const a=node('article',undefined,'album-card');const t=node('time',fmt.format(date(e.date)));t.dateTime=e.date;const b=node('button',e.title,'event-title');b.type='button';b.addEventListener('click',()=>show(e));a.append(t,b,node('p',e.artist),badge(e));$('albums').append(a);}
$('updated').textContent='Dernière mise à jour des dates : '+fmt.format(date(data.updated));
if(!loaded){const years=[...new Set(events.map(e=>e.date.slice(0,4)))];for(const y of years)$('year').append(new Option(y,y));$('month').append(new Option('Tous les mois','all'));months.forEach((m,i)=>$('month').append(new Option(m,String(i+1).padStart(2,'0'))));const d=today();loaded=true;setMonth(Number(d.slice(0,4)),Number(d.slice(5,7)));}else render();}
async function refresh(){try{await load();}catch(e){$('loadState').hidden=false;$('loadState').textContent='Impossible de charger les dates pour le moment. Réessayez avec « Actualiser les dates ».';}}
['year','month','kind'].forEach(id=>$(id).addEventListener('change',render));$('allMonths').addEventListener('click',()=>{$('month').value='all';render();});$('prev').addEventListener('click',()=>move(-1));$('next').addEventListener('click',()=>move(1));$('refresh').addEventListener('click',refresh);$('closeDetail').addEventListener('click',()=>$('detail').close());refresh();
})();
