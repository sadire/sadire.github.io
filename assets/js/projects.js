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

/* Los niveles son proyectos con "category: levels": salen en levels.html, no en la home */
function isLevel(p) { return p.category === 'levels'; }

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

function renderCard(p) {
  const href   = p.external ? p.external : `project.html?id=${p.id}`;
  const target = p.external ? ' target="_blank" rel="noopener"' : '';
  return `
    <a class="project-card" href="${href}"${target}>
      ${imgOrPlaceholder(p.thumbnail, t(p.title), 'thumb-placeholder')}
      <div class="overlay">
        <h3>${t(p.title)}</h3>
        <p>${t(p.tagline)}</p>
        <div class="overlay-tags">
          ${(p.tags || []).map(tag => `<span class="overlay-tag">${tag}</span>`).join('')}
        </div>
      </div>
    </a>`;
}

function renderProjectsGrid() {
  renderNav('projects');
  renderFooter();

  const titleEl = document.querySelector('.page-header h1');
  if (titleEl) titleEl.textContent = t(SITE.content.home.title);

  _fillIntro(document.querySelector('.page-header .home-intro'), t(SITE.content.home.intro));

  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (SITE.fileProtocol) {
    grid.innerHTML = _fileProtocolNote();
    return;
  }

  const cats   = SITE.content.categories || {};
  const groups = {};
  const order  = [];

  SITE.projects.filter(p => !p.hidden && !isLevel(p)).forEach(p => {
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

/* Texto de un nivel: párrafos separados por línea en blanco. Un párrafo puede ser
   "### Subtítulo" (h3) o una o varias líneas seguidas "img: archivo | Etiqueta | Descripción"
   (rejilla de figuras 16:9 con pie; etiqueta y descripción son opcionales). */
function _levelTextHtml(raw, dir, article = false) {
  const esc = s => String(s || '').replace(/"/g, '&quot;');
  return raw.split('\n\n').map(p => {
    p = p.trim();
    let m = p.match(/^###\s+(.*)$/);
    if (m) {
      // Optional stable link for a subsection, e.g. ### Tilting boxes {#boxes}
      const anchor = m[1].match(/\s+\{#([a-z0-9-]+)\}$/);
      return anchor ? `<h3 id="${anchor[1]}">${m[1].slice(0, anchor.index)}</h3>` : `<h3>${m[1]}</h3>`;
    }
    const lines = p.split('\n').map(l => l.trim());
    if (lines.every(l => /^(img|ratio):/i.test(l)) && lines.some(l => /^img:/i.test(l))) {
      /* "ratio: 5/4" (opcional, antes de los img:) cambia la proporción de las tarjetas de esa rejilla */
      const rm = lines.map(l => l.match(/^ratio:\s*(\d+(?:\.\d+)?)\s*[\/:]\s*(\d+(?:\.\d+)?)\s*$/i)).find(Boolean);
      const style = rm ? ` style="--fig-ratio:${rm[1]} / ${rm[2]}"` : '';
      const images = lines.filter(l => /^img:/i.test(l));
      const figs = images.map(l => {
        const [file, label, desc, alt, size, poster] = l.replace(/^img:\s*/i, '').split('|').map(s => s.trim());
        const cap = (label || desc)
          ? `<figcaption>${label ? `<strong>${label}</strong>` : ''}${desc ? `<span>${desc}</span>` : ''}</figcaption>`
          : '';
        const dims = size && size.match(/^(\d+)\s*x\s*(\d+)$/i);
        const dimensions = dims ? ` width="${dims[1]}" height="${dims[2]}"` : '';
        // Los artículos admiten MP4 en las mismas filas que las imágenes.
        const video = article && /\.mp4$/i.test(file);
        const preview = poster ? ` poster="${esc(dir + poster)}"` : '';
        const img = video
          ? `<video src="${esc(dir + file)}" aria-label="${esc(alt || desc || label)}"${dimensions}${preview} autoplay muted loop playsinline></video>`
          : `<img src="${dir}${file}" alt="${esc(alt || label)}"${dimensions} loading="lazy"
          onerror="this.closest('figure').remove()">`;
        const media = article ? `<button type="button" class="figure-zoom" aria-haspopup="dialog">${img}</button>` : img;
        // Dos capturas a la misma altura, sin recortar ni estirar ninguna.
        const share = article && images.length === 2 && dims && +dims[1] && +dims[2]
          ? ` style="--fig-share:${dims[1] / dims[2]}"` : '';
        return `<figure${share}>${media}${cap}</figure>`;
      });
      return `<div class="level-figs n${figs.length}"${style}>${figs.join('')}</div>`;
    }
    return `<p>${p}</p>`;
  }).join('');
}

/* ── Levels page — grid of projects with category "levels" ── */

function renderLevelsPage() {
  renderNav('levels');
  renderFooter();

  const l = SITE.content.levels;
  const titleEl = document.querySelector('.page-header h1');
  if (titleEl) titleEl.textContent = t(l.title);
  _fillIntro(document.querySelector('.page-header .home-intro'), t(l.intro));

  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (SITE.fileProtocol) {
    grid.innerHTML = _fileProtocolNote();
    return;
  }

  const levels = SITE.projects.filter(p => !p.hidden && isLevel(p));
  grid.innerHTML = levels.length
    ? levels.map(renderCard).join('')
    : `<p class="grid-note">${t(l.empty)}</p>`;

  /* Bloque "cómo trabajo", bajo la lista de juegos */
  const pr = l.process;
  if (pr && pr.show && levels.length) {
    let box = document.getElementById('levels-process');
    if (!box) {
      box = document.createElement('section');
      box.id = 'levels-process';
      box.className = 'levels-process';
      grid.insertAdjacentElement('afterend', box);
    }
    box.innerHTML = `<h2>${t(pr.title)}</h2><ol>${t(pr.steps).map(s => `<li>${s}</li>`).join('')}</ol>`;
  }
}

/* ── Project page ────────────────────────────────────── */

function getProjectId() {
  return new URLSearchParams(window.location.search).get('id');
}

function renderProjectPage() {
  const id      = getProjectId();
  const project = SITE.projects.find(p => p.id === id);

  if (!project || project.hidden || project.external) {
    if (project && project.external) { window.location.replace(project.external); return; }
    window.location.replace('index.html');
    return;
  }

  /* Un nivel vuelve a Levels; un proyecto, a Projects */
  const level   = isLevel(project);
  const section = level ? 'levels' : 'projects';
  renderNav(section);
  renderFooter();
  document.title = `${t(project.title)} — ${SITE.content.site.name}`;

  const back = document.querySelector('.back-link');
  if (back) {
    back.href = level ? 'levels.html' : 'index.html';
    const label = back.querySelector('span');
    if (label) label.textContent = t(SITE.content.nav[section]);
  }

  /* Hero */
  document.getElementById('project-title').textContent = t(project.title);

  if (project.article) {
    document.querySelector('.project-hero').classList.add('article-header');
    renderLevelArticle(project);
  } else {
    renderProjectBody(project);
  }
  renderMoreProjects(id, level);
}

function renderProjectBody(project) {
  /* Media: el vídeo o imagen del proyecto, único protagonista de la cabecera */
  const mediaEl = document.getElementById('project-media');
  mediaEl.innerHTML = _mediaHtml(project.hero, project.heroType, t(project.title));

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

  /* 3b. Niveles del juego: título + texto + imágenes, uno tras otro */
  const levelsEl = document.getElementById('project-levels');
  if (levelsEl) {
    levelsEl.innerHTML = (project.levelList || []).map(lv => `
      <section class="level-block">
        <h2>${t(lv.title)}</h2>
        ${lv.text ? `<div class="level-text">${_levelTextHtml(t(lv.text), project.dir)}</div>` : ''}
        ${lv.images.length ? `<div class="level-images n${lv.images.length}">${lv.images.map((src, i) =>
          `<img src="${src}" alt="${t(lv.title).replace(/"/g, '&quot;')} ${i + 1}" loading="lazy" onerror="this.remove()"
                onload="if(this.naturalHeight>this.naturalWidth)this.classList.add('is-portrait')">`
        ).join('')}</div>` : ''}
      </section>
    `).join('');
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

/* Cada grupo de figuras cierra una fila de lectura. Los párrafos finales
   sin imágenes se conservan como texto de cierre a todo el ancho. */
function articleSection(section, project) {
  const block = document.createElement('section');
  block.className = 'level-block';
  block.id = section.id;
  const title = t(section.title);
  block.innerHTML = (title ? `<h2>${title}</h2>` : '') +
    _levelTextHtml(t(section.text), project.dir, true);

  if (section.images.length) {
    const images = section.images.map((src, i) =>
      `img: ${src.slice(project.dir.length)} | | | ${title} ${i + 1}`
    ).join('\n');
    block.insertAdjacentHTML('beforeend', _levelTextHtml(images, project.dir, true));
  }

  let copy = document.createElement('div');
  copy.className = 'article-copy';
  for (const child of Array.from(block.children)) {
    if (!child.classList.contains('level-figs')) {
      copy.append(child);
      continue;
    }
    const row = document.createElement('div');
    row.className = 'article-row';
    const heading = copy.querySelector('h3[id]');
    if (heading) {
      row.id = heading.id;
      heading.removeAttribute('id');
    }
    row.append(copy, child);
    block.append(row);
    copy = copy.cloneNode(false);
  }
  if (copy.childElementCount) block.append(copy);
  return block;
}

function renderLevelArticle(project) {
  const article = document.createElement('article');
  article.className = 'level-article';
  article.setAttribute('aria-labelledby', 'project-title');
  const credit = document.createElement('p');
  credit.className = 'article-credit';
  credit.textContent = t(project.byline);
  article.append(credit);
  if (project.intro) {
    const lead = document.createElement('div');
    lead.className = 'article-copy';
    lead.innerHTML = _levelTextHtml(t(project.intro), project.dir, true);
    article.append(lead);
  }
  for (const section of project.levelList) article.append(articleSection(section, project));

  const viewer = document.getElementById('figure-viewer');
  viewer.onclose = () => {
    if (!viewer.open) viewer.querySelector('img, video')?.remove();
  };
  viewer.querySelector('button').textContent = t({en:'Close', es:'Cerrar'});
  article.onclick = event => {
    const button = event.target.closest('.figure-zoom');
    if (!button) return;
    const source = button.querySelector('img, video');
    const large = source.cloneNode(false);
    large.removeAttribute('onerror');
    large.removeAttribute('loading');
    large.removeAttribute('width');
    large.removeAttribute('height');
    viewer.querySelector('img, video')?.remove();
    viewer.append(large);
    viewer.setAttribute('aria-label', source.alt || source.getAttribute('aria-label') || '');
    viewer.showModal();
    if (large.tagName === 'VIDEO') {
      large.muted = true;
      large.controls = true;
      large.currentTime = source.currentTime;
      large.play().catch(() => {}); // Los controles permiten iniciar el vídeo si se bloquea el autoplay.
    }
  };
  document.querySelector('.project-main').replaceChildren(article);
}

function renderMoreProjects(id, level) {
  const others = SITE.projects.filter(p => p.id !== id && !p.hidden && isLevel(p) === level).slice(0, 3);
  const moreLabel = document.getElementById('more-label');
  if (moreLabel) {
    moreLabel.textContent = level
      ? (SITE.lang === 'es' ? 'Más juegos' : 'More games')
      : (SITE.lang === 'es' ? 'Más proyectos' : 'More projects');
  }
  const moreSection = document.querySelector('.more-projects');
  if (moreSection) moreSection.style.display = others.length ? '' : 'none';
  const moreGrid = document.getElementById('more-grid');
  if (moreGrid) {
    moreGrid.innerHTML = others.map(p => `
      <a class="project-card" href="project.html?id=${p.id}">
        ${imgOrPlaceholder(p.thumbnail, t(p.title), 'thumb-placeholder')}
        <div class="overlay">
          <h3>${t(p.title)}</h3>
        </div>
      </a>
    `).join('');
  }
}

/* ── renderPage() — called by main.js after data loads ── */

function renderPage() {
  const body = document.body.dataset.page;
  if      (body === 'index')   renderProjectsGrid();
  else if (body === 'levels')  renderLevelsPage();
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

  const photoEl = document.getElementById('about-photo');
  if (photoEl) {
    photoEl.innerHTML = a.photo
      ? `<img src="${a.photo}" alt="${SITE.content.site.name}"
           onerror="this.outerHTML='<div class=\\'photo-placeholder\\'>Photo</div>'">`
      : `<div class="photo-placeholder">Photo</div>`;
  }

  const bioEl = document.getElementById('about-bio');
  if (bioEl) {
    bioEl.innerHTML = (Array.isArray(a.bio) ? a.bio : [a.bio])
      .map(para => `<p>${t(para)}</p>`)
      .join('');
  }

  const skillsEl = document.getElementById('about-skills');
  if (skillsEl) {
    skillsEl.innerHTML = (a.skills || [])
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
            <span class="resume-item-title">${item.title}</span>
            <span class="resume-item-date">${item.date || ''}</span>
          </div>
          <div class="resume-item-subtitle">${item.subtitle || ''}</div>
          ${item.description ? `<p>${t(item.description)}</p>` : ''}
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
           <iframe src="https://www.youtube.com/embed/${ytId}"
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
