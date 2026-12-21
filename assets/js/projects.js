/* =========================================================
   projects.js — renders project grid (index) and project page
   ========================================================= */

/* ── Shared helpers ──────────────────────────────────── */

const _camIcon = `<svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;

/* Called from onerror on any <img> — replaces the broken image with a styled placeholder */
window._imgErr = function(el, label, cls) {
  const ph = document.createElement('div');
  ph.className = cls || 'thumb-placeholder';
  ph.innerHTML = _camIcon + (label ? `<span>${label}</span>` : '');
  el.parentNode.replaceChild(ph, el);
};

function _placeholderHtml(label, className) {
  const cls = className || 'thumb-placeholder';
  return `<div class="${cls}">${_camIcon}${label ? `<span>${label}</span>` : ''}</div>`;
}

function imgOrPlaceholder(src, alt, className) {
  const cls = className || 'thumb-placeholder';
  const safeAlt = (alt || '').replace(/'/g, '&#39;');
  if (!src) return _placeholderHtml(alt, cls);
  return `<img src="${src}" alt="${safeAlt}" loading="lazy"
               onerror="_imgErr(this,'${safeAlt}','${cls}')">`;
}

/* Pinta el texto de cabecera (array de párrafos) con textContent */
function _fillIntro(el, intro) {
  if (!el) return;
  const paras = (Array.isArray(intro) ? intro : [intro])
    .map(s => String(s || '').trim()).filter(Boolean);
  el.innerHTML = '';
  paras.forEach(s => {
    const p = document.createElement('p');
    p.textContent = s; /* textContent: escapa solo cosas como "<3" */
    el.appendChild(p);
  });
}

function _fileProtocolNote() {
  return `<p class="grid-note">${SITE.lang === 'es'
    ? 'Los proyectos no pueden cargarse abriendo el HTML directamente. Arranca preview.bat (o cualquier servidor local) o mira la web publicada.'
    : 'Projects cannot load when opening the HTML file directly. Run preview.bat (or any local server) or check the published site.'}</p>`;
}

/* ── Index page — projects grid ──────────────────────── */

function renderGridHeader() {
  const page = document.body.dataset.page;
  const header = document.querySelector('.page-header');
  if (!header) return;
  const copy = SITE.content[page === 'index' ? 'home' : page];
  header.querySelector('h1').textContent = t(copy.title);
  _fillIntro(header.querySelector('.home-intro'), t(copy.intro));
  header.querySelectorAll('[data-action]').forEach(a => {
    a.textContent = t(SITE.content.actions[a.dataset.action]);
  });
}

function projectLink(p) {
  const href = p.external || `project.html?id=${p.id}`;
  const external = p.external ? ' target="_blank" rel="noopener"' : '';
  const label = p.external ? t(p.tagline) : t(SITE.content.actions.project);
  const name = [label, t(p.title)].filter(Boolean).join(' · ').replace(/"/g, '&quot;');
  return `<a href="${href}" aria-label="${name}"${external}>${label}</a>`;
}

function cardHtml({ title, role, image, copy, links, id }) {
  return `<article class="project-card"${id ? ` id="${id}"` : ''}>
    <div class="card-heading">
      <div class="card-art">${imgOrPlaceholder(image, '', 'thumb-placeholder')}</div>
      <div class="card-info">
        ${role ? `<p class="card-role">${role}</p>` : ''}
        <h2>${title}</h2>
      </div>
    </div>
    ${copy ? `<p class="card-copy">${copy}</p>` : ''}
    <div class="action-links">${links}</div>
  </article>`;
}

function renderCard(p) {
  return cardHtml({
    title: t(p.title), role: p.external ? '' : t(p.tagline), image: p.thumbnail,
    copy: t(p.contribution), links: projectLink(p)
  });
}

function renderProjectsGrid() {
  renderNav('projects');
  renderFooter();
  document.querySelector('.location').textContent=SITE.lang==='es'?'Las Palmas de Gran Canaria, España · Disponibilidad para traslado · Unity / Unreal Engine':'Las Palmas de Gran Canaria, Spain · Open to relocation · Unity / Unreal Engine';

  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (SITE.fileProtocol) {
    grid.innerHTML = _fileProtocolNote();
    return;
  }

  const cats   = SITE.content.categories || {};
  const groups = {};
  const order  = [];

  SITE.projects.filter(p => !p.hidden).forEach(p => {
    const cat = p.category || 'professional';
    if (!groups[cat]) { groups[cat] = []; order.push(cat); }
    groups[cat].push(p);
  });

  let html = '';
  order.forEach((cat, i) => {
    const label = t(cats[cat]) || cat;
    // Professional first: no header if it's the only section
    const showHeader = cat !== 'professional' || order.length > 1;
    if (showHeader) {
      html += `<div class="category-header${cat === 'professional' ? '' : ' category-header--alt'}">`
            + `<span>${label}</span></div>`;
    }
    html += groups[cat].map(renderCard).join('');
  });

  grid.innerHTML = html;
}

function getProjectId() {
  return new URLSearchParams(window.location.search).get('id');
}

function renderProjectPage() {
  const game = SITE.projects.find(p => p.id === getProjectId() && !p.hidden);
  if (!game || game.external) {
    location.replace(game?.external || 'index.html');
    return;
  }
  renderNav('projects');
  renderFooter();
  setMetadata(t(game.title), t(game.tagline));
  document.querySelector('.back-link span').textContent = t(SITE.content.nav.projects);
  document.getElementById('project-title').textContent = t(game.title);
  renderProjectBody(game);
  renderMoreProjects(game.id);
}

function renderProjectBody(project) {

  /* Media: el vídeo o imagen del proyecto, único protagonista de la cabecera */
  const mediaEl = document.getElementById('project-media');
  if (project.heroType==='youtube') {
    mediaEl.innerHTML='<a class="trailer" target="_blank" rel="noopener" href="'+project.hero+'"><img alt="" src="'+project.thumbnail+'"><span>▶ &nbsp; YouTube ↗</span></a>';
  } else mediaEl.innerHTML = _mediaHtml(project.hero, project.heroType, t(project.title));

  /* Data (year, role, etc.) + intro debajo: juntos igualan la altura del vídeo */
  const dataEl = document.getElementById('project-data');
  const introHtml = project.intro
    ? `<div class="data-intro">${t(project.intro).split('\n\n').map(p => `<p>${p.trim()}</p>`).join('')}</div>`
    : '';
  dataEl.innerHTML = `<dl>${
    (project.data || []).map(item => `
      <div>
        <dt>${t(item.label)}</dt>
        <dd>${item.value}</dd>
      </div>
    `).join('')
  }</dl>${introHtml}`;

  /* 3. Text left + image right (detail-image: none -> solo texto) */
  const detailEl = document.getElementById('project-detail');
  if (detailEl && project.detail) {
    const textHtml = `
      <div class="detail-text">
        ${t(project.detail.text).split('\n\n').map(p => `<p>${p.trim()}</p>`).join('')}
      </div>`;
    detailEl.classList.toggle('text-only', !project.detail.image);
    detailEl.innerHTML = project.detail.image
      ? `${textHtml}
         <div class="detail-image">
           <img src="${project.detail.image}" alt="${project.detail.imageAlt || ''}"
                onerror="_imgErr(this,'','detail-placeholder')">
         </div>`
      : textHtml;
  }

  /* 4. Gallery (up to 6 images, 3 per row) */
  const galleryEl = document.getElementById('project-gallery');
  if (galleryEl && project.gallery && project.gallery.length) {
    /* Missing gallery files just disappear (folders rarely have all of them).
       Portrait shots (mobile games) keep their aspect ratio instead of the 4:3 crop. */
    galleryEl.innerHTML = project.gallery.slice(0, 6).map((src, i) =>
      `<img src="${src}" alt="Gallery image ${i + 1}" onerror="this.remove()"
            onload="if(this.naturalHeight>this.naturalWidth)this.classList.add('is-portrait')">`
    ).join('');
  }
}

function renderMoreProjects(id) {
  const others = SITE.projects.filter(p => p.id !== id && !p.hidden).slice(0, 3);
  const moreLabel = document.getElementById('more-label');
  if (moreLabel) moreLabel.textContent = SITE.lang === 'es' ? 'Más proyectos' : 'More projects';
  const moreSection = document.querySelector('.more-projects');
  if (moreSection) moreSection.style.display = others.length ? '' : 'none';
  const moreGrid = document.getElementById('more-grid');
  if (moreGrid) {
    moreGrid.innerHTML = others.map(renderCard).join('');
  }
}

/* ── renderPage() — called by main.js after data loads ── */

function setMetadata(label, summary) {
  const site = SITE.content.site;
  const identity = site.name + ' | ' + t(site.tagline);
  document.title = label ? label + ' | ' + identity : identity;
  document.querySelector('meta[name="description"]').content =
    [site.name + ', ' + t(site.tagline), label, summary].filter(Boolean).join('. ');
}

function renderPage() {
  const body = document.body.dataset.page;
  const c = SITE.content;
  if (body === 'index') setMetadata('', t(c.home.summary));
  if (body === 'about') setMetadata(t(c.about.title), t(c.about.summary));
  if (body === 'resume') setMetadata(t(c.resume.title), t(c.resume.summary));
  if      (body === 'index')   renderProjectsGrid();
  else if (body === 'project') renderProjectPage();
  else if (body === 'about')   renderAboutPage();
  else if (body === 'resume')  renderResumePage();
}

/* ── About page ──────────────────────────────────────── */

function renderAboutPage() {
  renderNav('about');
  renderFooter();

  const a = SITE.content.about;

  const titleEl = document.getElementById('about-title');
  if (titleEl) titleEl.textContent = t(a.title);

  document.getElementById('skills-title').textContent = t(a.skillsLabel);
  document.getElementById('contact-title').textContent = t(a.contactLabel);

  const bioEl = document.getElementById('about-bio');
  if (bioEl) {
    bioEl.innerHTML = (Array.isArray(a.bio) ? a.bio : [a.bio])
      .map(para => `<p>${t(para)}</p>`)
      .join('');
  }

  const skillsEl = document.getElementById('about-skills');
  if (skillsEl) {
    skillsEl.innerHTML = (Array.isArray(a.skills) ? a.skills : t(a.skills) || [])
      .map(s => `<span class="skill-tag">${s}</span>`)
      .join('');
  }

  const contactEl = document.getElementById('about-contact');
  if (contactEl && a.contact) {
    const links = [];
    if (a.contact.email)    links.push(`<a class="contact-link" href="mailto:${a.contact.email}">${emailIcon()}${a.contact.email}</a>`);
    if (a.contact.linkedin) links.push(`<a class="contact-link" href="${a.contact.linkedin}" target="_blank" rel="noopener">${linkedinIcon()}LinkedIn</a>`);
    if (a.contact.github)   links.push(`<a class="contact-link" href="${a.contact.github}"   target="_blank" rel="noopener">${githubIcon()}GitHub</a>`);
    contactEl.innerHTML = links.join('');
  }
}

/* ── Resume page ─────────────────────────────────────── */

function renderResumePage() {
  renderNav('resume');
  renderFooter();

  const r = SITE.content.resume;

  const titleEl = document.getElementById('resume-title');
  if (titleEl) titleEl.textContent = t(r.title);

  document.getElementById('resume-role').textContent = t(SITE.content.site.tagline);

  const dlBtn = document.getElementById('download-btn');
  if (dlBtn) {
    dlBtn.textContent = '';
    dlBtn.appendChild(downloadIcon());
    dlBtn.append(' ' + t(r.download));
    dlBtn.href = r.pdf;
  }

  const sectionsEl = document.getElementById('resume-sections');
  if (!sectionsEl) return;

  sectionsEl.innerHTML = (r.sections || []).map(sec => `
    <section class="resume-section">
      <h2 class="resume-section-title">${t(sec.title)}</h2>
      ${(sec.items || []).map(item => `
        <div class="resume-item">
          <div class="resume-item-header">
            <span class="resume-item-title">${t(item.title)}</span>
            <span class="resume-item-date">${t(item.date)}</span>
          </div>
          <div class="resume-item-subtitle">${t(item.subtitle)}</div>
          ${item.description ? `<p>${t(item.description)}</p>` : ''}
          ${(item.credits || []).map(credit => {
            const project = SITE.projects.find(p => p.id === credit.id && !p.hidden);
            if (!project) return '';
            return `<div class="resume-credit">
              <h3 class="resume-item-title">${t(project.title)}</h3>
              <p>${t(credit)}</p>
            </div>`;
          }).join('')}
        </div>
      `).join('')}
    </section>
  `).join('');
}

/* ── Helpers ─────────────────────────────────────────── */

/* HTML para un slot de media: youtube embed, <video>, <img> o placeholder */
function _mediaHtml(src, type, alt) {
  if (type === 'youtube') {
    const ytId = _youtubeId(src);
    return ytId
      ? `<div class="video-wrap">
           <iframe title="${alt.replace(/"/g, '&quot;')}" src="https://www.youtube.com/embed/${ytId}"
             frameborder="0" allowfullscreen
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
           </iframe>
         </div>`
      : `<div class="media-placeholder">Invalid YouTube URL</div>`;
  }
  if (type === 'video') {
    return `<video src="${src}" controls playsinline>
        Your browser does not support video.
      </video>`;
  }
  if (src) {
    return `<img src="${src}" alt="${(alt || '').replace(/"/g, '&quot;')}"
      onerror="this.outerHTML='<div class=\\'media-placeholder\\'>No image</div>'">`;
  }
  return `<div class="media-placeholder">No media</div>`;
}

function _youtubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/* ── SVG icons ───────────────────────────────────────── */
function emailIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>`;
}
function linkedinIcon() {
  return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`;
}
function githubIcon() {
  return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`;
}
function downloadIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.style.width = '15px';
  svg.style.height = '15px';
  svg.innerHTML = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>';
  return svg;
}
