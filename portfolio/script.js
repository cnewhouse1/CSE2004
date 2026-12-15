const introScreen = document.querySelector('#introScreen');
const deskScreen = document.querySelector('#deskScreen');
const galleryScreen = document.querySelector('#galleryScreen');
const aboutPage = document.querySelector('#aboutPage');
const discoverPage = document.querySelector('#discoverPage');
const firstName = document.querySelector('#firstName');
const lastName = document.querySelector('#lastName');
const deskWorld = document.querySelector('#deskWorld');
const deskViewport = document.querySelector('#deskViewport');
const introDistance = 1000;
// Scroll position, Charlotte spacing, Newhouse spacing.
const introLetterSpacing = [
  [0, -.045, -.045],
  [.18, -.055, -.052],
  [.28, -.12, -.11],
  [.41, -.10, -.095],
  [.56, .17, .14],
  [.67, .055, .04],
  [.76, .115, .09],
  [.84, .085, .07]
];
let introProgress = 0;
let introTarget = 0;
let introFrame = 0;
let introPreviousFrame;
const introReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateIntro() {
  introTarget = Math.min(1, Math.abs(introScreen.scrollTop - introDistance) / introDistance);
  if (introReducedMotion.matches) {
    renderIntro(introTarget);
  } else if (!introFrame && introTarget !== introProgress) {
    introPreviousFrame = undefined;
    introFrame = requestAnimationFrame(advanceIntro);
  }
}

function advanceIntro(now) {
  introFrame = 0;
  // Limit visual progress per frame so a fast swipe cannot skip either spacing change.
  const elapsed = Math.min(32, now - (introPreviousFrame ?? now - 16));
  const step = elapsed / 2000;
  const difference = introTarget - introProgress;
  introProgress = Math.abs(difference) <= step
    ? introTarget
    : introProgress + Math.sign(difference) * step;
  introPreviousFrame = now;
  renderIntro(introProgress);
  if (introProgress !== introTarget) introFrame = requestAnimationFrame(advanceIntro);
}

function renderIntro(progress) {
  if (!introReducedMotion.matches) {
    const spacingProgress = Math.min(progress, introLetterSpacing.at(-1)[0]);
    const endIndex = introLetterSpacing.findIndex(([position]) => position >= spacingProgress);
    const start = introLetterSpacing[Math.max(0, endIndex - 1)];
    const end = introLetterSpacing[endIndex];
    const blend = endIndex ? (spacingProgress - start[0]) / (end[0] - start[0]) : 0;
    const opening = Math.max(0, (progress - .52) / .48);
    introScreen.style.setProperty('--intro-rise', (-20 * progress) + 'svh');
    introScreen.style.setProperty('--intro-opening', (opening * 75) + 'dvh');
    const edgeReveal = Math.min(1, opening * 12);
    introScreen.style.setProperty('--intro-tear-tilt', (Math.sin(Math.PI * opening) * 1.8) + 'deg');
    introScreen.style.setProperty('--intro-edge-opacity', edgeReveal * .55);
    introScreen.style.setProperty('--intro-shadow-opacity', edgeReveal * .18);
    // Position the surname above the lower sheet before the tear widens.
    const lowerPanelAlignment = Math.min(1, progress / .35);
    introScreen.style.setProperty('--surname-offset', (.65 * lowerPanelAlignment) + 'em');
    [firstName, lastName].forEach((line, index) => {
      const column = index + 1;
      line.style.letterSpacing = (start[column] + (end[column] - start[column]) * blend) + 'em';
    });
  }

  if (progress < 1) return;
  introScreen.removeEventListener('scroll', updateIntro);
  introScreen.classList.add('hidden');
  clearDeskStackHover();
  deskScreen.classList.remove('desk-preparing');
  deskScreen.inert = false;
  mountDeskPettyVideo();
  fadeDeskWelcome();
  deskScreen.querySelector('.desk-name').focus({ preventScroll: true });
}

function startIntro() {
  deskScreen.inert = true;
  deskScreen.classList.add('desk-preparing');
  deskWelcome.classList.remove('hidden');
  deskScreen.classList.remove('hidden');
  restoreDeskScroll();
  startDeskMedia();

  // Start midway through the native scroller so scrolling up or swiping up can start the intro.
  introScreen.style.setProperty('--intro-scroll-range', (introDistance * 2) + 'px');
  introScreen.scrollTop = introDistance;
  introScreen.addEventListener('scroll', updateIntro, { passive: true });
  introScreen.focus({ preventScroll: true });
}

let deskScrollPosition = null;
let lastDeskScrollX = 0;
let braidFrame = 0;
let braidSettleTimer;
const aboutBraid = document.querySelector('.about-braid');

let deskZoom = 1;
let zoomTarget = 1;
let zoomFrame = 0;
let zoomAnchor;
let zoomReset = false;
let zoomGesture = null;
let deskSize;
const zoomOut = document.querySelector('#deskZoomOut');
const zoomIn = document.querySelector('#deskZoomIn');
const desktopDesk = window.matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)');

let hoveredDeskStack = null;
let deskMousePosition;

function clearDeskStackHover() {
  hoveredDeskStack?.classList.remove('stack-hovered');
  hoveredDeskStack = null;
}

document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;

  const previous = deskMousePosition;
  const current = { x: event.clientX, y: event.clientY };
  deskMousePosition = current;
  if (!previous || (previous.x === current.x && previous.y === current.y)) return;
  if (deskScreen.inert || deskScreen.classList.contains('hidden') || openingStack || contactComposer.open) return;

  const stack = event.target.closest('.art-stack');
  if (stack === hoveredDeskStack) return;
  clearDeskStackHover();
  if (!stack || !deskViewport.contains(stack)) return;

  // Compare both pointer positions against the current layout. A pile that
  // moved under the pointer should stay at rest until the pointer crosses into it.
  const previousStack = document.elementFromPoint(previous.x, previous.y)?.closest('.art-stack');
  if (previousStack === stack) return;

  hoveredDeskStack = stack;
  stack.classList.add('stack-hovered');
}, { passive: true });

deskViewport.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') clearDeskStackHover();
}, { passive: true });

function measureDesk() {
  const { clientWidth: width, clientHeight: height } = deskViewport;
  const { offsetWidth: tableWidth, offsetHeight: tableHeight } = deskWorld;
  deskSize = {
    width, height, tableWidth, tableHeight,
    minimum: Math.min(1, width / tableWidth, height / tableHeight)
  };
}

function centerDesk() {
  const horizontalRoom = Math.max(0, deskSize.tableWidth * deskZoom - deskSize.width);
  const desktopOffset = desktopDesk.matches && deskZoom >= 1 ? Math.min(64, deskSize.width * .04) : 0;
  deskViewport.scrollLeft = Math.min(horizontalRoom, horizontalRoom / 2 + desktopOffset);
  deskViewport.scrollTop = Math.max(0, (deskSize.tableHeight * deskZoom - deskSize.height) / 2);
  lastDeskScrollX = deskViewport.scrollLeft;
}

function restoreDeskScroll() {
  measureDesk();
  deskZoom = Math.max(deskSize.minimum, deskZoom);
  zoomTarget = deskZoom;
  deskViewport.style.setProperty('--desk-zoom', deskZoom);
  if (deskScrollPosition) {
    deskViewport.scrollLeft = deskScrollPosition.left;
    deskViewport.scrollTop = deskScrollPosition.top;
    lastDeskScrollX = deskViewport.scrollLeft;
  } else {
    centerDesk();
  }
  updateZoomControls();
}

function updateZoomControls() {
  zoomOut.disabled = deskZoom <= deskSize.minimum + .001;
  zoomIn.disabled = deskZoom >= 2.5 - .001;
}

function zoomPoint(clientX, clientY) {
  const rect = deskViewport.getBoundingClientRect();
  return {
    x: Number.isFinite(clientX) ? clientX - rect.left : deskSize.width / 2,
    y: Number.isFinite(clientY) ? clientY - rect.top : deskSize.height / 2
  };
}

