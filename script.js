const introScreen = document.querySelector('#introScreen');
const deskScreen = document.querySelector('#deskScreen');
const galleryScreen = document.querySelector('#galleryScreen');
const aboutPage = document.querySelector('#aboutPage');
const discoverPage = document.querySelector('#discoverPage');
const enterButton = document.querySelector('#enterButton');
const nameText = document.querySelector('#nameText');
const enterPrompt = document.querySelector('#enterPrompt');
const deskWorld = document.querySelector('#deskWorld');
const deskViewport = document.querySelector('#deskViewport');
enterButton.addEventListener('click', () => {
  enterButton.disabled = true;
  const effects = ['warp-one','warp-two','warp-three'];
  effects.forEach((effect, i) => setTimeout(() => {
    enterButton.classList.remove(...effects);
    enterButton.classList.add(effect);
  }, i * 500));
  setTimeout(() => {
    introScreen.classList.add('intro-leaving');
    setTimeout(() => {
      introScreen.classList.add('hidden');
      deskScreen.classList.remove('hidden');
      deskScreen.classList.add('desk-arriving');
    }, 450);
  }, 1500);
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
  if (deskScreen.classList.contains('unpiling')) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;
  isDraggingDesk = true;
  didDragDesk = false;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  worldStartX = deskOffsetX;
  worldStartY = deskOffsetY;


});

deskViewport.addEventListener('pointermove', (event) => {
  if (!isDraggingDesk) return;
  const deltaX = event.clientX - dragStartX;
  const deltaY = event.clientY - dragStartY;
  if (Math.abs(deltaX) > dragThreshold || Math.abs(deltaY) > dragThreshold) {
    didDragDesk = true;
    deskViewport.classList.add("is-dragging");
    deskViewport.setPointerCapture(event.pointerId);
  }
  if (!didDragDesk) return;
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

// Real artwork and descriptions are stored in projects.js.
const stackImages = {
 graphic: [projects.graphic.items[0].image, projects.graphic.items[3].pics[0], projects.graphic.items[3].pics[1]],
 branding: [projects.branding.items[0].image, projects.branding.items[1].image, projects.branding.items[2].image],
 illustration: [projects.illustration.items[2].image, projects.illustration.items[0].pics[1], projects.illustration.items[0].pics[0]],
 web: projects.web.items.slice(0,3).map(item => item.image),
 fine: [projects.fine.items[0].image, projects.fine.items[1].image]
};
Object.keys(stackImages).forEach(key => {
 const holder = document.querySelector(`[data-section="${key}"] .card-image`);
 holder.innerHTML = '';
 stackImages[key].forEach((src,i) => {
   const sheet = document.createElement('span');
   sheet.className = 'stack-layer layer-' + i;
   const image = makeImage(src, '');
   image.loading = 'eager';
   image.draggable = false;
   sheet.append(image);
   holder.append(sheet);
 });
});
function hideAllMainPages() {
  [deskScreen, galleryScreen, aboutPage, discoverPage].forEach(page => page.classList.add('hidden'));
}
function makeImage(src, alt) {
 const image = document.createElement('img'); image.src = src; image.alt = alt; image.loading = 'lazy';
 return image;
}
function makeVideo(item, controls = false) {
 const video = document.createElement('video'); video.src = item.video; video.poster = item.image; video.muted = true; video.playsInline = true; video.autoplay = true; video.loop = !controls; video.controls = controls; return video;
}
function pictureGroup(pics, layout, title) {
 const group = document.createElement('div'); group.className = 'picture-group '+layout;
 pics.forEach(src => group.append(makeImage(src,title))); return group;
}
const pageViewer = document.querySelector('#pageViewer');
const enlargedPage = document.querySelector('#enlargedPage');
pageViewer.addEventListener('click', event => {
  if (event.target === pageViewer) pageViewer.close();
});

const bookPreviews = new Map();
const bookObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const preview = bookPreviews.get(entry.target);
    if (!preview) return;
    if (entry.intersectionRatio >= 0.35) preview.start();
    else preview.cancel();
  });
}, { threshold: 0.35 });

