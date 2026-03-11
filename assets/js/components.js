// =====================
// Data loader (lista)
// =====================
async function loadBlog() {
  const container = document.getElementById('blog-container');
  if (!container) return;

  container.innerHTML = "";

  try {
    const response = await fetch('./../data/data.json'); // <-- verifica path in base alla tua struttura
    if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);

    const data = await response.json();
    if (!data.articles || !Array.isArray(data.articles)) {
      throw new Error("Formato JSON non valido: manca 'articles' (array).");
    }

    data.articles.forEach((article) => {
      const el = document.createElement('article-component');

      // serve un id nel JSON (consigliato)
      if (article.id != null) el.setAttribute('article-id', String(article.id));

      el.setAttribute('title', article.title ?? '');
      el.setAttribute('author', article.author ?? '');
      el.setAttribute('date', article.date ?? '');
      el.setAttribute('image', article.image ?? '');
      el.setAttribute('category', article.category ?? '');
      el.setAttribute('content', article.content ?? '');

      container.appendChild(el);
    });
  } catch (error) {
    console.error("Errore nel caricamento dei dati:", error);
    container.innerHTML = `<p>Impossibile caricare gli articoli.</p>`;
  }
}

document.addEventListener('DOMContentLoaded', loadBlog);

// =====================
// Web Components
// =====================

class PopUpPolicy extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    // Bind per add/remove listener in modo pulito
    this._onKeyDown = this._onKeyDown.bind(this);
    this._close = this._close.bind(this);

    this.shadowRoot.innerHTML = `
      <style>
        :host { all: initial; }

        .overlay{
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.55);
          display: grid;
          place-items: center;
          z-index: 9999;
          padding: 16px;
        }

        .dialog{
          font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
          background: #111;
          color: #eee;
          width: min(720px, 100%);
          border-radius: 12px;
          padding: 18px;
          box-shadow: 0 10px 40px rgba(0,0,0,.6);
          border: 1px solid rgba(255,255,255,.08);
        }

        .header{
          display:flex;
          justify-content: space-between;
          align-items: start;
          gap: 12px;
        }

        h2{
          margin: 0;
          font-size: 18px;
          line-height: 1.2;
        }

        p{ margin: 12px 0; line-height: 1.5; }

        ul{
          margin: 8px 0 0 18px;
          padding: 0;
          line-height: 1.5;
        }

        .actions{
          margin-top: 14px;
          display:flex;
          justify-content: flex-end;
          gap: 10px;
        }

        button{
          cursor: pointer;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(255,255,255,.06);
          color: #eee;
          padding: 10px 12px;
          border-radius: 10px;
          font-weight: 600;
        }
        button:hover{ background: rgba(255,255,255,.10); }
        button:focus{ outline: 2px solid rgba(120,170,255,.9); outline-offset: 2px; }

        /* Accessibilità: rispetta preferenza riduzione animazioni */
        @media (prefers-reduced-motion: no-preference) {
          .dialog { animation: pop .14s ease-out; }
          @keyframes pop {
            from { transform: translateY(6px); opacity: .96; }
            to   { transform: translateY(0);   opacity: 1; }
          }
        }
      </style>

      <div class="overlay" part="overlay">
        <div class="dialog" part="dialog" role="dialog" aria-modal="true" aria-labelledby="pp-title" tabindex="-1">
          <div class="header">
            <h2 id="pp-title">Privacy &amp; Dati</h2>
            <button type="button" id="x-btn" aria-label="Chiudi finestra privacy">✕</button>
          </div>

          <p>
            Questo sito è una <strong>vetrina interattiva personale</strong>.
            Non è un e-commerce e non offre servizi a pagamento.
          </p>

          <p>
            <strong>Nessun dato personale viene trattato da terzi</strong> per finalità di profilazione o marketing
            e non condivido informazioni con soggetti esterni.
          </p>

          <p>
            In particolare:
          </p>
          <ul>
            <li>non vengono richiesti moduli di registrazione o dati sensibili;</li>
            <li>non vengono venduti o ceduti dati a terze parti;</li>
            <li>eventuali contenuti/azioni sono finalizzati solo all’esperienza interattiva sul sito.</li>
          </ul>

          <p>
            Se in futuro verranno integrati strumenti esterni (es. analytics, mappe, video embed),
            questa informativa verrà aggiornata prima dell’attivazione.
          </p>
          <p>Per maggiori dettagli sulla privacy visita la pagina <a href="./policy.html">Privacy Policy</a>.</p>
          <div class="actions">
            <button type="button" id="close-btn">Ho capito</button>
          </div>
        </div>
      </div>
    `;
  }

  connectedCallback() {
    const overlay = this.shadowRoot.querySelector(".overlay");
    const dialog = this.shadowRoot.querySelector(".dialog");
    const closeBtn = this.shadowRoot.querySelector("#close-btn");
    const xBtn = this.shadowRoot.querySelector("#x-btn");

    closeBtn?.addEventListener("click", this._close);
    xBtn?.addEventListener("click", this._close);

    // Chiudi cliccando fuori dal pannello
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) this._close();
    });

    // ESC per chiudere
    document.addEventListener("keydown", this._onKeyDown);

    // Focus iniziale per accessibilità
    queueMicrotask(() => dialog?.focus());
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKeyDown);
  }

  _onKeyDown(e) {
    if (e.key === "Escape") this._close();
  }

  _close() {
    // Se vuoi puoi anche emettere un evento per salvare la preferenza in localStorage
    this.dispatchEvent(new CustomEvent("policy:closed", { bubbles: true, composed: true }));
    this.remove();
  }
}