function applyDeskZoom(next, point) {
  if (next === deskZoom) return;
  clearDeskStackHover();
  const { width, height, tableWidth, tableHeight } = deskSize;
  const position = (scroll, anchor, viewport, table) => {
    const previousInset = Math.max(0, (viewport - table * deskZoom) / 2);
    const nextInset = Math.max(0, (viewport - table * next) / 2);
    return (scroll + anchor - previousInset) / deskZoom * next + nextInset - anchor;
  };
  const left = position(deskViewport.scrollLeft, point.x, width, tableWidth);
  const top = position(deskViewport.scrollTop, point.y, height, tableHeight);
  deskZoom = next;
  deskViewport.style.setProperty('--desk-zoom', next);
  deskViewport.scrollLeft = left;
  deskViewport.scrollTop = top;
  lastDeskScrollX = deskViewport.scrollLeft;
  updateZoomControls();
}

function animateDeskZoom() {
  const difference = zoomTarget - deskZoom;
  const finished = Math.abs(difference) < .003;
  applyDeskZoom(finished ? zoomTarget : deskZoom + difference * .3, zoomAnchor);
  if (!finished) {
    zoomFrame = requestAnimationFrame(animateDeskZoom);
    return;
  }
  zoomFrame = 0;
  if (zoomReset) centerDesk();
}

function stopDeskZoom() {
  if (zoomFrame) cancelAnimationFrame(zoomFrame);
  zoomFrame = 0;
  zoomTarget = deskZoom;
  zoomGesture = null;
}

function requestDeskZoom(next, point, reset = false) {
  if (openingStack || contactComposer.open) return;
  zoomTarget = Math.max(deskSize.minimum, Math.min(2.5, next));
  zoomAnchor = point;
  zoomReset = reset;
  if (prefersReducedMotion()) {
    applyDeskZoom(zoomTarget, zoomAnchor);
    if (reset) centerDesk();
  } else if (!zoomFrame) {
    zoomFrame = requestAnimationFrame(animateDeskZoom);
  }
}

window.addEventListener('resize', () => {
  if (!deskSize || deskScreen.classList.contains('hidden')) return;
  clearDeskStackHover();
  stopDeskZoom();
  const wasFitted = deskZoom < 1 && deskZoom <= deskSize.minimum + .001;
  measureDesk();
  if (wasFitted) {
    applyDeskZoom(deskSize.minimum, zoomPoint());
    centerDesk();
  } else if (deskZoom < deskSize.minimum) {
    applyDeskZoom(deskSize.minimum, zoomPoint());
  }
  zoomTarget = deskZoom;
  updateZoomControls();
});

deskScreen.addEventListener('wheel', event => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  if (zoomGesture) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? deskSize.height : 1;
  requestDeskZoom(zoomTarget * Math.exp(-event.deltaY * unit * .012), zoomPoint(event.clientX, event.clientY));
}, { passive: false });

zoomOut.addEventListener('click', () => requestDeskZoom(zoomTarget / 1.25, zoomPoint()));
zoomIn.addEventListener('click', () => requestDeskZoom(zoomTarget * 1.25, zoomPoint()));
document.querySelector('#deskZoomReset').addEventListener('click', () => requestDeskZoom(1, zoomPoint(), true));

// Safari exposes trackpad pinches as gesture events. Other desktop browsers use modifier-wheel events.
deskScreen.addEventListener('gesturestart', event => {
  event.preventDefault();
  if (!zoomGesture) zoomGesture = { type: 'trackpad', initial: deskZoom };
}, { passive: false });
deskScreen.addEventListener('gesturechange', event => {
  event.preventDefault();
  if (zoomGesture?.type !== 'trackpad') return;
  requestDeskZoom(zoomGesture.initial * event.scale, zoomPoint(event.clientX, event.clientY));
}, { passive: false });
deskScreen.addEventListener('gestureend', event => {
  event.preventDefault();
  if (zoomGesture?.type === 'trackpad') zoomGesture = null;
}, { passive: false });

function touchDistance(touches) {
  return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
}

deskViewport.addEventListener('touchstart', event => {
  if (event.touches.length !== 2) return;
  event.preventDefault();
  zoomGesture = { type: 'touch', initial: deskZoom, distance: touchDistance(event.touches) };
}, { passive: false });
deskViewport.addEventListener('touchmove', event => {
  if (event.touches.length !== 2 || zoomGesture?.type !== 'touch') return;
  event.preventDefault();
  const first = event.touches[0];
  const second = event.touches[1];
  const midpoint = zoomPoint((first.clientX + second.clientX) / 2, (first.clientY + second.clientY) / 2);
  requestDeskZoom(zoomGesture.initial * touchDistance(event.touches) / Math.max(1, zoomGesture.distance), midpoint);
}, { passive: false });
for (const type of ['touchend', 'touchcancel']) {
  deskViewport.addEventListener(type, event => {
    if (event.touches.length < 2 && zoomGesture?.type === 'touch') zoomGesture = null;
  });
}

deskViewport.addEventListener('dragstart', event => event.preventDefault());

// Native scrolling moves the tabletop. The braid reacts once per frame.
deskViewport.addEventListener('scroll', () => {
  clearDeskStackHover();
  if (braidFrame) return;
  braidFrame = requestAnimationFrame(() => {
    const movement = lastDeskScrollX - deskViewport.scrollLeft;
    lastDeskScrollX = deskViewport.scrollLeft;
    braidFrame = 0;
    if (!movement) return;
    const angle = Math.max(-15, Math.min(15, movement * .85));
    aboutBraid.classList.add('braid-swinging');
    aboutBraid.style.setProperty('--braid-swing', angle + 'deg');
    clearTimeout(braidSettleTimer);
    braidSettleTimer = setTimeout(() => {
      aboutBraid.classList.remove('braid-swinging');
      aboutBraid.style.removeProperty('--braid-swing');
    }, 110);
  });
}, { passive: true });

const aboutSticker = document.querySelector('#aboutSticker');
const aboutStickerButton = document.querySelector('#aboutStickerButton');
const aboutStickerNote = document.querySelector('#aboutStickerNote');
const aboutStickerFace = aboutStickerButton.querySelector('img');
const aboutStickerCurl = document.querySelector('#aboutStickerCurl');
let stickerPeel;
let peelProgress = 0;
let peelTarget = 0;
let peelFrame = 0;
let previousPeelTime = 0;
let stickerHovered = false;
let stickerPinned = false;
let stickerHoverBlocked = false;
let lastMousePosition;

function drawAboutPeel(now) {
  const elapsed = previousPeelTime ? Math.min(32, now - previousPeelTime) : 16;
  previousPeelTime = now;
  const remaining = peelTarget - peelProgress;
  peelProgress += Math.sign(remaining) * Math.min(Math.abs(remaining), elapsed / 700);
  // Ease both ends of the motion without restarting the curl when direction changes.
  const position = peelProgress * peelProgress * (3 - 2 * peelProgress);
  stickerPeel.draw(position);
  if (peelProgress !== peelTarget) {
    peelFrame = requestAnimationFrame(drawAboutPeel);
    return;
  }
  peelFrame = 0;
  previousPeelTime = 0;
  if (!peelTarget) {
    aboutSticker.classList.remove('is-curling');
    aboutStickerNote.style.clipPath = '';
  }
}

function updateAboutSticker(immediate = false) {
  const peeled = stickerHovered || stickerPinned;
  peelTarget = peeled ? 1 : 0;
  aboutSticker.classList.toggle('is-peeled', peeled);
  aboutStickerButton.setAttribute('aria-expanded', String(peeled));
  aboutStickerNote.setAttribute('aria-hidden', String(!peeled));

  if (immediate || prefersReducedMotion()) {
    if (peelFrame) cancelAnimationFrame(peelFrame);
    peelFrame = 0;
    previousPeelTime = 0;
    peelProgress = peelTarget;
    aboutSticker.classList.remove('is-curling');
    aboutStickerNote.style.clipPath = '';
    return;
  }

  if (peelProgress === peelTarget && !peelFrame) return;
  if (!aboutStickerFace.naturalWidth) return;
  stickerPeel ||= makeStickerPeel(aboutStickerCurl, aboutStickerFace, aboutStickerNote);
  if (!stickerPeel) return;
  if (!aboutSticker.classList.contains('is-curling')) {
    stickerPeel.draw(0);
    aboutSticker.classList.add('is-curling');
  }
  if (!peelFrame) peelFrame = requestAnimationFrame(drawAboutPeel);
}

