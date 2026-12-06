// Renders the project list (index.html) and one case study (project.html?id=slug)
// from data/projects.json. Sections without content are left out.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (p, file) => `assets/projects/${encodeURIComponent(p.slug)}/${encodeURIComponent(file)}`;
const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));

function projectLinks(p, withCase) {
  const out = [];
  if (withCase) out.push(`<a href="project.html?id=${encodeURIComponent(p.slug)}">Case study</a>`);
  if (p.demo) out.push(`<a href="${esc(p.demo)}">Live demo</a>`);
  if (p.github) out.push(`<a href="${esc(p.github)}">Source</a>`);
  return out.join('');
}

function renderList(projects) {
  const list = document.getElementById('work-list');
  if (!list) return;
  list.innerHTML = projects.map((p) => `
    <li class="item${has(p.images) ? '' : ' no-img'}">
      ${has(p.images) ? `<a class="shot" href="project.html?id=${encodeURIComponent(p.slug)}" tabindex="-1" aria-hidden="true"><img src="${img(p, p.images[0])}" alt="" loading="lazy" onload="if(this.naturalHeight>this.naturalWidth)this.classList.add('tall')" onerror="this.closest('.item').classList.add('no-img');this.parentElement.remove()"></a>` : ''}
      <div>
        <h3><a href="project.html?id=${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
        <p class="meta">${esc(p.year)} · ${esc(p.role)}</p>
        <p>${esc(p.short)}</p>
        ${has(p.stack) ? `<p class="stack">${p.stack.map(esc).join(', ')}</p>` : ''}
        <p class="links">${projectLinks(p, true)}</p>
      </div>
    </li>`).join('');
}

function section(title, html) {
  return `<section><h2>${title}</h2>${html}</section>`;
}
const ul = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

function renderCase(projects) {
  const root = document.getElementById('case');
  if (!root) return;
  const slug = new URLSearchParams(location.search).get('id');
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) {
    document.getElementById('p-title').textContent = 'Project not found';
    return;
  }
  const p = projects[i];
  document.title = `${p.title} — Apisit Thaweboon`;
  document.getElementById('p-title').textContent = p.title;
  document.getElementById('p-meta').textContent = [p.year, p.role, ...(p.tags || [])].filter(Boolean).join(' · ');
  document.getElementById('p-summary').textContent = p.summary;
  document.getElementById('p-links').innerHTML = projectLinks(p, false);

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
  document.getElementById('p-body').innerHTML = body.join('');

  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  document.getElementById('p-switch').innerHTML =
    `<a href="project.html?id=${encodeURIComponent(prev.slug)}">← ${esc(prev.title)}</a><a href="project.html?id=${encodeURIComponent(next.slug)}">${esc(next.title)} →</a>`;
}

fetch('data/projects.json')
  .then((r) => r.json())
  .then((projects) => { renderList(projects); renderCase(projects); })
  .catch((e) => console.error('Could not load projects', e));
