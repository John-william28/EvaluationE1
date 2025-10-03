const API_URL = 'https://gabistam.github.io/Demo_API/data/projects.json';
async function loadStats() {
 try {
   const res = await fetch(API_URL);
   if (!res.ok) throw new Error(`Erreur réseau: ${res.status}`);
   const data = await res.json();
   const projectsCount = Array.isArray(data.projects) ? data.projects.length : 0;
   document.getElementById('stat-projects').textContent = projectsCount;

   animateCount('stat-projects', projectsCount, 700);
 } catch (err) {
   console.error('Impossible de charger les statistiques:', err);
   document.getElementById('stat-projects').textContent = '—';
 }
}
function animateCount(id, to, duration=600) {
 const el = document.getElementById(id);
 if (!el) return;
 const start = 0;
 const stepCount = Math.max(1, Math.floor(duration / 30));
 let current = start;
 const increment = (to - start) / stepCount;
 const timer = setInterval(() => {
   current += increment;
   if ((increment > 0 && current >= to) || (increment < 0 && current <= to)) {
     el.textContent = to;
     clearInterval(timer);
   } else {
     el.textContent = Math.floor(current);
   }
 }, 30);
}
document.addEventListener('DOMContentLoaded', () => {
 document.getElementById('year-about').textContent = new Date().getFullYear();
 loadStats();
 populateShowcase();
});

async function populateShowcase(){
  const showEl = document.getElementById('projectsShowcase');
  const clientsEl = document.getElementById('clientsList');
  if(!showEl || !clientsEl) return;
  try{
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error('Network');
    const data = await res.json();
    const items = Array.isArray(data.projects) ? data.projects.slice(0,3) : [];
    showEl.innerHTML = items.map(p => (`
      <article class="showcase-card" aria-labelledby="s-${p.id}">
        <img src="${p.image || ''}" alt="Image du projet ${escapeHtml(p.title)}">
        <div class="card-body">
          <h4 id="s-${p.id}">${escapeHtml(p.title)}</h4>
          <p>${escapeHtml(p.client || '')} — ${escapeHtml(p.category || '')}</p>
        </div>
      </article>
    `)).join('');

    // clients: use unique client names from data
    const clients = Array.from(new Set((data.projects||[]).map(p => p.client).filter(Boolean))).slice(0,8);
    clientsEl.innerHTML = clients.map((c, i) => (`
      <div class="client-logo" title="${escapeHtml(c)}">
        <!-- Using simple initials as placeholder logos -->
        <img alt="${escapeHtml(c)} logo" src="https://via.placeholder.com/120x48.png?text=${encodeURIComponent(c.split(' ')[0])}" />
      </div>
    `)).join('');

  }catch(err){
    console.warn('Impossible de charger la vitrine:', err);
    showEl.innerHTML = `<div class="muted">Vitrine temporairement indisponible</div>`;
  }
}

// small helper to reuse escape from index script (kept minimal here)
function escapeHtml(str){
  if(!str && str !== 0) return '';
  return String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
}