aboutStickerFace.addEventListener('load', () => {
  if (peelTarget) updateAboutSticker();
});

function rememberStickerMouse(event) {
  if (event.pointerType !== 'mouse') return false;
  lastMousePosition = { x: event.clientX, y: event.clientY };
  return true;
}

document.addEventListener('pointerdown', rememberStickerMouse, { capture: true, passive: true });
document.addEventListener('pointermove', event => {
  if (!rememberStickerMouse(event) || aboutPage.classList.contains('hidden')) return;

  const inside = aboutSticker.contains(event.target);
  if (!inside) stickerHoverBlocked = false;
  const hovered = inside && !stickerHoverBlocked;
  if (hovered === stickerHovered) return;
  stickerHovered = hovered;
  updateAboutSticker();
}, { passive: true });

aboutSticker.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse' || !stickerHovered) return;
  stickerHovered = false;
  updateAboutSticker();
});

function resetAboutSticker() {
  stickerHovered = false;
  stickerPinned = false;
  const rect = aboutSticker.getBoundingClientRect();
  const { x, y } = lastMousePosition || {};
  stickerHoverBlocked = lastMousePosition
    ? x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom
    : aboutSticker.matches(':hover');
  updateAboutSticker(true);
}

aboutStickerButton.addEventListener('click', () => {
  stickerPinned = !stickerPinned;
  updateAboutSticker();
});

aboutStickerButton.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  resetAboutSticker();
});

const aboutStickerHint = document.querySelector('#aboutStickerHint');
let stickerHintTimer;
const stickerHintObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    clearTimeout(stickerHintTimer);
    if (entry.intersectionRatio < .35 || aboutPage.classList.contains('hidden')) continue;
    stickerHintTimer = setTimeout(() => {
      aboutStickerHint.classList.add('hint-visible');
      stickerHintObserver.unobserve(aboutSticker);
    }, 3000);
  }
}, { threshold: .35 });

function loadAboutSticker() {
  aboutStickerHint.classList.remove('hint-visible');
  stickerHintObserver.observe(aboutSticker);
  for (const image of aboutSticker.querySelectorAll('[data-about-art]')) {
    if (image.hasAttribute('src')) continue;
    image.decoding = 'async';
    fadeArtwork(image);
    image.src = image.dataset.aboutArt;
  }
}

const contactLetter = document.querySelector('#contactLetter');
const contactComposer = document.querySelector('#contactComposer');
const contactForm = document.querySelector('#contactForm');
let contactMotion;

contactLetter.addEventListener('click', () => {
  if (openingStack || contactComposer.open) return;
  stopDeskZoom();
  const from = contactLetter.getBoundingClientRect();
  contactLetter.classList.add('contact-open');
  contactComposer.showModal();
  if (prefersReducedMotion()) return;

  const to = contactComposer.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 3 - to.top - to.height / 2;
  const scale = Math.min(.42, from.width / to.width);
  contactMotion = contactComposer.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0 },
    { opacity: 1, offset: .32 },
    { transform: 'translate(0, 0) scale(1)', opacity: 1 }
  ], { delay: 120, duration: 390, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
});

contactComposer.addEventListener('close', () => {
  contactMotion?.cancel();
  contactLetter.classList.remove('contact-open');
});

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.querySelector('#contactRecipient').value;
  const subject = document.querySelector('#contactSubject').value;
  const message = document.querySelector('#contactMessage').value.replace(/\r?\n/g, '\r\n');
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
});

const instagramRing = deskScreen.querySelector('.instagram-ring');
const instagramLetters = Array.from(deskScreen.querySelector('.card-instagram .scribble').textContent || '');
instagramRing.style.setProperty('--letter-count', instagramLetters.length);
instagramLetters.forEach((letter, index) => {
  if (letter === ' ') return;
  const character = document.createElement('span');
  character.textContent = letter;
  character.style.setProperty('--letter-index', index);
  instagramRing.append(character);
});

// Real artwork and descriptions are stored in projects.js.
const stackImages = {
 graphic: [projects.graphic.items[0].image, projects.graphic.items[3].pics[0], projects.graphic.items[3].pics[1]],
 branding: [projects.branding.items[0].image, projects.branding.items[1].image],
 illustration: [projects.illustration.items[0].image, projects.illustration.items[2].image, projects.illustration.items[0].pics[1]],
 web: projects.web.items.slice(0,3).map(item => item.image),
 fine: [projects.fine.items[0].image, projects.fine.items[1].image]
};
function mediaSource(src, tier) {
  if (!mediaAssets[src]?.[2][tier]) return src;
  return 'images/optimized/' + tier + '/' + src.split('/').at(-1).replace(/\.[^.]+$/, '.webp');
}

function sizeArtwork(image, src) {
  const metadata = mediaAssets[src];
  if (!metadata) return;
  [image.width, image.height] = metadata;
}

function setArtworkSource(image, src, mode = 'gallery', sizes = 'min(90vw, 1100px)') {
  const metadata = mediaAssets[src];
  if (mode === 'detail' || !metadata) {
    image.src = mediaSource(src, 'detail');
    return;
  }

  const [, , variants] = metadata;
  const tiers = mode === 'desk' ? ['desk-small', 'desk'] : ['small', 'gallery'];
  const sources = tiers.filter(tier => variants[tier])
    .map(tier => ({ src: mediaSource(src, tier), width: variants[tier] }));
  if (mode !== 'desk' && !variants.gallery && !sources.some(candidate => candidate.width === metadata[0])) {
    sources.push({ src: mediaSource(src, 'detail'), width: metadata[0] });
  }
  const unique = sources.filter((candidate, index) => index === sources.findIndex(source => source.width === candidate.width));
  image.sizes = unique.length > 1 ? sizes : '';
  image.srcset = unique.length > 1 ? unique.map(candidate => candidate.src + ' ' + candidate.width + 'w').join(', ') : '';
  image.src = unique[0]?.src || src;
}

function fadeArtwork(image) {
  image.classList.add('artwork-pending');
  const show = () => image.classList.remove('artwork-pending');
  image.addEventListener('load', show, { once: true });
  image.addEventListener('error', show, { once: true });
}

const pendingDeskMedia = new Map();
const deskMediaObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) loadDeskMedia(entry.target);
  }
}, { root: deskViewport, rootMargin: '90px' });

function loadDeskMedia(image, priority = 'auto') {
  const job = pendingDeskMedia.get(image);
  if (!job) return;
  pendingDeskMedia.delete(image);
  deskMediaObserver.unobserve(image);
  image.fetchPriority = priority;
  if (job.motion) fadeArtwork(image);
  setArtworkSource(image, job.src, 'desk', job.sizes);
}

function planDeskMedia(image, src, sizes, motion = true) {
  sizeArtwork(image, src);
  image.decoding = 'async';
  pendingDeskMedia.set(image, { src, sizes, motion });
}

function startDeskMedia() {
  const viewport = deskViewport.getBoundingClientRect();
  for (const image of pendingDeskMedia.keys()) {
    const rect = image.getBoundingClientRect();
    if (rect.right > viewport.left && rect.left < viewport.right &&
        rect.bottom > viewport.top && rect.top < viewport.bottom) {
      loadDeskMedia(image, image.classList.contains('layer-0') ? 'high' : 'auto');
    } else {
      deskMediaObserver.observe(image);
    }
  }
}

const stackSizes = {
  graphic: '(max-width: 700px) 64vw, 31vw',
  branding: '(max-width: 700px) 49vw, 27vw',
  illustration: '(max-width: 700px) 56vw, 28vw',
  web: '(max-width: 700px) 65vw, 39vw',
  fine: '(max-width: 700px) 46vw, 30vw'
};

