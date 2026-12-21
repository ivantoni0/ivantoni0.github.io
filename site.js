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
const projects = [
  {
    "id": "07",
    "title": "GAME7 Zero G",
    "genre": "Product ad",
    "note": "3D product animation and compositing.",
    "duration": "0:15"
  },
  {
    "id": "02",
    "title": "ObGFirst Navigator",
    "genre": "SaaS demo",
    "note": "Video editing and UI motion.",
    "duration": "0:33"
  },
  {
    "id": "05",
    "title": "Liga MX",
    "genre": "Sports campaign",
    "note": "Sports editing.",
    "duration": "0:53"
  },
  {
    "id": "01",
    "title": "Helmet Shuffle",
    "genre": "Black Friday ad",
    "note": "3D product animation.",
    "duration": "0:18"
  },
  {
    "id": "qr",
    "title": "Quote Rangers",
    "genre": "Silent excerpt",
    "note": "3D motion study.",
    "duration": "0:04"
  }
];
const work = document.querySelector('#work');
const list = work.querySelector('.projects');
for (const project of projects) {
  const row = document.createElement('button');
  row.type = 'button';
  row.dataset.play = project.id;
  row.setAttribute('aria-haspopup', 'dialog');
  row.innerHTML = `<img src="media/${project.id}.jpg" alt="" loading="lazy">
    <span><strong>${project.title}</strong><small>${project.note}</small></span>
    <span class="duration">${project.duration}</span><span aria-hidden="true">▶</span>`;
  list.append(row);
}
document.querySelector('#projects').onclick = () => {
  reel.pause();
  work.showModal();
};
document.querySelector('#close-work').onclick = () => work.close();
work.onclick = event => { if (event.target === work) work.close(); };

const dialog=document.querySelector('#player'), video=document.querySelector('#player-video');
const title=document.querySelector('#player-title'), type=document.querySelector('#player-type'), note=document.querySelector('#player-note');
let lastControl;
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-play]');
 if(!trigger)return;
 const key=trigger.dataset.play, item=projects.find(project => project.id === key);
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
