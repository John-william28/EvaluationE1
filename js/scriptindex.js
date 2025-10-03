const API_URL = 'https://gabistam.github.io/Demo_API/data/projects.json';

const projectsGrid = document.getElementById('projectsGrid');

const techButtonsContainer = document.getElementById('tech-buttons');

const paginationEl = document.getElementById('pagination');

const searchInput = document.getElementById('searchInput');

const modal = document.getElementById('projectModal');

const modalBody = document.getElementById('modalBody');

const modalClose = document.getElementById('modalClose');

let projects = [];

let technologies = [];

let currentFilter = 'all';

let currentPage = 1;

const pageSize = 6; 

async function fetchData() {

  try {

    const res = await fetch(API_URL);

    if (!res.ok) throw new Error(`Erreur réseau: ${res.status}`);

    const data = await res.json();

    projects = data.projects || [];

    technologies = data.technologies || [];

    renderTechButtons();

    renderProjects();

    renderPagination();

  } catch (err) {

    projectsGrid.innerHTML = `<div class="error">Impossible de charger les projets — ${err.message}</div>`;

    console.error('Fetch error:', err);

  }

}



function renderTechButtons() {

  techButtonsContainer.innerHTML = '';

  technologies.forEach(tech => {

    const btn = document.createElement('button');

    btn.className = 'filter-btn';

    btn.textContent = tech;
btn.dataset.tech = tech;

    btn.setAttribute('aria-pressed', 'false');

    btn.addEventListener('click', () => {

      

      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));

      btn.classList.add('active');

      document.querySelectorAll('.filter-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));

      btn.setAttribute('aria-pressed', 'true');

      currentFilter = tech;

      currentPage = 1;

      renderProjects();

      renderPagination();

    });

    techButtonsContainer.appendChild(btn);

  });


  document.querySelectorAll('.filter-btn')[0].addEventListener('click', e => {



    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));

    e.currentTarget.classList.add('active');

    document.querySelectorAll('.filter-btn').forEach(b => b.setAttribute('aria-pressed','false'));

    e.currentTarget.setAttribute('aria-pressed','true');

    currentFilter = 'all';

    currentPage = 1;

    renderProjects();

    renderPagination();

  });

}



function getFilteredProjects() {

  const q = searchInput.value.trim().toLowerCase();

  return projects.filter(p => {

    const matchesTech = currentFilter === 'all' || (p.technologies && p.technologies.includes(currentFilter));

    const matchesQuery = !q || (p.title && p.title.toLowerCase().includes(q)) || (p.client && p.client.toLowerCase().includes(q));

    return matchesTech && matchesQuery;

  });

}



function renderProjects() {

  const filtered = getFilteredProjects();



  const total = filtered.length;

  const start = (currentPage - 1) * pageSize;

  const pageItems = filtered.slice(start, start + pageSize);

  if (!pageItems.length) {

    projectsGrid.innerHTML = `<div class="no-results">Aucun projet trouvé.</div>`;

    return;

  }

  projectsGrid.innerHTML = pageItems.map(p => projectCardHtml(p)).join('');

 

  document.querySelectorAll('.btn-details').forEach(btn => {

    btn.addEventListener('click', (e) => {

      const id = Number(e.currentTarget.dataset.id);

      openModal(id);

    });

  });

}

function projectCardHtml(p) {

  const img = p.image ? `<img class="project-thumb" src="${escapeHtml(p.image)}" alt="Capture du projet ${escapeHtml(p.title)}">`

                      : `<div class="project-thumb" role="img" aria-label="Aperçu non disponible"></div>`;

  const techBadges = (p.technologies || []).slice(0,5).map(t => `<span class="tech-badge" aria-hidden="true">${escapeHtml(t)}</span>`).join('');

  return `
<article class="project-card" role="article" aria-labelledby="proj-${p.id}">

      ${img}
<h3 id="proj-${p.id}" class="project-title">${escapeHtml(p.title)}</h3>
<div class="project-client">${escapeHtml(p.client || 'Client inconnu')}</div>
<div class="tech-badges" aria-hidden="true">${techBadges}</div>
<div class="card-actions" style="margin-top:auto">
<button class="btn btn-small btn-details" data-id="${p.id}" aria-label="Voir les détails du projet ${escapeHtml(p.title)}">Voir détails</button>
</div>
</article>

  `;

}


