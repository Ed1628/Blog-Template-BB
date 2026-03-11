// Sì: questo file va bene così, ma ti consiglio di aggiungere anche l'avvio iniziale
// e un po' di controlli su errori/HTTP.

async function loadBlog(category = '') {
  const container = document.getElementById('blog-container');
  if (!container) return;

  container.innerHTML = "<p>Caricamento articoli...</p>";

  try {
    const response = await fetch('./../data/data.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();

    const articles = Array.isArray(data.articles) ? data.articles : [];
    const filtered = category
      ? articles.filter(a => String(a.category ?? '').trim() === category)
      : articles;

    container.innerHTML = filtered.length ? '' : '<p>Nessun articolo in questa categoria.</p>';

    filtered.forEach(article => {
      const el = document.createElement('article-component');

      if (article.id != null) el.setAttribute('article-id', String(article.id));
      el.setAttribute('title', article.title ?? '');
      el.setAttribute('author', article.author ?? '');
      el.setAttribute('date', article.date ?? '');
      el.setAttribute('image', article.image ?? '');
      el.setAttribute('category', article.category ?? '');
      el.setAttribute('content', article.content ?? '');

      container.appendChild(el);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p>Errore caricamento articoli: ${err.message}</p>`;
  }
}

// 1) Caricamento iniziale: mostra tutti gli articoli quando la pagina apre
document.addEventListener('DOMContentLoaded', () => loadBlog(''));

// 2) Quando clicchi una categoria nel componente categories-list
document.addEventListener('category-selected', (e) => {
  const selected = e.detail?.category ?? ''; // '' = tutte
  loadBlog(selected);
});