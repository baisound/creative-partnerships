'use strict';
const lang=document.documentElement.lang;
const msg=(en,ja)=>lang==='ja'?ja:en;
function playFilm(player){
 if(!player)return;
 let video=player.querySelector('video');
 const status=player.querySelector('.player-status');
 if(!video){
  const trigger=player.querySelector('.video-trigger');
  video=document.createElement('video');
  video.controls=true;video.playsInline=true;video.preload='metadata';video.tabIndex=0;
  video.setAttribute('aria-label',player.dataset.title);
  video.poster=trigger.querySelector('img').src;
  video.src=player.dataset.source;
  video.addEventListener('play',()=>document.querySelectorAll('.player video').forEach(other=>{if(other!==video)other.pause();}));
  video.addEventListener('playing',()=>{status.hidden=true;});
  video.addEventListener('error',()=>{
   status.textContent=msg('The film could not load. Check that the media folder is present, then try again.','動画を読み込めませんでした。素材フォルダーを確認して、もう一度お試しください。');
   status.hidden=false;video.remove();trigger.hidden=false;trigger.style.display='';trigger.focus();
  });
  trigger.hidden=true;trigger.style.display='none';player.insertBefore(video,status);
 }
 status.textContent=msg('Loading film…','動画を読み込んでいます…');status.hidden=false;
 video.focus({preventScroll:true});
 video.play().catch(()=>{
  if(video.error)return;
  status.textContent=msg('Press play in the video controls to start.','動画の再生ボタンを押してください。');status.hidden=false;
 });
}
document.querySelectorAll('.video-trigger').forEach(button=>button.addEventListener('click',()=>playFilm(button.closest('.player'))));
document.querySelectorAll('[data-play]').forEach(button=>button.addEventListener('click',()=>{
 const player=document.getElementById(button.dataset.play);player?.scrollIntoView({block:'center',behavior:'instant'});playFilm(player);
}));
const mast=document.querySelector('.mast');
const updateHeight=()=>document.documentElement.style.setProperty('--nav-height',`${mast.getBoundingClientRect().height}px`);
updateHeight();new ResizeObserver(updateHeight).observe(mast);
const landmarks=[...document.querySelectorAll('main section,main article,main aside')];
landmarks.forEach((el,i)=>{if(!el.id)el.id=`content-${i}`;});
document.querySelectorAll('[data-language]').forEach(a=>a.addEventListener('click',()=>{
 const top=mast.getBoundingClientRect().bottom+24;
 let anchor=null;
 for(const el of landmarks)if(el.getBoundingClientRect().top<=top)anchor=el;
 if(!anchor&&location.hash)anchor=document.getElementById(location.hash.slice(1));
 if(anchor){
  const r=anchor.getBoundingClientRect();
  const ratio=Math.max(0,Math.min(1,(top-r.top)/r.height));
  a.href=a.href.split('#')[0]+'#'+anchor.id;
  try{sessionStorage.setItem('baisound-language-position',JSON.stringify({path:new URL(a.href).pathname,id:anchor.id,ratio}));}catch{}
 }
}));
(async()=>{
 let pending;try{pending=JSON.parse(sessionStorage.getItem('baisound-language-position'));}catch{}
 if(!pending||pending.path!==location.pathname)return;
 try{sessionStorage.removeItem('baisound-language-position');}catch{}
 await document.fonts.ready;
 const target=document.getElementById(pending.id);
 if(target){requestAnimationFrame(()=>{
  const r=target.getBoundingClientRect();scrollTo(0,scrollY+r.top+pending.ratio*r.height-mast.getBoundingClientRect().height-24);
 });}
})();

const form=document.getElementById('inquiry-draft');
if(form){
 const result=document.getElementById('draft-result'),text=document.getElementById('inquiry-text'),status=document.getElementById('copy-status');
 let dirty=false;
 form.addEventListener('input',()=>{dirty=true;result.hidden=true;status.textContent='';});
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const d=new FormData(form);
  const lines=[msg('Partnership inquiry for Baisound','バイサウンドへの提携・制作相談'),''];
  const labels={project:msg('Project','制作したいもの'),format:msg('Format and audience','形式・届けたい相手'),timing:msg('Schedule','希望時期'),budget:msg('Budget range','予算の目安')};
  for(const [key,label]of Object.entries(labels)){const value=String(d.get(key)||'').trim();if(value)lines.push(label+': '+value);}
  text.value=lines.join('\n');result.hidden=false;text.focus();status.textContent=msg('Draft prepared locally. Nothing has been sent.','この端末で相談文を作成しました。送信はしていません。');
 });
 document.getElementById('copy-draft').addEventListener('click',async()=>{
  try{
   if(!navigator.clipboard)throw new Error('Clipboard unavailable');
   await navigator.clipboard.writeText(text.value);dirty=false;
   status.textContent=msg('Copied. Open the inquiry page and paste the draft into the form.','コピーしました。相談ページを開き、フォームへ貼り付けてください。');
  }catch{
   text.focus();text.select();
   status.textContent=msg('Automatic copy is unavailable. The text is selected; copy it manually.','自動コピーが使えません。選択された文章を手動でコピーしてください。');
  }
 });
}
