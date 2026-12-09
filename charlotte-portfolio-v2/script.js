const introScreen = document.querySelector('#introScreen');
const deskScreen = document.querySelector('#deskScreen');
const galleryScreen = document.querySelector('#galleryScreen');
const aboutPage = document.querySelector('#aboutPage');
const discoverPage = document.querySelector('#discoverPage');
const enterButton = document.querySelector('#enterButton');
const nameText = document.querySelector('#nameText');
const enterPrompt = document.querySelector('#enterPrompt');
const introCounter = document.querySelector('#introCounter');
const deskWorld = document.querySelector('#deskWorld');
const deskViewport = document.querySelector('#deskViewport');
let introClicks = 0;
let introReadyToEnter = false;

// Three clicks reveal the temporary name distortions. A separate action then
// takes visitors into the workspace, so the transition is clear and intentional.
enterButton.addEventListener('click', () => {
  if (introReadyToEnter) return;
  introClicks++;
  const effects = ['warp-one', 'warp-two', 'warp-three'];
  enterButton.classList.remove('warp-one', 'warp-two', 'warp-three');
  enterButton.classList.add(effects[introClicks - 1]);
  introCounter.textContent = `0${Math.min(introClicks + 1, 3)} / 03`;

  if (introClicks === 1) nameText.textContent = 'CHARLOTTE';
  if (introClicks === 2) nameText.textContent = 'C H A R';

  if (introClicks >= 3) {
    introReadyToEnter = true;
    nameText.textContent = 'CHARLOTTE';
    enterButton.disabled = true;
    enterButton.classList.add('intro-finished');
    enterPrompt.classList.add('hidden');
    document.querySelector('#introSmall').classList.add('hidden');
    introCounter.classList.add('hidden');
    window.setTimeout(() => {
      document.querySelector('#introNext').classList.remove('hidden');
      document.querySelector('#introNext').classList.add('intro-next-visible');
    }, 650);
  }
});

document.querySelector('#portfolioEnter').addEventListener('click', () => {
  introScreen.classList.add('intro-leaving');
  window.setTimeout(() => {
    introScreen.classList.add('hidden');
    deskScreen.classList.remove('hidden');
    deskScreen.classList.add('desk-arriving');
    window.setTimeout(() => deskScreen.classList.remove('desk-arriving'), 700);
  }, 450);
});

// Click + hold + drag to explore the oversized desk. A small movement threshold
// prevents a drag from accidentally activating a paper/card when the pointer is released.
let isDraggingDesk = false;
let dragStartX = 0;
let dragStartY = 0;
let worldStartX = 0;
let worldStartY = 0;
let deskOffsetX = 0;
let deskOffsetY = 0;
let didDragDesk = false;
const dragThreshold = 6;

function clampDeskOffset(x, y) {
  const maxX = Math.max(0, (1700 - deskViewport.clientWidth) / 2);
  const maxY = Math.max(0, (1250 - deskViewport.clientHeight) / 2);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y))
  };
}

function updateDeskPosition() {
  deskWorld.style.transform = `translate(${deskOffsetX}px, ${deskOffsetY}px)`;
}

deskViewport.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 && event.pointerType === 'mouse') return;
  isDraggingDesk = true;
  didDragDesk = false;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  worldStartX = deskOffsetX;
  worldStartY = deskOffsetY;
  deskViewport.classList.add('is-dragging');
  deskViewport.setPointerCapture(event.pointerId);
});

deskViewport.addEventListener('pointermove', (event) => {
  if (!isDraggingDesk) return;
  const deltaX = event.clientX - dragStartX;
  const deltaY = event.clientY - dragStartY;
  if (Math.abs(deltaX) > dragThreshold || Math.abs(deltaY) > dragThreshold) {
    didDragDesk = true;
  }
  const next = clampDeskOffset(worldStartX + deltaX, worldStartY + deltaY);
  deskOffsetX = next.x;
  deskOffsetY = next.y;
  updateDeskPosition();
});