customElements.define("popup-policy", PopUpPolicy);

class HeaderComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    const imgSrc = this.getAttribute('img-src') || '';
    this.shadowRoot.innerHTML = `
      <style>
        header { background: transparent; color: white; padding: 10px; text-align: center; }
        img { width: 100%; height: auto; display: block; }
      </style>
      <header>
        <h1>My Blog</h1>
        <img src="${imgSrc}" alt="Header Background">
      </header>
    `;
  }
}
customElements.define('header-component', HeaderComponent);

class FooterComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        footer {
          background-color: #00e1ff;
          color: #555;
          padding: 10px;
          text-align: center;
          width: 100%;
          bottom: 0;
          height: 100px;
        }
        .social-links { margin-bottom: 10px; }
        .social-icon { width: 24px; height: 24px; margin: 0 15px; }
      </style>

      <footer>
        <div class="social-links">
          <a href="https://facebook.com" target="_blank" aria-label="Facebook">
            <img src="../media/images/fb-logo.png" alt="Facebook" class="social-icon">
          </a>
          <a href="https://instagram.com" target="_blank" aria-label="Instagram">
            <img src="../media/images/insta-logo.png" alt="Instagram" class="social-icon">
          </a>
          <a href="https://youtube.com" target="_blank" aria-label="YouTube">
            <img src="../media/images/youtube.jpg" alt="YouTube" class="social-icon">
          </a>
          <a href="#" target="_blank" aria-label="Streunerieferien">
            <img src="../media/images/logo-bianca-4.png" alt="Streunerieferien" class="social-icon">
          </a>
        </div>
        <p>&copy; Written by Edmondo Piazza with ❤️ 2026</p>
      </footer>
    `;
  }
}
customElements.define('footer-component', FooterComponent);

class NavigationComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        nav { background: transparent; color: #333; padding: 10px; text-align: center; }
        nav a { margin: 0 10px; text-decoration: none; color: #333; }
        nav a:hover { text-decoration: underline; }
      </style>
      <nav>
        <a href="./index.html">Home</a>
        <a href="./about.html">About</a>
        <a href="./contact.html">Contact</a>
        <a href="./gallery.html">Gallery</a>
      </nav>
    `;
  }
}
customElements.define('navigation-component', NavigationComponent);

