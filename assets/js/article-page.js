async function loadArticleDetail() {
  const container = document.getElementById('article-detail');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    container.innerHTML = "<p>ID articolo mancante.</p>";
    return;
  }

  try {
    const response = await fetch('./../data/data.json'); // oppure /data/data.json
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const article = (data.articles || []).find(a => String(a.id) === String(id));

    if (!article) {
      container.innerHTML = "<p>Articolo non trovato.</p>";
      return;
    }

    const el = document.createElement('article-component');

    // Qui NON serve rendere cliccabile: puoi anche non settare article-id
    el.setAttribute('title', article.title);
    el.setAttribute('author', article.author);
    el.setAttribute('date', article.date);
    el.setAttribute('image', article.image);
    el.setAttribute('category', article.category);
    el.setAttribute('content', article.content);

    container.appendChild(el);
  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Errore nel caricamento del dettaglio.</p>";
  }
}

document.addEventListener('DOMContentLoaded', loadArticleDetail);