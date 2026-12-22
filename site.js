const reel = document.querySelector('#reel');
const watch = document.querySelector('#watch');
reel.controls = false;
watch.hidden = false;
function showControls() {
  watch.hidden = true;
  reel.controls = true;
}
// The whole frame starts the showreel, not just the button.
document.querySelector('.screen').onclick = () => {
  if (watch.hidden) return;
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
    <span class="duration">${project.duration}</span>`;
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
// Transparent WebP sheets preserve the rendered alpha on Safari and Chromium.
const ctx = greeting.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const idle = { frames: 120, columns: 10, src: 'media/idle.webp' };
const hello = { frames: 75, columns: 5, src: 'media/hello.webp' };
let current = idle, startTime = 0, lastFrame = -1, request = 0;
let visible = true, waitingForHello = false;

function loadClip(clip) {
  if (clip.loading) return;
  const image = new Image();
  clip.loading = true;
  image.onload = () => {
    clip.image = image;
    if (clip === hello && waitingForHello) begin(hello);
    else if (clip === current) syncAvatar();
  };
  image.onerror = () => { clip.loading = false; };
  image.src = clip.src;
}

function begin(clip) {
  waitingForHello = false;
  current = clip;
  startTime = 0;
  lastFrame = -1;
  syncAvatar();
}

function draw(now) {
  if (!startTime) startTime = now;
  const frame = Math.floor((now - startTime) * 30 / 1000);
  if (current === hello && frame >= hello.frames) {
    begin(idle);
    return;
  }
  const i = frame % current.frames;
  if (i !== lastFrame) {
    const { width, height } = greeting;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(current.image, i % current.columns * width,
      Math.floor(i / current.columns) * height, width, height,
      0, 0, width, height);
    greeting.classList.add('ready');
    lastFrame = i;
  }
  request = requestAnimationFrame(draw);
}

function syncAvatar() {
  cancelAnimationFrame(request);
  if (current === idle && motion.matches) {
    ctx.clearRect(0, 0, greeting.width, greeting.height);
    greeting.classList.remove('ready');
    lastFrame = -1;
    return;
  }
  if (!visible || document.hidden || !reel.paused || work.open || dialog.open) return;
  loadClip(current);
  if (current.image) request = requestAnimationFrame(draw);
}

// One greeting on arrival turns the availability line on, and it stays.
// Later presses wave again and flick the switch.
let greeted = false;
function showAvailable() {
  greeted = true;
  if (nameButton.classList.contains('available')) {
    nameButton.classList.remove('again');
    void nameButton.offsetWidth; // restart the switch
    nameButton.classList.add('again');
  } else {
    nameButton.classList.add('available');
  }
}

function wave() {
  if (hello.image) begin(hello);
  else {
    waitingForHello = true;
    loadClip(hello);
  }
}

nameButton.addEventListener('click', () => {
  if (current === hello || waitingForHello) return;
  reel.pause();
  showAvailable();
  wave();
});

async function greetOnArrival() {
  if (motion.matches) return showAvailable();
  await new Promise(resolve => setTimeout(resolve, 900));
  if (document.hidden) await new Promise(resolve => document.addEventListener('visibilitychange', resolve, { once: true }));
  if (greeted) return;
  showAvailable();
  if (reel.paused && !work.open && !dialog.open) wave();
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncAvatar();
}).observe(greeting);
motion.addEventListener('change', syncAvatar);
document.addEventListener('visibilitychange', syncAvatar);
for (const event of ['play', 'pause']) reel.addEventListener(event, syncAvatar);
for (const panel of [work, dialog]) panel.addEventListener('toggle', syncAvatar);
syncAvatar();
if (!motion.matches) loadClip(hello);
greetOnArrival();