Object.entries(stackImages).forEach(([key, sources]) => {
  const holder = document.querySelector(`[data-section="${key}"] .card-image`);
  sources.forEach((src, index) => {
    const image = document.createElement('img');
    image.alt = '';
    image.className = `stack-layer layer-${index}`;
    image.draggable = false;
    planDeskMedia(image, src, stackSizes[key], !(key === 'illustration' && index === 0));
    holder.append(image);
  });
  if (key === 'illustration') {
    const closedBunny = document.createElement('img');
    closedBunny.alt = '';
    closedBunny.className = 'stack-layer layer-0 bunny-closed';
    closedBunny.draggable = false;
    planDeskMedia(closedBunny, 'images/desk/bunny-closed-eyes.png', stackSizes[key], false);
    holder.append(closedBunny);
  }
});

document.querySelectorAll('[data-desk-art]').forEach(image => {
  planDeskMedia(image, image.dataset.deskArt, '(max-width: 700px) 36vw, 24vw');
});

function hideAllMainPages() {
  clearDeskStackHover();
  if (!deskScreen.classList.contains('hidden')) {
    stopDeskZoom();
    deskScrollPosition = { left: deskViewport.scrollLeft, top: deskViewport.scrollTop };
  }
  [deskScreen, galleryScreen, aboutPage, discoverPage].forEach(page => page.classList.add('hidden'));
}

function makeImage(src, alt, sizes) {
  const image = document.createElement('img');
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  sizeArtwork(image, src);
  fadeArtwork(image);
  setArtworkSource(image, src, 'gallery', sizes);
  return image;
}

const visibleVideos = new Map();
let deskPettyVideo;

function updateVideo(video, state, visible) {
  if (!visible) {
    if (state.visible && state.loaded) state.resume = !video.paused && !video.ended;
    state.visible = false;
    if (state.loaded) video.pause();
    return;
  }

  if (state.visible) return;
  state.visible = true;
  if (!state.loaded) {
    if (state.showPoster) video.poster = mediaSource(state.item.image, 'poster');
    const media = mediaVideos[state.item.video];
    if (media?.parts) {
      if (!state.loadController) loadVideoParts(video, state, media.parts);
      return;
    }
    video.src = media?.src || state.item.video;
    state.loaded = true;
  }
  if (state.resume) video.play().catch(() => {});
}

// Assemble videos that exceed the repository's per-file upload limit only when needed.
async function loadVideoParts(video, state, parts) {
  const controller = new AbortController();
  state.loadController = controller;
  try {
    const chunks = await Promise.all(parts.map(async path => {
      const response = await fetch(path, { signal: controller.signal });
      if (!response.ok) throw new Error('Video part could not be loaded');
      return response.blob();
    }));
    if (controller.signal.aborted) return;
    state.objectUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
    video.src = state.objectUrl;
    state.loaded = true;
    if (state.visible && state.resume) video.play().catch(() => {});
  } catch (error) {
    if (!controller.signal.aborted) {
      controller.abort();
      console.error(error);
    }
  } finally {
    state.loadController = null;
  }
}

const videoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const state = visibleVideos.get(entry.target);
    if (!state) continue;
    state.inView = entry.isIntersecting && entry.intersectionRatio >= .1;
    updateVideo(entry.target, state, state.inView && !document.hidden);
  }
}, { threshold: .1 });

document.addEventListener('visibilitychange', () => {
  for (const [video, state] of visibleVideos) updateVideo(video, state, state.inView && !document.hidden);
});

function releaseVideo(video) {
  const state = visibleVideos.get(video);
  if (state?.loaded) video.pause();
  state?.loadController?.abort();
  if (state?.objectUrl) URL.revokeObjectURL(state.objectUrl);
  videoObserver.unobserve(video);
  visibleVideos.delete(video);
}

function labelWithArrow(control, label, symbol) {
  const icon = document.createElement('span');
  icon.className = 'arrow-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = symbol;
  control.replaceChildren(label + ' ', icon);
}

function makeVideo(item, controls = false, showPoster = true) {
  const video = document.createElement('video');
  const dimensions = mediaVideos[item.video] || {};
  if (dimensions.width) video.style.aspectRatio = dimensions.width + ' / ' + dimensions.height;
  video.preload = 'none';
  video.muted = true;
  video.playsInline = true;
  video.loop = !controls;
  video.controls = controls;
  visibleVideos.set(video, { item, showPoster, resume: true });
  videoObserver.observe(video);
  return video;
}

function mountDeskPettyVideo() {
  const stack = deskScreen.querySelector('.card-web .card-image');
  deskPettyVideo = makeVideo(projects.web.items[0], false, false);
  deskPettyVideo.className = 'stack-layer layer-0 desk-petty-video';
  deskPettyVideo.setAttribute('aria-hidden', 'true');
  deskPettyVideo.addEventListener('playing', () => {
    deskPettyVideo.classList.add('is-playing');
  }, { once: true });
  stack.append(deskPettyVideo);
}

function pictureGroup(pics, layout, title) {
  const group = document.createElement('div');
  group.className = 'picture-group ' + layout;
  const sizes = layout === 'three' || layout === 'patterns' ? '30vw'
    : layout === 'two' || layout === 'sent' ? '45vw' : undefined;
  pics.forEach(src => group.append(makeImage(src, title, sizes)));
  return group;
}
const stickerObserver = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    stickerObserver.unobserve(target);
    const ready = Array.from(target.children, image => {
      image.loading = 'eager';
      return image.decode();
    });
    Promise.allSettled(ready).then(() => {
      if (target.isConnected) target.classList.remove('stickers-stacked');
    });
  }
});

function prepareStickerScatter(group) {
  group.classList.add('sticker-scatter');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  group.classList.add('stickers-stacked');
  Array.from(group.children).forEach((image, index) => {
    image.style.setProperty('--stack-x', 1 - index % 3);
    image.style.setProperty('--stack-y', -Math.floor(index / 3));
    image.style.setProperty('--stack-angle', ((index % 5) - 2) * 7 + 'deg');
    image.style.setProperty('--scatter-delay', index * 13 + 'ms');
  });
  stickerObserver.observe(group);
}

const pageViewer = document.querySelector('#pageViewer');
const enlargedPage = document.querySelector('#enlargedPage');
const previousPage = document.querySelector('#previousPage');
const nextPage = document.querySelector('#nextPage');
let viewerPages = [];
let viewerIndex = 0;

function showViewerPage(index) {
  if (index < 0 || index >= viewerPages.length) return;
  viewerIndex = index;
  const page = viewerPages[index];
  setArtworkSource(enlargedPage, page.src, 'detail');
  enlargedPage.alt = page.label;
  previousPage.setAttribute('aria-disabled', String(index === 0));
  nextPage.setAttribute('aria-disabled', String(index === viewerPages.length - 1));
}

function openPageViewer(pages, index, label) {
  viewerPages = pages;
  pageViewer.setAttribute('aria-label', label);
  pageViewer.classList.toggle('single-image-viewer', pages.length === 1);
  showViewerPage(index);
  pageViewer.showModal();
}

previousPage.addEventListener('click', () => showViewerPage(viewerIndex - 1));
nextPage.addEventListener('click', () => showViewerPage(viewerIndex + 1));
pageViewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showViewerPage(viewerIndex - 1);
  if (event.key === 'ArrowRight') showViewerPage(viewerIndex + 1);
});
pageViewer.addEventListener('click', event => {
  if (event.target === pageViewer) pageViewer.close();
});

