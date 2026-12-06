// Renders the home page (index.html) and one case study (project.html?id=slug).
// All content lives in data/*.json, edited by hand or through Pages CMS (.pages.yml).
//   data/site.json      intro text, facts, experience, contact note
//   data/tools.json     tech stack icons, grouped
//   data/projects.json  projects, in display order
// Sections without content are left out.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));
const $ = (id) => document.getElementById(id);
const getJSON = (f) => fetch(f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

// Image paths: "assets/..." or "/assets/..." (from the CMS) are used as is, relative to the site.
// A bare file name is looked up in assets/projects/<slug>/ (older entries).
function img(p, file) {
  const f = String(file || '').replace(/^\/+/, '');
  if (/^https?:/.test(f)) return f;
  if (f.includes('/')) return f.split('/').map(encodeURIComponent).join('/');
  return `assets/projects/${encodeURIComponent(p.slug)}/${encodeURIComponent(f)}`;
}

function projectLinks(p, withCase) {
  const out = [];
  if (withCase) out.push(`<a href="project.html?id=${encodeURIComponent(p.slug)}">case study →</a>`);
  if (p.demo) out.push(`<a href="${esc(p.demo)}">live demo ↗</a>`);
  if (p.github) out.push(`<a href="${esc(p.github)}">source ↗</a>`);
  return out.join('');
}

function renderSite(s) {
  if (!s || !$('intro-h')) return;
  $('intro-h').textContent = s.headline || '';
  if ($('intro-hello')) $('intro-hello').textContent = s.headline || '';
  $('intro-lead').textContent = s.lead || '';
  $('facts').innerHTML = (s.facts || []).map((f) => `<p class="fact">${esc(f)}</p>`).join('');
  if ($('side-exp')) $('side-exp').innerHTML = (s.experience || []).map((e) =>
    `<li><span>${esc(e.title)}</span><em>[${esc(e.when)}]</em></li>`).join('');
  $('exp-rows').innerHTML = (s.experience || []).map((e) =>
    `<div><dt>${esc(e.when)}</dt><dd><strong>${esc(e.title)}</strong>${e.detail ? `<br />${esc(e.detail)}` : ''}</dd></div>`).join('');
  $('contact-note').textContent = s.contact_note || '';
}

function iconFallback(el) {
  const cdn = el.dataset.cdn;
  if (cdn && el.src !== cdn) { el.dataset.cdn = ''; el.src = cdn; } else el.remove();
}

function renderTools(groups) {
  const root = $('tools');
  if (!root || !groups) return;
  root.innerHTML = groups.map((g) => `
    <div class="tool-group">
      <h3>${esc(g.group)}</h3>
      <ul class="tools">${(g.items || []).map((t) => {
        const src = t.image ? img({}, t.image) : t.icon ? `assets/icons/${encodeURIComponent(t.icon)}.svg` : '';
        const cdn = t.icon ? `https://cdn.simpleicons.org/${encodeURIComponent(t.icon)}` : '';
        // Icons are stored in assets/icons/<slug>.svg; a new slug not stored yet loads from the simpleicons CDN.
        return `<li>${src ? `<img src="${esc(src)}" data-cdn="${esc(cdn)}" alt="" width="20" height="20" onerror="iconFallback(this)">` : ''}<span>${esc(t.name)}</span></li>`;
      }).join('')}</ul>
    </div>`).join('');
}

function renderList(projects) {
  const side = $('side-work');
  if (side) side.innerHTML = projects.slice(0, 6).map((p) =>
    `<li><a href="project.html?id=${encodeURIComponent(p.slug)}">${esc(p.title.split(' — ')[0])}</a><em>[${esc((p.tags || [])[0] || p.year)}]</em></li>`).join('');
  const list = $('work-list');
  if (!list) return;
  list.innerHTML = projects.map((p) => {
    const url = `project.html?id=${encodeURIComponent(p.slug)}`;
    return `
    <li class="card">
      <a class="shot${has(p.images) ? '' : ' empty'}" href="${url}" tabindex="-1" aria-hidden="true">${has(p.images)
        ? `<img src="${img(p, p.images[0])}" alt="" loading="lazy" onload="if(this.naturalHeight>this.naturalWidth)this.classList.add('tall')" onerror="this.parentElement.classList.add('empty');this.remove()">`
        : ''}<span class="ph">${esc((p.tags || [])[0] || p.title)}</span></a>
      <div class="body">
        <h3><a href="${url}">${esc(p.title)}</a></h3>
        <p class="meta">${[(p.tags || [])[0], p.year, (p.role || '').split(' — ')[0]].filter(Boolean).map(esc).join(' · ')}</p>
        <p>${esc(p.short)}</p>
        ${has(p.stack) ? `<p class="stack">${p.stack.map(esc).join(' · ')}</p>` : ''}
        <p class="links">${projectLinks(p, true)}</p>
      </div>
    </li>`;
  }).join('');
}

function section(title, html) {
  return `<section><h2>${title}</h2>${html}</section>`;
}
const ul = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

function renderCase(projects) {
  if (!$('case')) return;
  const slug = new URLSearchParams(location.search).get('id');
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) {
    $('p-title').textContent = 'Project not found';
    return;
  }
  const p = projects[i];
  document.title = `${p.title} — Apisit Thaweboon`;
  $('p-title').textContent = p.title;
  $('p-meta').textContent = [p.year, p.role, ...(p.tags || [])].filter(Boolean).join(' · ');
  $('p-summary').textContent = p.summary;
  $('p-links').innerHTML = projectLinks(p, false);

  const body = [];
  if (has(p.images)) {
    body.push(`<div class="gallery">${p.images.map((f, n) => `<figure><img src="${img(p, f)}" alt="${esc(p.title)} screenshot ${n + 1}" loading="${n ? 'lazy' : 'eager'}" onerror="this.parentElement.remove()"></figure>`).join('')}</div>`);
  }
  if (has(p.overview)) body.push(section('Overview', `<p>${esc(p.overview)}</p>`));
  if (has(p.features)) body.push(section('What it does', ul(p.features)));
  if (has(p.architecture)) body.push(section('How it is built', `<p>${esc(p.architecture)}</p>`));
  if (has(p.challenges)) body.push(section('Hard parts', ul(p.challenges)));
  if (has(p.process)) body.push(section('Process', `<ol>${p.process.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`));
  if (has(p.lessons)) body.push(section('What I learned', ul(p.lessons)));
  if (has(p.stack)) body.push(section('Stack', `<p class="stack">${p.stack.map(esc).join(', ')}</p>`));
  $('p-body').innerHTML = body.join('');

  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  $('p-switch').innerHTML =
    `<a href="project.html?id=${encodeURIComponent(prev.slug)}">← ${esc(prev.title)}</a><a href="project.html?id=${encodeURIComponent(next.slug)}">${esc(next.title)} →</a>`;
}

Promise.all([getJSON('data/site.json'), getJSON('data/tools.json'), getJSON('data/projects.json')])
  .then(([site, tools, projects]) => {
    renderSite(site);
    renderTools(tools);
    if (projects) { renderList(projects); renderCase(projects); }
  });
