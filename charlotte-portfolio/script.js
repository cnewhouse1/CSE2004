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

// Three clicks change the temporary name treatment before entering the desk.
enterButton.addEventListener('click', () => {
  introClicks++;
  const effects = ['warp-one', 'warp-two', 'warp-three'];
  enterButton.classList.remove('warp-one', 'warp-two', 'warp-three');
  enterButton.classList.add(effects[introClicks - 1]);
  introCounter.textContent = `0${Math.min(introClicks + 1, 3)} / 03`;
  if (introClicks === 1) nameText.textContent = 'CHARLOTTE';
  if (introClicks === 2) nameText.textContent = 'C H A R';
  if (introClicks >= 3) {
    nameText.textContent = 'CHARLOTTE';
    enterPrompt.textContent = 'WELCOME IN ✳';
    setTimeout(() => {
      introScreen.classList.add('hidden');
      deskScreen.classList.remove('hidden');
    }, 450);
  }
});

// Pan the oversized desk gently in response to pointer position.
deskViewport.addEventListener('pointermove', (event) => {
  if (window.innerWidth < 700) return;
  const bounds = deskViewport.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  deskWorld.style.transform = `translate(${-x * 115}px, ${-y * 85}px)`;
});
deskViewport.addEventListener('pointerleave', () => {
  deskWorld.style.transform = 'translate(0, 0)';
});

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
      { title: 'A Year at The New Yorker', type: 'Web Design / Editorial', image: 'images/year-at-the-new-yorker.png', description: 'An editorial web experience celebrating a year of The New Yorker covers. The layout uses a collage of covers and oversized typography.' },
      { title: 'Miznon Menu', type: 'Web Design', image: 'images/year-at-the-new-yorker.png', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' },
      { title: 'Roasted Squash Recipe', type: 'Web Design', image: 'images/year-at-the-new-yorker.png', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' },
      { title: 'Get Petty', type: 'Interactive Website', image: 'images/year-at-the-new-yorker.png', description: 'Project image placeholder. Add the final website screenshot and a short description of your process here.' }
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
  section.items.forEach((item, index) => {
    const card = document.createElement('button');
    card.className = 'project-card';
    card.type = 'button';
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.title || 'Fine art portfolio piece';
    const title = document.createElement('h2');
    title.textContent = item.title;
    const type = document.createElement('p');
    type.textContent = item.type;
    card.append(image, title, type);
    card.addEventListener('click', () => openModal(item, section.title));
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