const flipViewer = document.querySelector('#flipViewer');
const flipStage = document.querySelector('#flipStage');
const flipPaper = document.querySelector('#flipPaper');
const flipPage = document.querySelector('#flipPage');
const turningSheet = document.querySelector('#turningSheet');
const turningPage = document.querySelector('#turningPage');
const pairedLeaf = document.querySelector('#pairedLeaf');
const pairedLeft = document.querySelector('#pairedLeft');
const pairedRight = document.querySelector('#pairedRight');
const pairedFront = document.querySelector('#pairedFront');
const pairedBack = document.querySelector('#pairedBack');
const flipCount = document.querySelector('#flipCount');
const flipZoom = document.querySelector('#flipZoom');
const flipScroll = flipViewer.querySelector('.flip-scroll');
const flipCorners = [...flipStage.querySelectorAll('[data-turn]')];
let flipBook;
let flipIndex = 0;
let activeTurn = null;
let cornerDrag = null;
let suppressCornerClick = false;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function showFlipPage(index) {
  const page = flipBook.pages[index];
  flipIndex = index;
  setArtworkSource(flipPage, page.src, 'detail');
  flipPage.alt = page.label;
  flipPaper.classList.toggle('is-cover', page.portrait);
  flipPaper.classList.toggle('paired-front-cover', page.kind === 'front');
  flipPaper.classList.toggle('paired-back-cover', page.kind === 'back');
  for (const neighbor of flipBook.pages.slice(Math.max(0, index - 1), index + 3)) {
    if (neighbor === page || flipBook.preloaded.has(neighbor.src)) continue;
    const image = document.createElement('img');
    image.decoding = 'async';
    image.fetchPriority = 'low';
    setArtworkSource(image, neighbor.src, 'detail');
    flipBook.preloaded.set(neighbor.src, image);
  }
  const location = !flipBook.paired ? (index + 1) + ' / ' + flipBook.pages.length
    : page.kind === 'front' ? 'Front cover'
    : page.kind === 'back' ? 'Back cover'
    : 'Pages ' + page.first + '–' + (page.first + 1) + ' of ' + flipBook.interiorPages;
  flipCount.textContent = location;
  flipCorners.forEach(button => {
    const atEdge = !flipBook.pages[index + Number(button.dataset.turn)];
    button.setAttribute('aria-disabled', String(atEdge));
  });
}

function openFlipBook(title, pages, onClose, startIndex = 0) {
  const paired = Boolean(pages[0]?.kind);
  const interiorPages = pages.filter(page => page.kind === 'spread').length * 2;
  flipBook = { pages, paired, interiorPages, onClose, preloaded: new Map() };
  flipStage.classList.toggle('paired-book', paired);
  flipViewer.classList.remove('flip-zoomed');
  flipZoom.setAttribute('aria-pressed', 'false');
  flipZoom.textContent = 'Zoom';
  flipScroll.scrollLeft = 0;
  flipScroll.scrollTop = 0;
  document.querySelector('#flipTitle').textContent = title;
  showFlipPage(startIndex);
  flipViewer.showModal();
}

function setPageHalf(half, page, side) {
  const missing = (page.kind === 'front' && side === 'left') || (page.kind === 'back' && side === 'right');
  half.classList.toggle('empty-half', missing);
  half.classList.toggle('cover-half', page.kind !== 'spread');
  half.classList.toggle('source-right', side === 'right');
  if (!missing) setArtworkSource(half.firstElementChild, page.src, 'detail');
}

function startPageTurn(direction) {
  if (activeTurn || !flipBook) return null;
  const target = flipIndex + direction;
  const next = flipBook.pages[target];
  if (!next) return null;
  const current = flipBook.pages[flipIndex];
  const leaf = flipBook.paired ? pairedLeaf : turningSheet;
  const limit = flipBook.paired ? -180 : -105;

  if (flipBook.paired) {
    const earlier = direction > 0 ? current : next;
    const later = direction > 0 ? next : current;
    setPageHalf(pairedLeft, earlier, 'left');
    setPageHalf(pairedRight, later, 'right');
    setPageHalf(pairedFront, earlier, 'right');
    setPageHalf(pairedBack, later, 'left');
  } else {
    const face = direction > 0 ? current : next;
    setArtworkSource(turningPage, face.src, 'detail');
    turningSheet.classList.toggle('is-cover', face.portrait);
    if (direction > 0) {
      setArtworkSource(flipPage, next.src, 'detail');
      flipPaper.classList.toggle('is-cover', next.portrait);
    }
  }

  activeTurn = { direction, target, leaf, limit, angle: direction > 0 ? 0 : limit };
  leaf.style.transform = 'rotateY(' + activeTurn.angle + 'deg)';
  flipStage.classList.add('is-turning');
  return activeTurn;
}

function finishPageTurn(turn, commit) {
  if (activeTurn !== turn) return;
  const rest = turn.direction > 0 ? 0 : turn.limit;
  const end = commit ? (turn.direction > 0 ? turn.limit : 0) : rest;
  const done = () => {
    if (activeTurn !== turn) return;
    activeTurn = null;
    flipStage.classList.remove('is-turning', 'is-settling');
    showFlipPage(commit ? turn.target : flipIndex);
  };
  if (prefersReducedMotion()) {
    done();
    return;
  }
  flipStage.classList.add('is-settling');
  turn.motion = turn.leaf.animate([
    { transform: 'rotateY(' + turn.angle + 'deg)' },
    { transform: 'rotateY(' + end + 'deg)' }
  ], { duration: commit ? 370 : 210, easing: 'cubic-bezier(.29,.6,.25,1)', fill: 'forwards' });
  turn.motion.finished.then(() => {
    done();
    turn.motion.cancel();
  }, () => {});
}

function clickPageTurn(direction) {
  const turn = startPageTurn(direction);
  if (turn) finishPageTurn(turn, true);
}

flipCorners.forEach(button => button.addEventListener('click', event => {
  if (suppressCornerClick && event.detail) {
    suppressCornerClick = false;
    return;
  }
  clickPageTurn(Number(button.dataset.turn));
}));

flipStage.addEventListener('pointerdown', event => {
  suppressCornerClick = false;
  const corner = event.target.closest('[data-turn]');
  if (!corner || corner.getAttribute('aria-disabled') === 'true' || event.button !== 0 || activeTurn || cornerDrag) return;
  cornerDrag = { id: event.pointerId, x: event.clientX, direction: Number(corner.dataset.turn) };
});

flipStage.addEventListener('pointermove', event => {
  if (event.pointerId !== cornerDrag?.id) return;
  const travel = (cornerDrag.x - event.clientX) * cornerDrag.direction;
  if (!cornerDrag.turn) {
    if (travel < 6) return;
    cornerDrag.turn = startPageTurn(cornerDrag.direction);
    if (!cornerDrag.turn) return;
    flipStage.setPointerCapture(event.pointerId);
    suppressCornerClick = true;
  }
  const turn = cornerDrag.turn;
  cornerDrag.progress = Math.max(0, Math.min(1, travel / (flipStage.clientWidth * .42)));
  turn.angle = turn.limit * (turn.direction > 0 ? cornerDrag.progress : 1 - cornerDrag.progress);
  turn.leaf.style.transform = 'rotateY(' + turn.angle + 'deg)';
});

function endCornerDrag(event) {
  if (event.pointerId !== cornerDrag?.id) return;
  const { turn, progress } = cornerDrag;
  cornerDrag = null;
  if (turn) finishPageTurn(turn, event.type === 'pointerup' && progress >= .24);
}

window.addEventListener('pointerup', endCornerDrag);
window.addEventListener('pointercancel', endCornerDrag);
flipStage.addEventListener('lostpointercapture', endCornerDrag);

flipViewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  clickPageTurn(event.key === 'ArrowLeft' ? -1 : 1);
});

flipViewer.addEventListener('close', () => {
  activeTurn?.motion?.cancel();
  activeTurn = null;
  cornerDrag = null;
  flipStage.classList.remove('is-turning', 'is-settling');
  const onClose = flipBook?.onClose;
  flipBook = null;
  onClose?.();
});

flipZoom.addEventListener('click', () => {
  const zoomed = flipViewer.classList.toggle('flip-zoomed');
  flipZoom.setAttribute('aria-pressed', String(zoomed));
  flipZoom.textContent = zoomed ? 'Reset zoom' : 'Zoom';
  flipScroll.scrollLeft = zoomed ? (flipScroll.scrollWidth - flipScroll.clientWidth) / 2 : 0;
  flipScroll.scrollTop = zoomed ? (flipScroll.scrollHeight - flipScroll.clientHeight) / 2 : 0;
});

