document.documentElement.classList.toggle('apple', /^(Mac|iP)/.test(navigator.platform));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Showreel. It runs silently on arrival, between the opening and closing title
// cards, so the name is not on screen twice. Pressing it plays from the start with sound.
const reel = document.querySelector('#reel');
const screen = document.querySelector('.screen');
const watch = document.querySelector('#watch');
const preview = { from: 2.5, start: 13.37, to: 39.95 }; // start matches the poster frame
let watching = false;
let previewing = false;

function startPreview() {
  watching = false;
  screen.classList.remove('playing');
  reel.controls = false;
  reel.muted = true;
  watch.style.visibility = '';
  previewing = !calm.matches && !navigator.connection?.saveData;
  if (!previewing) return;
  reel.currentTime = preview.start;
  reel.play().catch(error => { if (error.name === 'NotAllowedError') previewing = false; });
}

function watchReel() {
  if (watching) return;
  watching = true;
  previewing = false;
  screen.classList.add('playing');
  watch.style.visibility = 'hidden';
  reel.controls = true;
  reel.muted = false;
  reel.currentTime = 0;
  reel.play().catch(() => {});
  reel.focus({ preventScroll: true });
}

reel.addEventListener('timeupdate', () => {
  if (previewing && reel.currentTime >= preview.to) reel.currentTime = preview.from;
});
reel.addEventListener('ended', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  startPreview();
});
screen.addEventListener('click', watchReel);
watch.addEventListener('click', watchReel);
watch.hidden = false;
calm.addEventListener('change', () => {
  if (watching) return;
  reel.pause();
  startPreview();
});

// Projects. The address holds the state, so the browser's back gesture works.
const projects = [
  { id: '07', slug: 'game7-zero-g', title: 'GAME7 Zero G', genre: 'Product ad', note: '3D product animation and compositing.', ratio: 1080 / 1920 },
  { id: '02', slug: 'obgfirst-navigator', title: 'ObGFirst Navigator', genre: 'SaaS demo', note: 'Video editing and UI motion.', ratio: 1920 / 1080 },
  { id: '05', slug: 'liga-mx', title: 'Liga MX', genre: 'Sports campaign', note: 'Sports editing.', ratio: 1080 / 1920 },
  { id: '01', slug: 'helmet-shuffle', title: 'Helmet Shuffle', genre: 'Black Friday ad', note: '3D product animation.', ratio: 1080 / 1920 },
  { id: 'qr', slug: 'quote-rangers', title: 'Quote Rangers', genre: 'Silent excerpt', note: '3D motion study.', ratio: 556 / 990 }
];
const work = document.querySelector('#work');
const strip = work.querySelector('.strip');
const viewer = work.querySelector('.viewer');
const player = work.querySelector('#player');
const playerTitle = work.querySelector('#player-title');
const playerNote = work.querySelector('#player-note');
const next = work.querySelector('#next');
const back = work.querySelector('h2 a');
const address = project => `#projects/${project.slug}`;

for (const project of projects) {
  const item = document.createElement('li');
  item.style.setProperty('--ratio', project.ratio);
  item.innerHTML = `<a href="${address(project)}">
    <img src="media/${project.id}.jpg" alt="" loading="lazy">
    <span class="link">${project.title}</span><small>${project.genre}</small></a>`;
  project.still = item.querySelector('img');
  project.link = item.querySelector('a');
  strip.append(item);
}

let shown = null;

function render() {
  const open = location.hash.startsWith('#projects');
  const project = projects.find(item => address(item) === location.hash) || null;
  const previous = shown;
  shown = project;

  if (!open) {
    if (work.open) work.close();
    return;
  }
  const opening = !work.open;
  if (opening) {
    reel.pause();
    work.showModal();
  }

  if (project && project !== previous) {
    // Play before the transition starts: Safari only allows sound inside the press itself.
    player.style.setProperty('--ratio', project.ratio);
    player.poster = `media/${project.id}.jpg`;
    player.src = `media/${project.id}.mp4`;
    player.setAttribute('aria-label', project.title);
    player.play().catch(() => {});
  } else if (!project) {
    player.pause();
  }

  const update = () => {
    strip.hidden = !!project;
    viewer.hidden = !project;
    if (project) back.removeAttribute('aria-current');
    else back.setAttribute('aria-current', 'page');
    if (project) {
      playerTitle.textContent = project.title;
      playerNote.textContent = `${project.genre}. ${project.note}`;
      next.href = address(projects[(projects.indexOf(project) + 1) % projects.length]);
      playerTitle.focus({ preventScroll: true });
    } else if (previous) {
      previous.link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      previous.link.focus({ preventScroll: true });
    }
  };

  const still = (project || previous)?.still;
  const morph = !opening && !!project !== !!previous && document.startViewTransition && !calm.matches;
  if (!morph) {
    update();
    return;
  }
  const [from, to] = project ? [still, player] : [player, still];
  from.style.viewTransitionName = 'work';
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    to.style.viewTransitionName = 'work';
    update();
  });
  transition.finished.finally(() => { to.style.viewTransitionName = ''; });
}

function go(hash) {
  if (hash === location.hash) return;
  history.pushState(null, '', hash || location.pathname + location.search);
  render();
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  const hash = link.getAttribute('href');
  go(hash === '#' ? '' : hash);
});
addEventListener('popstate', render);
// Escape steps back: from a video to all five, then to the page.
work.addEventListener('cancel', event => {
  event.preventDefault();
  go(shown ? '#projects' : '');
});
work.addEventListener('close', () => {
  shown = null;
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (location.hash.startsWith('#projects')) go('');
  if (previewing) reel.play().catch(() => {});
});

const nameButton = document.querySelector('.name');
const greeting = nameButton.querySelector('.greeting');
// Transparent WebP sheets preserve the rendered alpha on Safari and Chromium.
const ctx = greeting.getContext('2d');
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
  if (current === idle && calm.matches) {
    ctx.clearRect(0, 0, greeting.width, greeting.height);
    greeting.classList.remove('ready');
    lastFrame = -1;
    return;
  }
  if (!visible || document.hidden || (watching && !reel.paused) || work.open) return;
  loadClip(current);
  if (current.image) request = requestAnimationFrame(draw);
}

nameButton.addEventListener('click', () => {
  if (current === hello) return;
  if (watching) reel.pause();
  if (hello.image) begin(hello);
  else {
    waitingForHello = true;
    loadClip(hello);
  }
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncAvatar();
}).observe(greeting);
calm.addEventListener('change', syncAvatar);
document.addEventListener('visibilitychange', syncAvatar);
for (const event of ['play', 'pause']) reel.addEventListener(event, syncAvatar);
for (const event of ['toggle', 'close']) work.addEventListener(event, syncAvatar);
startPreview();
render();
syncAvatar();
if (!calm.matches) loadClip(hello);