// Card articolo (cliccabile se ha article-id)
class ArticleComponent extends HTMLElement {
  static get observedAttributes() {
    return ['article-id', 'title', 'category', 'image', 'content', 'author', 'date'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._handleClick = this._handleClick.bind(this);
    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  connectedCallback() {
    this.render();
    this.shadowRoot.addEventListener('click', this._handleClick);
    this.shadowRoot.addEventListener('keydown', this._handleKeyDown);
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener('click', this._handleClick);
    this.shadowRoot.removeEventListener('keydown', this._handleKeyDown);
  }

  attributeChangedCallback() {
    this.render();
  }

  _openDetail() {
    const id = this.getAttribute('article-id');
    if (!id) return;
    window.location.href = `article.html?id=${encodeURIComponent(id)}`;
  }

  _handleClick() {
    // apre solo se ha id
    if (this.getAttribute('article-id')) this._openDetail();
  }

  _handleKeyDown(e) {
    if (!this.getAttribute('article-id')) return;
    if (e.key === 'Enter' || e.key === ' ') this._openDetail();
  }

  render() {
    const title = this.getAttribute('title') || 'Titolo';
    const category = this.getAttribute('category') || 'Generale';
    const image = this.getAttribute('image') || '../media/images/logo-bianca.jpg';
    const content = this.getAttribute('content') || 'Contenuto...';
    const author = this.getAttribute('author') || 'Autore';
    const date = this.getAttribute('date') || 'Data';
    const clickable = Boolean(this.getAttribute('article-id'));

    this.shadowRoot.innerHTML = `
      <style>
        .card {
          border: 1px solid #ddd;
          width: 50%;
          padding: 30px;
          margin: 20px auto;
          border-radius: 8px;
          font-family: sans-serif;
          background: white;
          text-align: center;
          ${clickable ? 'cursor: pointer;' : ''}
        }
        .card:hover { border-color: ${clickable ? '#007bff' : '#ddd'}; }
        .category {
          color: #007bff;
          font-weight: bold;
          text-transform: uppercase;
          font-size: 0.8rem;
        }
        .card img { max-width: 100%; height: auto; margin: 1rem 0; }
      </style>

      <article class="card" ${clickable ? 'role="link" tabindex="0"' : ''}>
        <span class="category">${category}</span>
        <h2>${title}</h2>
        <img class="card-img" src="${image}" alt="${title}">
        <p>${content}</p>
        <p>Autore: ${author}</p>
        <p>Data: ${date}</p>
      </article>
    `;
  }
}
customElements.define('article-component', ArticleComponent);

class SideBarComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        aside { background: transparent; color: #333; padding: 10px; position: fixed; right: 30px; top: 50%; transform: translateY(-50%); width: 200px; }
        aside h3 { margin-top: 0; }
        aside ul { list-style: none; padding: 0; }
        aside li { margin: 10px 0; }
        aside a { text-decoration: none; color: #333; font-size: 22px; }
        aside a:hover { text-decoration: underline; }
        @media (max-width: 768px) { aside { position: static; transform: none; width: 100%; } }
      </style>
      <aside>
        <h3>Link utili</h3>
        <ul>
            <li><a href="#" target="_blank">Assoc. Animalista</a></li>
            <li><a href="#" target="_blank">Assoc. Burocratista</a></li>
            <li><a href="#" target="_blank">Assoc. Generalista</a></li>
        </ul>
      </aside>
    `;
  }
}
customElements.define('sidebar-component', SideBarComponent);

// CategoriesListComponent collegato a data.json:
// - fa fetch del JSON
// - estrae categorie uniche (article.category)
// - crea i link categoria
// - emette un evento "category-selected" quando clicchi una categoria
class CategoriesListComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
      .categories { background: transparent; color: #333; padding: 10px; position: fixed; right: 30px; top: 60%; transform: translateY(-50%); width: 200px; margin-top: 200px; }
      .categories h3 { margin-top: 0; font-size: 22px; font-weight: bold; }
      .categories ul { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
      .categories li { margin: 0; }
      .categories a { text-decoration: none; color: #333; font-size: 22px; }
      .categories a:hover { text-decoration: underline; }
      @media (max-width: 768px) { .categories { position: static; transform: none; width: 100%; } }
      </style>
      <div class="categories">
      <h3>Categorie</h3>
      <ul id="list"></ul>
      </div>
    `;
  }

  connectedCallback() {
    this.loadCategories();
  }

  async loadCategories() {
    const list = this.shadowRoot.getElementById('list');
    if (!list) return;

    // Puoi anche passare il path come attributo: <categories-list src="../data/data.json">
    const src = this.getAttribute('src') || './../data/data.json';

    list.innerHTML = `<li>Caricamento...</li>`;

    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (!Array.isArray(data.articles)) throw new Error("JSON non valido: 'articles' non è un array");

      // categorie uniche, pulite, ordinate
      const categories = Array.from(
        new Set(
          data.articles
            .map(a => (a.category ?? '').trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b, 'it'));

      list.innerHTML = '';

      // Link "Tutte"
      list.appendChild(this._makeItem('Tutte', ''));

      categories.forEach((cat) => {
        list.appendChild(this._makeItem(cat, cat));
      });
    } catch (err) {
      console.error('Errore categorie:', err);
      list.innerHTML = `<li>Errore caricamento categorie</li>`;
    }
  }

  _makeItem(label, categoryValue) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = categoryValue ? `?category=${encodeURIComponent(categoryValue)}` : '?';
    a.textContent = label;

    a.addEventListener('click', (e) => {
      e.preventDefault();

      // Avvisa la pagina (o loadBlog) che è stata scelta una categoria
      this.dispatchEvent(new CustomEvent('category-selected', {
        bubbles: true,
        composed: true,
        detail: { category: categoryValue } // '' significa tutte
      }));
    });

    li.appendChild(a);
    return li;
  }
}

customElements.define('categories-list', CategoriesListComponent);

class GalleryGridComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.loadGallery();
  }

  async loadGallery() {
    const src = this.getAttribute('src') || './../data/data.json';
    const container = this.shadowRoot.getElementById('gallery-grid');
    if (!container) return;

    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (!Array.isArray(data.gallery)) throw new Error("JSON non valido: 'gallery' non è un array");

      container.innerHTML = '';
      data.gallery.forEach((item) => {
        const img = document.createElement('img');
        img.src = item.image || '';
        img.alt = item.title || 'Galleria';
        img.loading = 'lazy';
        container.appendChild(img);
      });
    } catch (err) {
      console.error('Errore galleria:', err);
      container.innerHTML = `<p>Errore caricamento galleria</p>`;
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;
          padding: 20px;
          background: transparent;
        }
        .gallery-grid img {
          width: 100%;
          height: 250px;
          object-fit: cover;
          border-radius: 8px;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        .gallery-grid img:hover {
          transform: scale(1.05);
        }
        @media (max-width: 768px) {
          .gallery-grid {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          }
        }
      </style>
      <div class="gallery-grid" id="gallery-grid">
        <p>Caricamento...</p>
      </div>
    `;
  }
}

customElements.define('gallery-grid', GalleryGridComponent);