function finishDeskDrag(event) {
  if (!isDraggingDesk) return;
  isDraggingDesk = false;
  deskViewport.classList.remove('is-dragging');
  if (deskViewport.hasPointerCapture(event.pointerId)) {
    deskViewport.releasePointerCapture(event.pointerId);
  }
}
deskViewport.addEventListener('pointerup', finishDeskDrag);
deskViewport.addEventListener('pointercancel', finishDeskDrag);

// Suppress the click generated at the end of a real drag, but preserve ordinary clicks.
deskViewport.addEventListener('click', (event) => {
  if (didDragDesk) {
    event.preventDefault();
    event.stopPropagation();
    didDragDesk = false;
  }
}, true);

const projects = {
  graphic: {
    title: 'Graphic Design', eyebrow: 'SELECTED WORK / 01',
    description: 'Layouts, compositions, editorial design, and visual experiments.',
    items: [
      { title: 'Safety On Board', type: 'Editorial / Information Design', image: 'images/safety-on-board.png', description: 'An airline safety information poster using a bold yellow-and-black palette, archival imagery, and editorial typography to organize important passenger information.' },
      { title: 'Apple Butter', type: 'Graphic Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with the Apple Butter artwork and add a short description of your process.' },
      { title: 'Allergy Book', type: 'Editorial Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with the Allergy Book artwork and add a short description of your process.' },
      { title: 'WHO CARES NY', type: 'Graphic Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with the WHO CARES NY artwork and add a short description of your process.' },
      { title: 'The Book of Sand', type: 'Editorial Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with The Book of Sand artwork and add a short description of your process.' },
      { title: 'SENT Loungewear', type: 'Graphic Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with the SENT Loungewear artwork and add a short description of your process.' },
      { title: 'Seed Covers', type: 'Cover Design', image: 'images/safety-on-board.png', description: 'Project image placeholder. Replace this with the Seed Covers artwork and add a short description of your process.' }
    ]
  },
  branding: {
    title: 'Branding', eyebrow: 'SELECTED WORK / 02',
    description: 'Identity systems, visual languages, and brand applications.',
    items: [
      { title: 'J&C Consulting', type: 'Brand Identity', image: 'images/j-and-c-consulting.png', description: 'A branding project for J&C Consulting. Add details about the brief, audience, and identity decisions here.' },
      { title: 'Gesher Campus Care', type: 'Branding', image: 'images/j-and-c-consulting.png', description: 'Project image placeholder. Add the final artwork and a short description of your process here.' },
      { title: 'Soup Sisters', type: 'Branding', image: 'images/j-and-c-consulting.png', description: 'Project image placeholder. Add the final artwork and a short description of your process here.' },
      { title: 'Bar Mitzvah Invitation', type: 'Invitation Design', image: 'images/j-and-c-consulting.png', description: 'Project image placeholder. Add the final artwork and a short description of your process here.' }
    ]
  },
  illustration: {
    title: 'Illustration', eyebrow: 'SELECTED WORK / 03',
    description: 'Illustration, pattern, and image-making experiments.',
    items: [
      { title: 'The Floor is Lava', type: 'Illustration / Publication', image: 'images/the-floor-is-lava.png', description: 'An energetic illustrated project built around movement, play, and a bold orange-and-blue visual world.' },
      { title: 'Animal Stickers', type: 'Illustration', image: 'images/the-floor-is-lava.png', description: 'Project image placeholder. Add the final artwork and a short description of your process here.' },
      { title: 'Ocean Patterns', type: 'Pattern Design', image: 'images/the-floor-is-lava.png', description: 'Project image placeholder. Add the final artwork and a short description of your process here.' }
    ]
  },
  web: {
    title: 'Web Design', eyebrow: 'SELECTED WORK / 04',
    description: 'Websites, digital experiences, and UI/UX explorations.',
    items: [
      // Add each live website address in siteUrl when you are ready.
      // Add a screen recording filename in video if you want to show a recording instead of a still image.
      { title: 'A Year at The New Yorker', type: 'Web Design / Editorial', image: 'images/year-at-the-new-yorker.png', video: '', siteUrl: '', description: 'An editorial web experience celebrating a year of The New Yorker covers. The layout uses a collage of covers and oversized typography.' },
      { title: 'Miznon Menu', type: 'Web Design', image: 'images/year-at-the-new-yorker.png', video: '', siteUrl: '', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' },
      { title: 'Roasted Squash Recipe', type: 'Web Design', image: 'images/year-at-the-new-yorker.png', video: '', siteUrl: '', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' },
      { title: 'Get Petty', type: 'Interactive Website', image: 'images/year-at-the-new-yorker.png', video: '', siteUrl: '', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' }
    ]
  },
  fine: {
    title: 'Fine Arts', eyebrow: 'SELECTED WORK / 05',
    description: 'A collection of work made with different materials and processes.',
    items: [
      { title: '', type: '', image: 'images/fine-arts-cover.jpeg', description: 'A colorful mixed-media artwork made from layered, textured marks. Add the title and materials when you are ready.' }
    ]
  }
};

function hideAllMainPages() {
  [deskScreen, galleryScreen, aboutPage, discoverPage].forEach(page => page.classList.add('hidden'));
}
function openGallery(sectionKey) {
  const section = projects[sectionKey];
  if (!section) return;
  hideAllMainPages();
  galleryScreen.classList.remove('hidden');
  document.querySelector('#galleryTitle').textContent = section.title;
  document.querySelector('#galleryEyebrow').textContent = section.eyebrow;
  document.querySelector('#galleryDescription').textContent = section.description;
  document.querySelector('#galleryIndex').textContent = `0${Object.keys(projects).indexOf(sectionKey) + 1} / 05`;
  const grid = document.querySelector('#projectGrid');
  grid.innerHTML = '';
  section.items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'project-card';

    // The preview opens project details. Web projects can use a video recording
    // instead of a still screenshot by adding a filename to item.video above.
    const preview = document.createElement('button');
    preview.className = 'project-preview';
    preview.type = 'button';
    preview.setAttribute('aria-label', `View details for ${item.title || 'fine art piece'}`);

    if (sectionKey === 'web' && item.video) {
      const video = document.createElement('video');
      video.src = item.video;
      video.poster = item.image;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      preview.append(video);
    } else {
      const image = document.createElement('img');
      image.src = item.image;
      image.alt = item.title || 'Fine art portfolio piece';
      preview.append(image);
    }

    const title = document.createElement('h2');
    if (sectionKey === 'web') {
      const link = document.createElement('a');
      link.className = 'website-title-link';
      link.textContent = item.title;
      if (item.siteUrl) {
        link.href = item.siteUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = 'Open the live website in a new tab';
      } else {
        link.href = '#';
        link.title = 'Add this project’s live website URL in script.js';
        link.classList.add('link-coming-soon');
        link.addEventListener('click', (event) => event.preventDefault());
      }
      title.append(link);
    } else {
      title.textContent = item.title;
    }

    const type = document.createElement('p');
    type.textContent = item.type;
    preview.addEventListener('click', () => openModal(item, section.title));
    card.append(preview, title, type);
    grid.append(card);
  });
  window.scrollTo(0, 0);
}

document.querySelectorAll('[data-section]').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.section;
    if (key === 'about') {
      hideAllMainPages(); aboutPage.classList.remove('hidden'); window.scrollTo(0, 0);
    } else if (key === 'discover') {
      hideAllMainPages(); discoverPage.classList.remove('hidden'); window.scrollTo(0, 0);
    } else openGallery(key);
  });
});
function backToDesk() {
  hideAllMainPages();
  deskScreen.classList.remove('hidden');
  window.scrollTo(0, 0);
}
document.querySelector('#backButton').addEventListener('click', backToDesk);
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', backToDesk));

const modal = document.querySelector('#projectModal');
function openModal(item, category) {
  document.querySelector('#modalImage').src = item.image;
  document.querySelector('#modalImage').alt = item.title || 'Fine art portfolio piece';
  document.querySelector('#modalCategory').textContent = category.toUpperCase();
  document.querySelector('#modalTitle').textContent = item.title || 'Fine Arts';
  document.querySelector('#modalDescription').textContent = item.description;
  modal.classList.remove('hidden');
}
function closeModal() { modal.classList.add('hidden'); }
document.querySelector('#modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
