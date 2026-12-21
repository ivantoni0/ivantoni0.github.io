const reel = document.querySelector('#reel');
const watch = document.querySelector('#watch');
reel.controls = false;
watch.hidden = false;
function showControls() {
  watch.hidden = true;
  reel.controls = true;
}
watch.onclick = () => {
  showControls();
  reel.play().catch(() => { watch.hidden = !reel.paused; });
};
reel.addEventListener('play', showControls);
reel.addEventListener('ended', () => {
  reel.controls = false;
  reel.currentTime = 0;
  watch.hidden = false;
});
const assets = {
  "07": {
    "title": "GAME7 Zero G",
    "genre": "Product ad",
    "note": "3D product animation and compositing.",
    "time": "00:00"
  },
  "02": {
    "title": "ObGFirst Navigator",
    "genre": "SaaS demo",
    "note": "Video editing and UI motion.",
    "time": "00:15"
  },
  "05": {
    "title": "Liga MX",
    "genre": "Sports campaign",
    "note": "Sports editing.",
    "time": "00:48"
  },
  "01": {
    "title": "Helmet Shuffle",
    "genre": "Black Friday ad",
    "note": "3D product animation.",
    "time": "01:41"
  },
  "qr": {
    "title": "Quote Rangers",
    "genre": "Silent excerpt",
    "note": "3D motion study.",
    "time": "01:59"
  }
};
const dialog=document.querySelector('#player'), video=document.querySelector('#player-video');
const title=document.querySelector('#player-title'), type=document.querySelector('#player-type'), note=document.querySelector('#player-note');
let lastControl;
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-play]');
 if(!trigger)return;
 const key=trigger.dataset.play, item=assets[key];
 if(!item)return;
 reel.pause();
 lastControl=trigger;
 title.textContent=item.title; type.textContent=item.genre; note.textContent=item.note;
 video.poster='media/'+key+'.jpg'; video.src='media/'+key+'.mp4';
 dialog.classList.toggle('wide',key==='02'); dialog.showModal(); video.play().catch(()=>{});
});
document.querySelector('#close-player').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();lastControl?.focus()});
const timeline=['07', '02', '05', '01', 'qr'], clips=[...document.querySelectorAll('[data-clip]')];
const prev=document.querySelector('#prev'), next=document.querySelector('#next');
let active=0;
function select(index,scroll=true){
 active=Math.max(0,Math.min(timeline.length-1,index));
 const key=timeline[active], item=assets[key];
 clips.forEach((e,i)=>e.setAttribute('aria-pressed',String(i===active)));
 document.querySelector('#timecode').textContent=item.time;
 document.querySelector('#clip-title').textContent=item.title;
 document.querySelector('#clip-description').textContent=item.note;
 document.querySelector('#clip-play').dataset.play=key;
 prev.disabled=active===0; next.disabled=active===timeline.length-1;
 if(scroll){
  const clip=clips[active], track=clip.parentElement, frame=track.getBoundingClientRect(), bounds=clip.getBoundingClientRect();
  if(bounds.right>frame.right)track.scrollLeft+=bounds.right-frame.right;
  if(bounds.left<frame.left)track.scrollLeft-=frame.left-bounds.left;
 }
}
clips.forEach((e,i)=>e.addEventListener('click',()=>select(i)));
prev.addEventListener('click',()=>select(active-1)); next.addEventListener('click',()=>select(active+1));
select(0,false);

const nameButton = document.querySelector('.name');
const greeting = nameButton.querySelector('.greeting');
let hideGreeting;
nameButton.addEventListener('click', () => {
  clearTimeout(hideGreeting);
  greeting.hidden = false;
  for (const animation of greeting.getAnimations({ subtree: true })) {
    animation.currentTime = 0;
  }
  hideGreeting = setTimeout(() => { greeting.hidden = true; }, 3200);
});
