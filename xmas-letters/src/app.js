import {text,translateControls} from './language.js';
import {readCard,writeCard} from './print-edition.js';
import {winterWorld} from './world.js';

import {letterSound} from './sound.js';
const sound=letterSound();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const base=readCard(document);
const showcase=['xmas-letters-five-cats-v1','xmas-letters-seaside-v1'].includes(base.id);
let previewingOwnLetter=false;
function blankDraft(locale,theme){
 const gifts=Array.from({length:6},(_,i)=>({title:text(locale,'gift',i+1),note:'',media:[]}));
 return {id:newId(),locale,recipient:'',sender:'',body:'',theme:{...theme},gifts};
}
// Cache an empty export shell so previous photos cannot travel in a newly exported letter.
function exportShell(){
 const shell=document.documentElement.cloneNode(true);
 shell.querySelector('#card-data').textContent='';
 shell.querySelector('.paper-gifts').replaceChildren();
 return '<!doctype html>\n'+shell.outerHTML;
}
const pristine=exportShell();
const clone=x=>JSON.parse(JSON.stringify(x));
const allowed=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime']);
let card=clone(base),draft,slot=0,world=null,uploading=false,storage,working=false;
const tr=(key,value)=>text(card.locale,key,value);
let currentTheme='',noticeTimer,pendingTap=false;
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function notice(s){$('notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',4500)}
function show(id){const d=$(id);if(!d.open)d.showModal()}
function closeActive(){document.querySelectorAll('dialog[open]').forEach(d=>d.close())}
function menu(open){$('menu').hidden=!open;$('utility').setAttribute('aria-expanded',String(open))}
function phase(name){
 sound.phase(name,reduced||document.body.classList.contains('static-scene'));
 document.body.dataset.view=name;$('gift-list').hidden=name!=='tree';menu(false);
 $('stage').setAttribute('aria-label',tr(name==='tree'?'treeHelp':name==='letter'?'pageHelp':'coverHelp'));
}
function fallbackAdvance(){const state=document.body.dataset.view;if(state==='cover'){phase('opening');phase('letter');$('letter').hidden=false}else if(state==='letter'){$('letter').hidden=true;sound.phase('flight',true);phase('tree')}else if(state==='tree')catalog()}
function advance(){if(working)return;if(document.body.getAttribute('aria-busy')==='true'){pendingTap=true;return}if(world)world.advance();else fallbackAdvance()}
function attachWorld(){
 const signature=JSON.stringify([card.theme,card.body,card.sender,card.recipient,card.locale]);if(signature===currentTheme)return;currentTheme=signature;
 world?.dispose();world=null;$('world').replaceChildren();$('fallback').hidden=false;
 try{world=winterWorld($('world'),card,{phase,soundTick:sound.tick,gift:readGift,page:(i,total,lines)=>{$('page-status').textContent=tr('page')+' '+i+' / '+total+'。'+lines}});$('fallback').hidden=true}
 catch(e){console.warn('纸景无法加载',e);$('world').replaceChildren();phase('cover')}
 document.body.classList.toggle('static-scene',!world);document.body.setAttribute('aria-busy','false');if(pendingTap){pendingTap=false;advance()}
}
function cover(){closeActive();$('letter').hidden=true;$('page-status').textContent='';if(world)world.reset();else phase('cover')}
function paint(){
 for(const [key,value] of Object.entries(card.theme))if(/^#[\da-f]{6}$/i.test(value))document.documentElement.style.setProperty('--'+key,value);
 translateControls(document,card.locale);
 $('letter-to').textContent=tr('dear',card.recipient);$('letter-from').textContent=tr('signed',card.sender);$('letter-body').textContent=card.body;
 $('stage').setAttribute('aria-label',tr('coverHelp'));$('sound').textContent=tr($('sound').getAttribute('aria-pressed')==='true'?'unmute':'mute');
 document.title=(card.recipient?tr('title',card.recipient):tr('write'))+' · Xmas Letters';
}
function catalog(){closeActive();$('gift-menu').replaceChildren();
 card.gifts.forEach((g,i)=>{const btn=document.createElement('button'),n=document.createElement('em');n.textContent=String(i+1).padStart(2,'0');btn.append(n,document.createTextNode(g.title));btn.onclick=()=>{$('catalog').close();if(world)world.openGift(i);else readGift(i)};$('gift-menu').append(btn)});show('catalog');
}
function readGift(i){if(!world){sound.phase('unwrapping',true);phase('gift')}const g=card.gifts[i];closeActive();$('gift-number').textContent='No. '+String(i+1).padStart(2,'0');$('gift-title').textContent=g.title;$('gift-note').textContent=g.note;$('gift-content').replaceChildren();
 const poster=g.media.length===1&&g.media[0].presentation==='poster'&&g.media[0].type.startsWith('image/');
 $('gift').classList.toggle('poster-gift',poster);
 for(const m of g.media){if(!allowed.has(m.type)||!m.data.startsWith('data:'+m.type+';base64,'))continue;
  const fig=document.createElement('figure'),cap=document.createElement('figcaption');const node=document.createElement(m.type.startsWith('video/')?'video':'img');
  if(node.tagName==='VIDEO'){node.controls=true;node.playsInline=true;node.preload='metadata'}else node.alt=m.name;
  if(m.presentation==='poster')fig.className='artwork';node.src=m.data;cap.textContent=m.name;fig.append(node,cap);$('gift-content').append(fig);
 }show('gift');
}
$('gift').addEventListener('close',()=>{if(!$('gift').open){$('gift-content').querySelectorAll('video').forEach(v=>v.pause());$('gift-content').replaceChildren();if(world)world.leaveGift();else if(document.body.dataset.view==='gift'){sound.phase('returning',true);phase('tree')}}});
function db(){if(!storage)storage=new Promise((resolve,reject)=>{const q=indexedDB.open('winter-post-letters',1);q.onupgradeneeded=()=>q.result.createObjectStore('letters');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(new Error('存储暂不可用'))});return storage}
async function load(){const d=await db();return new Promise((resolve,reject)=>{const q=d.transaction('letters').objectStore('letters').get(base.id);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function persist(value){const d=await db();await new Promise((resolve,reject)=>{const tx=d.transaction('letters','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);tx.objectStore('letters').put(value,base.id)})}
function tab(media){$('text-pane').hidden=media;$('media-pane').hidden=!media;$('text-tab').setAttribute('aria-pressed',String(!media));$('media-tab').setAttribute('aria-pressed',String(media))}
function listAttached(){const box=$('attached');box.replaceChildren();draft.gifts[slot].media.forEach((m,j)=>{const row=document.createElement('div'),name=document.createElement('span'),del=document.createElement('button');row.className='file-row';name.textContent=(m.type.startsWith('video/') ? tr('video')+' · ' : tr('photo')+' · ')+m.name;del.textContent=tr('remove');del.type='button';del.onclick=()=>{draft.gifts[slot].media.splice(j,1);listAttached()};row.append(name);if(m.type.startsWith('image/'))row.append(del);box.append(row)})}
function slotView(){$('slot').value=slot;listAttached()}
function edit(){if(working)return;closeActive();draft=showcase&&!previewingOwnLetter?blankDraft(card.locale,card.theme):clone(card);$('language').value=draft.locale||'zh-CN';slot=0;for(const [id,k] of [['recipient','recipient'],['sender','sender'],['body-text','body']])$(id).value=draft[k];$('slot').replaceChildren();
 draft.gifts.forEach((g,i)=>{const opt=new Option(tr('gift',i+1)+' · '+g.title,i);$('slot').add(opt)});slotView();tab(false);$('result').textContent='';show('editor')}
function collect(){
 const locale=$('language').value;
 if(locale!==draft.locale){
  draft.gifts.forEach((gift,i)=>{
   if(gift.title===text(draft.locale,'gift',i+1))gift.title=text(locale,'gift',i+1);
  });
  draft.locale=locale;
 }
 draft.recipient=$('recipient').value.trim();draft.sender=$('sender').value.trim();draft.body=$('body-text').value.trim();
 if(!draft.recipient||!draft.sender||!draft.body){tab(false);$('result').textContent=tr('required');return false}
 return true}
function exportLetter(forHosting = false){if(uploading||!collect())return;
 try{const copy=clone(draft);copy.id=newId();const doc=new DOMParser().parseFromString(pristine,'text/html');writeCard(doc,copy);
 const url=URL.createObjectURL(new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=forHosting ? 'index.html' : text(copy.locale,'title',copy.recipient).replace(/[\\/:*?"<>|]/g,'_')+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('result').textContent=text(copy.locale,forHosting ? 'publishReady' : 'exported')}catch(e){$('result').textContent=tr('exportError')}
}
async function save(e){e.preventDefault();if(uploading||working||!collect())return;working=true;const updated=clone(draft);
 if(showcase){previewingOwnLetter=true;notice(tr('previewOnly'))}
 else{try{await persist(updated);notice(tr('saved'))}catch(e){notice(tr('previewOnly'))}}
 card=updated;cover();paint();attachWorld();working=false}
function readFile(f){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(f)})}
async function upload(){const files=Array.from($('upload').files||[]),target=draft.gifts[slot];if(!files.length)return;
 uploading=true;for(const id of ['export','hosting-export','save','slot','upload','edit'])$(id).disabled=true;$('editor').querySelector('.close').disabled=true;$('result').textContent=tr('adding');
 try{const additions=[];for(const file of files){if(!file.type.startsWith('image/')||!allowed.has(file.type))throw Error(tr('fileTypes'));const data=await readFile(file);additions.push({name:file.name,type:file.type,data,presentation:'poster'})}
 target.media=[...target.media.filter(m=>!m.type.startsWith('image/')),...additions];listAttached();$('result').textContent=tr('added',additions.length)}catch(e){$('result').textContent=e.message||tr('readError')}
 finally{uploading=false;for(const id of ['export','hosting-export','save','slot','upload','edit'])$(id).disabled=false;$('editor').querySelector('.close').disabled=false;$('upload').value=''}
}
$('editor').addEventListener('cancel',e=>{if(uploading)e.preventDefault()});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const event of ['pointerdown','pointerup','keydown'])document.addEventListener(event,sound.arm,{capture:true,passive:true});
$('sound').onclick=()=>{const muted=sound.toggle();$('sound').textContent=tr(muted?'unmute':'mute');$('sound').setAttribute('aria-pressed',String(muted));menu(false)};
$('gift').addEventListener('play',()=>sound.duck(true),true);
for(const event of ['pause','ended','close'])$('gift').addEventListener(event,()=>sound.duck(!!$('gift-content').querySelector('video')&&[...$('gift-content').querySelectorAll('video')].some(v=>!v.paused)),true);
$('utility').onclick=()=>menu($('menu').hidden);
$('edit').onclick=()=>{menu(false);edit()};$('back').onclick=cover;$('gift-list').onclick=()=>{menu(false);catalog()};
$('stage').addEventListener('click',()=>{if(!$('menu').hidden){menu(false);return}if(!world)advance()});
$('stage').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(document.body.dataset.view==='tree')catalog();else advance()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('gift').addEventListener('click',e=>{if(e.target===$('gift')){const b=$('gift').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('gift').close()}});
$('text-tab').onclick=()=>tab(false);$('media-tab').onclick=()=>tab(true);
$('slot').onchange=()=>{slot=+$('slot').value;slotView()};$('upload').onchange=upload;$('form').noValidate=true;$('form').onsubmit=save;$('export').onclick=()=>exportLetter();$('hosting-export').onclick=()=>exportLetter(true);
document.addEventListener('keydown',e=>{if(document.body.dataset.view!=='tree'||document.querySelector('dialog[open]'))return;const motion={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]}[e.key];if(motion){e.preventDefault();world?.turn(...motion)}});
document.documentElement.classList.add('interactive');
$('paper-edition').remove();
(async()=>{
 if(!showcase){try{const saved=await load();if(saved&&saved.id===base.id)card=saved}catch(e){}}
 paint();
 if(!card.recipient&&!card.sender&&!card.body)edit();
 requestAnimationFrame(()=>setTimeout(attachWorld,0));
})();