function bookEntries(pages, cover, title, hasBackCover, twoPageSpreads = false) {
  return pages.map((src, index) => {
    const front = src === cover;
    const back = hasBackCover && index === pages.length - 1;
    if (!twoPageSpreads) {
      return { src, portrait: (hasBackCover && front) || back,
        label: title + (front ? ', cover' : back ? ', back cover' : ', spread ' + index) };
    }

    const kind = hasBackCover && front ? 'front' : back ? 'back' : 'spread';
    const first = 2 * (index - (hasBackCover ? 1 : 0)) + 1;
    const label = kind === 'front' ? 'front cover'
      : kind === 'back' ? 'back cover' : 'pages ' + first + '–' + (first + 1);
    return { src, kind, first, portrait: kind !== 'spread', label: title + ', ' + label };
  });
}

const bookPreviews = new Map();
const bookObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const preview = bookPreviews.get(entry.target);
    if (!preview) return;
    if (entry.intersectionRatio >= 0.35) preview.start();
    else preview.cancel();
  });
}, { threshold: 0.35 });

function makeBook(item, alwaysExpanded = false) {
  const book = document.createElement('div');
  book.className = 'book-preview';
  const covers = item.covers || [item.image];
  const title = item.title || item.searchTitle || item.description;
  let timer;
  if (alwaysExpanded || item.instantSpreads) book.classList.add('book-expanded');
  if (item.instantSpreads) book.classList.add('book-instant-spreads');
  const coverButtons = [];
  let revealAnimation;
  let coverAnimations = [];

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }

  function setExpanded(next) {
    if (book.classList.contains('book-expanded') === next) return;
    cancel();
    bookObserver.unobserve(book);
    bookPreviews.delete(book);
    revealAnimation?.cancel();
    coverAnimations.forEach(animation => animation.cancel());
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromHeight = book.getBoundingClientRect().height;
    const coverImages = coverButtons.map(button => button.firstElementChild);
    const before = coverImages.map(image => image.getBoundingClientRect());
    book.classList.toggle('book-expanded', next);
    if (!motion || !fromHeight) return;
    const timing = { duration: 420, easing: 'cubic-bezier(.22,.7,.3,1)' };
    const after = coverImages.map(image => image.getBoundingClientRect());
    revealAnimation = book.animate([
      { height: fromHeight + 'px', overflow: 'clip' },
      { height: book.getBoundingClientRect().height + 'px', overflow: 'clip' }
    ], timing);
    coverAnimations = coverImages.flatMap((image, index) => {
      const from = before[index];
      const to = after[index];
      if (!from.width || !to.width) return [];
      return image.animate([
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
        { transform: 'none' }
      ], timing);
    });
  }

  covers.forEach((cover, index) => {
    const group = document.createElement('div');
    group.className = 'book-group';
    const pages = item.split
      ? item.pics.slice(index * item.split, (index + 1) * item.split)
      : item.pics;
    const coverEnds = Boolean(item.split || item.pageLayout === 'cover-ends');
    const rowBreak = 1 + Math.ceil((pages.length - 2) / 2);
    const bookTitle = covers.length > 1 ? title + ', book ' + (index + 1) : title;
    const viewerEntries = bookEntries(pages, cover, bookTitle, coverEnds, item.twoPageSpreads);
    if (coverEnds) {
      group.classList.add('compact-book', 'book-spanning-cover');
      group.style.setProperty('--book-columns', rowBreak + 1);
    }
    if (pages.length === 3) group.classList.add('three-page-book');

    pages.forEach((src, pageIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      const isCover = src === cover;
      const { label } = viewerEntries[pageIndex];
      const backCover = coverEnds && pageIndex === pages.length - 1;
      button.className = isCover ? 'book-cover' : 'book-page';
      const image = makeImage(src, label, isCover ? undefined : '(max-width: 700px) 27vw, 23vw');
      button.append(image);
      if (backCover) button.classList.add('book-back-cover');
      if (coverEnds && !isCover && !backCover) {
        const secondRow = pageIndex >= rowBreak;
        const column = secondRow ? pageIndex - rowBreak + 2 : pageIndex + 1;
        button.style.setProperty('--thumbnail-column', column);
        button.style.setProperty('--thumbnail-row', secondRow ? 2 : 1);
      }

      if (isCover) coverButtons.push(button);
      button.setAttribute('aria-label', 'Open ' + label);
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => {
        cancel();
        openFlipBook(bookTitle, viewerEntries, () => setExpanded(true), pageIndex);
      });
      group.append(button);
    });
    book.append(group);
  });

  if (covers.length > 1) book.classList.add('book-duo');

  if (alwaysExpanded || item.instantSpreads) return book;

  bookPreviews.set(book, {
    start() {
      if (item.revealOnScroll) {
        setExpanded(true);
        return;
      }
      if (timer !== undefined) return;
      timer = setTimeout(() => setExpanded(true), 1000);
    },
    cancel
  });
  bookObserver.observe(book);
  return book;
}

const exhibition = document.querySelector('#exhibition');
const fineViewToggle = document.querySelector('#fineViewToggle');
const artWall = document.querySelector('#artWall');
const artWallTrack = document.querySelector('#artWallTrack');
const exhibitionBook = document.querySelector('#exhibitionBook');
const exhibitionSpreads = document.querySelector('#exhibitionSpreads');
const exhibitionVideo = document.querySelector('#exhibitionVideo');
let wallDrag = null;
let suppressWallClick = false;

artWall.addEventListener('pointerdown', event => {
  if (event.button !== 0 || wallDrag) return;
  suppressWallClick = false;
  if (event.pointerType === 'touch') return;
  wallDrag = { id: event.pointerId, x: event.clientX, left: artWall.scrollLeft };
});

artWall.addEventListener('pointermove', event => {
  if (event.pointerId !== wallDrag?.id) return;
  const delta = event.clientX - wallDrag.x;
  if (!suppressWallClick) {
    if (Math.abs(delta) < 6) return;
    suppressWallClick = true;
    artWall.classList.add('wall-dragging');
    artWall.setPointerCapture(event.pointerId);
  }
  artWall.scrollLeft = wallDrag.left - delta;
});

function finishWallDrag(event) {
  if (event.pointerId !== wallDrag?.id) return;
  wallDrag = null;
  artWall.classList.remove('wall-dragging');
}

