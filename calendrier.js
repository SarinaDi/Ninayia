'use strict';
(() => {
const $=id=>document.getElementById(id);
const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const fmt=new Intl.DateTimeFormat('fr-BE',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Brussels'});
const date=s=>new Date(s+'T12:00:00+01:00');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
let events=[];
const status=e=>e.status==='publie'?'Déjà publié':e.status==='confirme'?'Date fixée':'Prévisionnel';
function badge(e){return node('span',status(e),'status '+(e.status==='previsionnel'?'':'fixed'));}
function render(){const y=$('year').value,m=$('month').value,k=$('kind').value;const filtered=events.filter(e=>e.date.startsWith(y)&&(m==='all'||e.date.slice(5,7)===m)&&(k==='all'||e.type===k));$('events').replaceChildren();$('period').textContent=(m==='all'?'Toute l’année':months[Number(m)-1])+' '+y;$('loadState').hidden=filtered.length>0;$('loadState').textContent='Aucune sortie annoncée pour cette période. Le calendrier sera complété au fil des créations.';
for(const e of filtered){const li=node('li',undefined,'event-row '+e.type);const t=node('time',fmt.format(date(e.date)),'event-date');t.dateTime=e.date;if(e.time)t.append(node('p',e.time.replace(':',' h ')+' · Belgique'));const body=node('div');body.append(node('h3',e.title),node('p',e.artist),badge(e));li.append(t,body);$('events').append(li);}}
async function init(){try{const res=await fetch('calendrier-sorties.json',{cache:'no-cache'});if(!res.ok)throw Error('load');const data=await res.json();if(!Array.isArray(data.events))throw Error('data');events=data.events.filter(e=>/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&['clip','album'].includes(e.type)).sort((a,b)=>a.date.localeCompare(b.date));const years=[...new Set(events.map(e=>e.date.slice(0,4)))];for(const y of years)$('year').append(new Option(y,y));$('month').append(new Option('Tous les mois','all'));months.forEach((m,i)=>$('month').append(new Option(m,String(i+1).padStart(2,'0'))));const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'});$('year').value=years.includes(today.slice(0,4))?today.slice(0,4):years[0];$('month').value=String(Number(today.slice(5,7))).padStart(2,'0');
for(const e of events.filter(e=>e.type==='album')){const a=node('article',undefined,'album-card');const t=node('time',fmt.format(date(e.date)));t.dateTime=e.date;a.append(t,node('h3',e.title),node('p',e.artist),badge(e));$('albums').append(a);}
$('updated').textContent='Dernière mise à jour : '+fmt.format(date(data.updated));['year','month','kind'].forEach(id=>$(id).addEventListener('change',render));$('allMonths').addEventListener('click',()=>{$('month').value='all';render();});render();}catch(e){$('loadState').textContent='Le calendrier ne peut pas se charger pour le moment. Réessayez ou consultez les prochaines sorties sur la page d’accueil.';}}
init();
})();