function makeBook(item) {
  const book = document.createElement('div');
  book.className = 'book-preview';
  const covers = item.covers || [item.image];
  const title = item.title || item.description;
  let timer;
  let expanded = false;
  const coverButtons = [];

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }

  function setExpanded(next) {
    cancel();
    bookObserver.unobserve(book);
    bookPreviews.delete(book);
    expanded = next;
    book.classList.toggle('book-expanded', expanded);
    coverButtons.forEach(button => button.setAttribute('aria-expanded', String(expanded)));
  }

  covers.forEach((cover, index) => {
    const group = document.createElement('div');
    group.className = 'book-group';
    const pages = item.split
      ? item.pics.slice(index * item.split, (index + 1) * item.split)
      : item.pics;
    const columns = item.split ? Math.ceil(pages.length / 2) : pages.length === 3 ? 3 : 2;
    group.style.setProperty('--page-columns', columns);
    if (pages.length === 3) group.classList.add('three-page-book');

    pages.forEach((src, pageIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      const isCover = src === cover;
      const bookTitle = covers.length > 1 ? title + ', book ' + (index + 1) : title;
      const label = bookTitle + (isCover ? ', cover' : ', page ' + (pageIndex + 1));
      button.className = isCover ? 'book-cover' : 'book-page';
      button.append(makeImage(src, label));

      if (isCover) {
        coverButtons.push(button);
        button.setAttribute('aria-expanded', 'false');
        button.addEventListener('click', () => setExpanded(!expanded));
      } else {
        button.setAttribute('aria-label', 'Enlarge ' + label);
        button.addEventListener('click', () => {
          enlargedPage.src = src;
          enlargedPage.alt = label;
          pageViewer.showModal();
        });
      }
      group.append(button);
    });
    book.append(group);
  });

  if (covers.length > 1) book.classList.add('book-duo');

  bookPreviews.set(book, {
    start() {
      if (timer === undefined) timer = setTimeout(() => setExpanded(true), 3000);
    },
    cancel
  });
  bookObserver.observe(book);
  return book;
}

function openGallery(sectionKey) {
 const section = projects[sectionKey]; if (!section) return;
 hideAllMainPages(); galleryScreen.classList.remove('hidden');
 document.querySelector('#galleryTitle').textContent = section.title;
 document.querySelector('#galleryEyebrow').textContent = section.eyebrow;
 document.querySelector('#galleryDescription').textContent = section.description;
 document.querySelector('#bookNote').classList.toggle('hidden',
   !section.items.some(item => item.layout === 'book' || item.layout === 'allergy'));
 const grid = document.querySelector('#projectGrid'); grid.innerHTML = ''; grid.className = 'project-grid gallery-'+sectionKey;
 section.items.forEach(item => {
  const card = document.createElement('article'); card.className = 'project-card';
  if (item.layout === 'loop') card.append(makeVideo(item));
  else if (item.layout === 'clickvideo') {
   const button = document.createElement('button'); button.className='video-trigger'; button.append(makeImage(item.image,item.title)); button.setAttribute('aria-label','Play '+item.title); button.addEventListener('click',()=>button.replaceWith(makeVideo(item))); card.append(button);
  } else if (item.layout === 'book' || item.layout === 'allergy') {
   card.append(makeBook(item));
   if(item.toggleVideo){const toggle=document.createElement('button');toggle.className='video-toggle';toggle.textContent='Watch the book in action ↓';const holder=document.createElement('div');toggle.addEventListener('click',()=>{if(holder.children.length){holder.innerHTML='';toggle.textContent='Watch the book in action ↓';}else{holder.append(makeVideo(item,true));toggle.textContent='Close video ↑';}});card.append(toggle,holder);}
  } else {
   if (!item.layout) card.classList.add('single-artwork');
   card.append(pictureGroup(item.pics, item.layout || 'single', item.title || item.description));
  }
  if(item.title){const title=document.createElement('h2');if(item.siteUrl){const link=document.createElement('a');link.href=item.siteUrl;link.target='_blank';link.rel='noopener noreferrer';link.className='website-title-link';link.textContent=item.title;title.append(link);}else title.textContent=item.title;card.append(title);}
  const desc=document.createElement('p');desc.textContent=item.description;card.append(desc);grid.append(card);
 }); window.scrollTo(0,0);
 galleryScreen.animate([{opacity:0,background:'#f8f5f1'},{opacity:1,background:'#fff'}],{duration:550});
}

document.querySelectorAll('[data-section]').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.section;
    if (key === 'about') {
      hideAllMainPages(); aboutPage.classList.remove('hidden'); window.scrollTo(0, 0);
    } else if (key === 'discover') {
      hideAllMainPages(); discoverPage.classList.remove('hidden'); window.scrollTo(0, 0);
    } else if (!deskScreen.classList.contains('unpiling')) {
      deskScreen.classList.add('unpiling');
      card.classList.add('opening-stack');
      setTimeout(() => {
        openGallery(key);
        card.classList.remove('opening-stack');
        deskScreen.classList.remove('unpiling');
      }, 720);
    }
  });
});
function backToDesk() {
  bookObserver.disconnect();
  bookPreviews.forEach(preview => preview.cancel());
  bookPreviews.clear();
  document.querySelector('#projectGrid').innerHTML = '';
  hideAllMainPages();
  deskScreen.classList.remove('hidden');
  window.scrollTo(0, 0);
}
document.querySelector('#backButton').addEventListener('click', backToDesk);
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', backToDesk));