window.addEventListener('pointerup', finishWallDrag);
window.addEventListener('pointercancel', finishWallDrag);
artWall.addEventListener('lostpointercapture', finishWallDrag);
artWall.addEventListener('click', event => {
  if (!suppressWallClick || !event.detail) return;
  event.preventDefault();
  event.stopPropagation();
  suppressWallClick = false;
}, true);
artWall.addEventListener('keydown', event => {
  if (event.target !== artWall || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  artWall.scrollLeft += event.key === 'ArrowLeft' ? -160 : 160;
});

exhibitionVideo.addEventListener('close', () => {
  const video = exhibitionVideo.querySelector('video');
  if (!video) return;
  releaseVideo(video);
  video.remove();
});

function buildExhibition(items) {
  artWallTrack.replaceChildren();
  exhibitionSpreads.replaceChildren();
  exhibitionBook.open = false;
  artWall.scrollLeft = 0;
  const heights = [-7, 1, 11, -9, 6, -4, 12, -8, 4, -1, 10, -5, 8, -10];

  items.forEach((item, index) => {
    const title = item.title || item.searchTitle || item.description;
    const panel = document.createElement('figure');
    panel.className = 'wall-art';
    const dimension = item.description.match(/([\d.]+)\s*×\s*([\d.]+)\s*(in|ft)\b/);
    const inches = dimension
      ? Math.max(Number(dimension[1]), Number(dimension[2])) * (dimension[3] === 'ft' ? 12 : 1)
      : 23;
    panel.style.setProperty('--art-inches', inches);
    panel.style.setProperty('--hang-offset', heights[index] + 'svh');

    const mount = document.createElement('button');
    mount.type = 'button';
    mount.className = 'wall-mount';
    mount.setAttribute('aria-label', (item.layout === 'book' ? 'Open ' : 'Enlarge ') + title);
    mount.setAttribute('aria-haspopup', 'dialog');
    const art = makeImage(item.image, title, '(max-width: 700px) 72vw, 43svh');
    art.draggable = false;
    mount.append(art);
    const label = document.createElement('figcaption');
    label.className = 'wall-label';
    const name = document.createElement('strong');
    name.textContent = title;
    const caption = document.createElement('p');
    caption.textContent = item.description;
    label.append(name, caption);
    panel.append(mount, label);
    artWallTrack.append(panel);

    if (item.layout === 'book') {
      exhibitionSpreads.append(makeBook(item, true));
      mount.addEventListener('click', () => {
        if (item.instantSpreads) {
          exhibitionBook.open = true;
          exhibitionBook.scrollIntoView({ block: 'start', behavior: 'instant' });
          return;
        }
        openFlipBook(title, bookEntries(item.pics, item.image, title, item.pageLayout === 'cover-ends'),
          () => { exhibitionBook.open = true; });
      });
      if (item.toggleVideo) {
        const videoLink = document.createElement('button');
        videoLink.type = 'button';
        labelWithArrow(videoLink, 'Watch the book in action', '↗');
        videoLink.addEventListener('click', () => {
          exhibitionVideo.append(makeVideo(item, true));
          exhibitionVideo.showModal();
        });
        label.append(videoLink);
      }
    } else {
      mount.addEventListener('click', () => openPageViewer([{ src: item.image, label: title }], 0, title));
    }
  });

}

fineViewToggle.addEventListener('click', () => {
  const showWall = exhibition.classList.contains('hidden');
  const grid = document.querySelector('#projectGrid');
  if (showWall) {
    grid.querySelectorAll('video').forEach(video => updateVideo(video, visibleVideos.get(video), false));
    if (!artWallTrack.children.length) buildExhibition(projects.fine.items);
  }
  grid.classList.toggle('hidden', showWall);
  exhibition.classList.toggle('hidden', !showWall);
  fineViewToggle.textContent = showWall ? 'Back to regular view' : 'View as gallery';
});

function openGallery(sectionKey, selectedItem) {
 const section = projects[sectionKey]; if (!section) return;
 hideAllMainPages(); galleryScreen.classList.remove('hidden');
 document.querySelector('#galleryTitle').textContent = section.title;
 exhibition.classList.add('hidden');
 fineViewToggle.classList.toggle('hidden', sectionKey !== 'fine');
 fineViewToggle.textContent = 'View as gallery';
 document.querySelector('#galleryEyebrow').textContent = section.eyebrow;
 document.querySelector('#galleryDescription').textContent = section.description;
 document.querySelector('#bookNote').classList.toggle('hidden',
   sectionKey === 'fine' || !section.items.some(item => item.layout === 'book' || item.layout === 'allergy'));
 const grid = document.querySelector('#projectGrid'); grid.innerHTML = ''; grid.className = 'project-grid gallery-'+sectionKey;
 grid.classList.remove('hidden');
 section.items.forEach(item => {
  const card = document.createElement('article'); card.className = 'project-card';
  if (item.captionBeside) card.classList.add('caption-beside');
  if (item.captionBeside === 'left') card.classList.add('caption-left');
  if (item.layout === 'book' || item.layout === 'allergy') card.classList.add('book-project');
  if (item.layout === 'loop') card.append(makeVideo(item));
  else if (item.layout === 'toggle-loop') {
   const video = makeVideo(item);
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'video-trigger';
   const updateLabel = () => button.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + item.title);
   button.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
   });
   video.addEventListener('play', updateLabel);
   video.addEventListener('pause', updateLabel);
   updateLabel();
   button.append(video);
   card.append(button);
  } else if (item.layout === 'book' || item.layout === 'allergy') {
   card.append(makeBook(item));
   if(item.toggleVideo){const toggle=document.createElement('button');toggle.className='video-toggle';labelWithArrow(toggle, 'Watch the book in action', '↓');const holder=document.createElement('div');toggle.addEventListener('click',()=>{if(holder.children.length){releaseVideo(holder.firstElementChild);holder.innerHTML='';labelWithArrow(toggle, 'Watch the book in action', '↓');}else{holder.append(makeVideo(item,true));labelWithArrow(toggle, 'Close video', '↑');}});card.append(toggle,holder);}
  } else {
   if (!item.layout && !item.captionBeside) card.classList.add('single-artwork');
   const pictures = pictureGroup(item.pics, item.layout || 'single', item.title || item.description);
   if (item.scatterStickers) prepareStickerScatter(pictures);
   card.append(pictures);
  }
  const caption = item.captionBeside ? document.createElement('div') : card;
  if(item.title){const title=document.createElement('h2');if(item.siteUrl){const link=document.createElement('a');link.href=item.siteUrl;link.target='_blank';link.rel='noopener noreferrer';link.className='website-title-link';link.textContent=item.title;title.append(link);}else title.textContent=item.title;caption.append(title);}
  const desc=document.createElement('p');desc.textContent=item.description;caption.append(desc);
  if (item.playbackHint) {
   const hint = document.createElement('p');
   hint.className = 'playback-hint';
   hint.textContent = item.playbackHint;
   caption.append(hint);
  }
  if (item.captionBeside) card.append(caption);
  grid.append(card);
 });
 const selectedCard = grid.children[section.items.indexOf(selectedItem)];
 if (selectedCard) {
   selectedCard.tabIndex = -1;
   selectedCard.setAttribute('aria-label', selectedItem.title || selectedItem.searchTitle || selectedItem.description);
   selectedCard.focus({ preventScroll: true });
   selectedCard.scrollIntoView({ block: 'start' });
 } else {
   window.scrollTo(0, 0);
 }
 galleryScreen.animate([{opacity:0,background:'#f8f5f1'},{opacity:1,background:'#fff'}],{duration:550});
}

const deskWelcome = deskScreen.querySelector('.desk-welcome');
let openingStack = null;

function fadeDeskWelcome() {
  deskWelcome.addEventListener('animationend', () => deskWelcome.classList.add('hidden'), { once: true });
  deskWelcome.classList.add('desk-welcome-timed');
}

function unpileStack(card) {
  if (openingStack) return;
  stopDeskZoom();
  openingStack = card;
  card.classList.add('opening-stack');
  card.setAttribute('aria-expanded', 'true');
  deskScreen.classList.add('unpiling');
  deskViewport.setAttribute('aria-busy', 'true');

  // Allow the .65s slide to finish, then leave the spread open for .5s.
  setTimeout(() => {
    openGallery(card.dataset.section);
    deskScreen.classList.remove('unpiling');
    card.classList.remove('opening-stack');
    card.setAttribute('aria-expanded', 'false');
    deskViewport.removeAttribute('aria-busy');
    openingStack = null;
  }, 1150);
}

deskViewport.addEventListener('click', event => {
  if (!openingStack) return;
  event.preventDefault();
  event.stopPropagation();
}, true);

document.querySelectorAll('[data-section]').forEach(card => {
  if (card.classList.contains('art-stack')) card.setAttribute('aria-expanded', 'false');

  card.addEventListener('click', () => {
    if (openingStack) return;
    const key = card.dataset.section;
    if (key === 'about' || key === 'discover') {
      hideAllMainPages();
      (key === 'about' ? aboutPage : discoverPage).classList.remove('hidden');
      window.scrollTo(0, 0);
      if (key === 'about') {
        resetAboutSticker();
        loadAboutSticker();
      }
    } else {
      unpileStack(card);
    }
  });
});

function backToDesk() {
  clearTimeout(stickerHintTimer);
  stickerHintObserver.unobserve(aboutSticker);
  for (const video of visibleVideos.keys()) {
    if (video !== deskPettyVideo) releaseVideo(video);
  }
  stickerObserver.disconnect();
  bookObserver.disconnect();
  bookPreviews.forEach(preview => preview.cancel());
  bookPreviews.clear();
  document.querySelector('#projectGrid').innerHTML = '';
  artWallTrack.replaceChildren();
  exhibitionSpreads.replaceChildren();
  hideAllMainPages();
  deskScreen.classList.remove('hidden');
  restoreDeskScroll();
  window.scrollTo(0, 0);
}
document.querySelector('#backButton').addEventListener('click', backToDesk);
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', backToDesk));