function openModal(id) {

  const p = projects.find(x => x.id === id);

  if (!p) return;

  modalBody.innerHTML = modalHtml(p);

  modal.setAttribute('aria-hidden','false');

  document.body.style.overflow = 'hidden'; 

  modalClose.focus();



  modalClose.onclick = closeModal;



  modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

  
  document.addEventListener('keydown', escHandler);

}



function modalHtml(p) {

  const features = (p.features || []).map(f => `<li>${escapeHtml(f)}</li>`).join('');

  return `
<header>
<h2 id="modalTitle">${escapeHtml(p.title)}</h2>
<p class="project-client">${escapeHtml(p.client || '')} — <span class="muted">${escapeHtml(p.category || '')}</span></p>
</header>
<figure>

      ${p.image ? `<img src="${escapeHtml(p.image)}" alt="Image du projet ${escapeHtml(p.title)}" style="max-width:100%;border-radius:8px;margin:0.5rem 0">` : ''}
<figcaption>${escapeHtml(p.description || '')}</figcaption>
</figure>
<section>
<h3>Technologies</h3>
<div class="tech-badges">${(p.technologies||[]).map(t=>`<span class="tech-badge">${escapeHtml(t)}</span>`).join('')}</div>
</section>
<section>
<h3>Fonctionnalités</h3>
<ul>${features}</ul>
</section>
<div style="margin-top:1rem">
<a class="btn" href="${escapeHtml(p.url || '#')}" target="_blank" rel="noopener noreferrer">Visiter le site (simulé)</a>
<button class="btn" style="margin-left:.5rem" id="modalCloseInline">Fermer</button>
</div>

  `;

}



function closeModal() {

  modal.setAttribute('aria-hidden','true');

  document.body.style.overflow = '';

  modalBody.innerHTML = '';

  document.removeEventListener('keydown', escHandler);

}

function escHandler(e) {

  if (e.key === 'Escape') closeModal();

}



function renderPagination() {

  const filtered = getFilteredProjects();

  const total = filtered.length;

  const pageCount = Math.ceil(total / pageSize) || 1;

  paginationEl.innerHTML = '';



  const prev = document.createElement('button');

  prev.textContent = '‹';

  prev.disabled = currentPage === 1;

  prev.addEventListener('click', () => { currentPage = Math.max(1, currentPage - 1); renderProjects(); renderPagination(); });

  paginationEl.appendChild(prev);



  const maxButtons = 6;

  let start = Math.max(1, currentPage - 2);

  let end = Math.min(pageCount, start + maxButtons - 1);

  if (end - start < maxButtons - 1) start = Math.max(1, end - maxButtons + 1);

  for (let i = start; i <= end; i++) {

    const btn = document.createElement('button');

    btn.textContent = i;

    btn.setAttribute('aria-current', (i === currentPage).toString());

    btn.addEventListener('click', () => { currentPage = i; renderProjects(); renderPagination(); });

    paginationEl.appendChild(btn);

  }

  const next = document.createElement('button');

  next.textContent = '›';

  next.disabled = currentPage === pageCount;

  next.addEventListener('click', () => { currentPage = Math.min(pageCount, currentPage + 1); renderProjects(); renderPagination(); });

  paginationEl.appendChild(next);

}



function escapeHtml(str) {

  if (!str && str !== 0) return '';

  return String(str)

    .replaceAll('&', '&amp;')

    .replaceAll('<', '&lt;')

    .replaceAll('>', '&gt;')

    .replaceAll('"', '&quot;')

    .replaceAll("'", '&#39;');

}



searchInput.addEventListener('input', () => {

  currentPage = 1;

  renderProjects();

  renderPagination();

});



document.addEventListener('DOMContentLoaded', () => {


  const allBtn = document.querySelector('.filter-btn');

  if (allBtn) {

    allBtn.classList.add('active');

    allBtn.setAttribute('aria-pressed', 'true');

  }

  document.getElementById('year').textContent = new Date().getFullYear();

  fetchData();

});