const searchStopWords = new Set('a an and any are can could for from has i in is it like looking me my of on or piece pieces please project projects show some something that the their them this to want was were what which with would you your'.split(' '));
const searchAliases = {
  ads: 'advertisement', ad: 'advertisement', advertisements: 'advertisement',
  animals: 'animal', arts: 'art', books: 'book', covers: 'cover', colors: 'color', colourful: 'colorful',
  drawings: 'drawing', fishes: 'fish', flowers: 'flower', funny: 'humor',
  grey: 'gray', greyscale: 'monochrome', grayscale: 'monochrome', fuchsia: 'pink', magenta: 'pink',
  illustrations: 'illustration', logos: 'logo', paintings: 'painting', patterns: 'pattern',
  photos: 'photography', photograph: 'photography', photographs: 'photography',
  mockups: 'mockup', posters: 'poster', prints: 'print', recipes: 'recipe', stickers: 'sticker',
  stories: 'story', websites: 'website', weird: 'quirky'
};

function searchTerms(text) {
  const words = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/\bnew[ -]+york(?:[ -]+city)?\b/g, 'nyc')
    .replace(/\bmock[ -]+ups?\b/g, 'mockup')
    .replace(/\bpop[ -]+up\b/g, 'popup')
    .replace(/\bcut[ -]+outs?\b/g, 'cutout')
    .match(/[a-z0-9]+/g) || [];
  return new Set(words.filter(word => !searchStopWords.has(word)).map(word => Object.hasOwn(searchAliases, word) ? searchAliases[word] : word));
}

const searchableProjects = Object.entries(projects).flatMap(([sectionKey, section]) => {
  const category = searchTerms(section.title);
  return section.items.map(item => ({
    sectionKey, category, item,
    title: searchTerms(item.title || item.searchTitle || ''),
    description: searchTerms(item.description),
    tags: searchTerms(item.searchTags || ''),
    colors: searchTerms(item.searchColors || '')
  }));
});

const searchTermFrequency = new Map();
for (const project of searchableProjects) {
  const terms = new Set([...project.title, ...project.colors, ...project.tags,
    ...project.description, ...project.category]);
  for (const term of terms) {
    searchTermFrequency.set(term, (searchTermFrequency.get(term) || 0) + 1);
  }
}

const recommendationHistory = new Map();
let recommendationSequence = 0;

function recommendProject(query) {
  const terms = [...searchTerms(query)];
  if (!terms.length) return null;
  const exact = searchableProjects.find(project => [...project.title].join(' ') === terms.join(' '));
  if (exact) {
    recommendationHistory.set(exact, ++recommendationSequence);
    return exact;
  }

  const ranked = searchableProjects.map(project => {
    let score = 0;
    for (const term of terms) {
      const frequency = searchTermFrequency.get(term);
      if (!frequency) continue;
      const specificity = 1 + Math.log((searchableProjects.length + 1) / (frequency + 1));
      if (project.title.has(term) || project.colors.has(term)) score += 5 * specificity;
      else if (project.tags.has(term)) score += 4 * specificity;
      else if (project.description.has(term)) score += 3 * specificity;
      else if (project.category.has(term)) score += 1.5 * specificity;
    }
    return { project, score };
  }).sort((a, b) => b.score - a.score);

  const bestScore = ranked[0]?.score || 0;
  if (!bestScore) return null;

  // Rotate closely ranked matches before showing the same project again.
  let selected = ranked[0].project;
  for (const { project, score } of ranked) {
    if (score < bestScore * .8) break;
    if ((recommendationHistory.get(project) || 0) < (recommendationHistory.get(selected) || 0)) {
      selected = project;
    }
  }
  recommendationHistory.set(selected, ++recommendationSequence);
  return selected;
}

const artworkColorFallbacks = {
  purple: [104, 60, 128], green: [52, 110, 66], cream: [237, 224, 190],
  black: [25, 25, 25], white: [244, 244, 244], gray: [100, 100, 100],
  red: [174, 38, 49], blue: [33, 92, 161], yellow: [236, 200, 46],
  navy: [21, 39, 82], orange: [217, 89, 41], pink: [199, 109, 151],
  mauve: [153, 115, 146], teal: [28, 123, 118]
};

function sampleArtworkColor(image) {
  const canvas = document.createElement('canvas');
  const size = 40;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.drawImage(image, 0, 0, size, size);
  const pixels = context.getImageData(0, 0, size, size).data;
  const colors = new Map();
  let best;

  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 190) continue;
    const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const light = Math.max(...rgb);
    const saturation = light - Math.min(...rgb);
    const weight = light > 230 && saturation < 22 ? .03 : .4 + saturation / 90;
    const key = rgb.map(value => value >> 5).join(',');
    if (!colors.has(key)) colors.set(key, { rgb, score: 0 });
    const bucket = colors.get(key);
    bucket.score += weight;
    if (!best || bucket.score > best.score) best = bucket;
  }

  return best?.rgb;
}

function setArtworkAccent(result, rgb) {
  const light = rgb.map(value => {
    const channel = value / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  const luminance = .2126 * light[0] + .7152 * light[1] + .0722 * light[2];
  result.style.setProperty('--art-accent', `rgb(${rgb.join(', ')})`);
  result.style.setProperty('--art-button-text', luminance > .179 ? '#000' : '#fff');
}

const discoverForm = document.querySelector('#discoverForm');
const discoverSubmit = document.querySelector('#discoverSubmit');
const discoverQuery = document.querySelector('#discoverQuery');
const discoverResult = document.querySelector('#discoverResult');
const discoverStatus = document.querySelector('#discoverStatus');
const discoverOpen = document.querySelector('#discoverOpen');
const discoverTitle = document.querySelector('#discoverTitle');
let recommendation = null;
let searchPulse;

discoverQuery.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  if (!event.repeat) discoverForm.requestSubmit();
});

discoverForm.addEventListener('submit', event => {
  event.preventDefault();
  searchPulse?.cancel();
  const reduced = prefersReducedMotion();
  searchPulse = discoverSubmit.animate([
    { scale: 1, backgroundColor: 'var(--discovery-pink)' },
    { scale: reduced ? 1 : 1.05, backgroundColor: '#e66fa9' },
    { scale: 1, backgroundColor: 'var(--discovery-pink)' }
  ], { duration: 260, easing: 'ease-in-out' });

  recommendation = recommendProject(discoverQuery.value);
  discoverResult.classList.toggle('hidden', !recommendation);
  if (!recommendation) {
    discoverStatus.textContent = 'No close match. Try a subject, color, or medium, like fish, purple, or collage.';
    return;
  }

  const { item, sectionKey } = recommendation;
  const title = item.title || item.searchTitle || item.description.split(',')[0];
  const image = document.querySelector('#discoverImage');
  setArtworkSource(image, item.image, 'gallery', '(max-width: 650px) 90vw, 65vw');
  image.alt = title;
  document.querySelector('#discoverCategory').textContent = projects[sectionKey].title;
  discoverTitle.textContent = title;
  document.querySelector('#discoverDescription').textContent = item.title || item.searchTitle ? item.description : '';
  discoverStatus.textContent = '';
  const colorName = [...recommendation.colors, ...recommendation.tags]
    .find(color => Object.hasOwn(artworkColorFallbacks, color));
  setArtworkAccent(discoverResult, artworkColorFallbacks[colorName] || [23, 21, 21]);
  image.decode().then(() => {
    if (recommendation?.item !== item) return;
    const color = sampleArtworkColor(image);
    if (color) setArtworkAccent(discoverResult, color);
  }).catch(() => {
    // Local file previews can restrict access to canvas pixels.
  });
  const pulse = searchPulse;
  pulse.finished.then(() => {
    if (searchPulse !== pulse || discoverPage.classList.contains('hidden')) return;
    discoverTitle.focus({ preventScroll: true });
    discoverResult.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  }, () => {});
});

discoverOpen.addEventListener('click', () => {
  if (recommendation) openGallery(recommendation.sectionKey, recommendation.item);
});

startIntro();
