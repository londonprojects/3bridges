// Shared layout + helpers for every page.
(function () {
  const LOGO = 'https://static.wixstatic.com/media/16332d_e318309eb0ee47c494a47f183ec9ebac~mv2.jpg/v1/fill/w_144,h_144,al_c,q_85/logo.jpg';
  const page = document.body.dataset.page || '';

  const NAV = [
    ['works', 'works.html', 'Our Works'],
    ['health', 'works.html?c=health', 'Health &amp; Wellness'],
    ['reading', 'reading.html', 'Reading Together'],
    ['membership', 'membership.html', 'Membership'],
  ];

  const brand = (cls = '') => `
    <a href="index.html" class="brand ${cls}" aria-label="FTL home">
      <img class="brand-logo" src="${LOGO}" alt="">
      <span class="brand-text"><strong>FTL</strong><small>For Truth &amp; Life</small></span>
    </a>`;

  const header = document.getElementById('site-header');
  if (header) {
    header.outerHTML = `
    <header class="site-header" id="top">
      <div class="wrap header-inner">
        ${brand()}
        <button class="menu-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
        <nav id="nav" class="nav">
          ${NAV.map(([k, h, l]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${l}</a>`).join('')}
          <a href="https://www.3bridges.org.uk/" class="nav-login">Log in</a>
        </nav>
      </div>
    </header>`;
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.outerHTML = `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          ${brand('brand-footer')}
          <p class="footer-note">Through the lens of civilizational reflection.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="works.html?c=watch">Videos</a>
          <a href="works.html?c=stories">Stories</a>
          <a href="works.html?c=books">Books</a>
          <a href="works.html?c=health">Health &amp; Wellness</a>
          <a href="works.html?c=growth">Inner Growth</a>
        </div>
        <div>
          <h4>Connect</h4>
          <a href="reading.html">Reading Together</a>
          <a href="membership.html">Membership</a>
          <a href="https://www.theftl.org">theFTL.org</a>
        </div>
        <div>
          <h4>Legal</h4>
          <a href="https://www.3bridges.org.uk/">Privacy Policy</a>
          <a href="https://www.3bridges.org.uk/">Copyright Notice</a>
          <a href="https://www.3bridges.org.uk/">Terms of Use</a>
        </div>
      </div>
      <div class="wrap footer-base">© 2026 Fangtianliang</div>
    </footer>`;
  }

  // Mobile menu
  const t = document.querySelector('.menu-toggle');
  const n = document.getElementById('nav');
  if (t && n) {
    t.addEventListener('click', () => {
      const open = n.classList.toggle('open');
      t.setAttribute('aria-expanded', open);
    });
  }

  // Helpers shared by page scripts
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const fmtDate = (d) => d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const niceTitle = (t) => {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    const orig = t;
    t = t.replace(/^(?:L\d\s*[|:]?\s*)?(?:(?:BK|IG|HW|US)\s*\d+|HJ\s*V(?:ol)?\s*\d+)\s*[:|\-–]?\s*/i, '');
    t = t.replace(/^L\d\s*(?:[|:I]\s+)?(?=\S)/, '');
    t = t.replace(/\s*[-–]?\s*(?:L\d\s*I?\s*)?(?:BK|IG|HW|US)\s*[-\s]?\d+(?:\s*[-–]\s*(Vol\.?\s*[IVX\d]+))?(?:\s*-\s*V\d)?(?:\s*L\d)?\s*$/i, (m, vol) => vol ? ` (${vol.replace(/^Vol\.?\s*/i, 'Vol. ')})` : '');
    t = t.replace(/[\s_\-–]+$/, '').trim();
    return t || orig;
  };
  const data = window.FTL || { cats: [], posts: [] };
  const catName = (k) => (data.cats.find((c) => c.key === k) || {}).name || k;
  const kind = (p) => p.video ? 'Video' : p.cats.includes('books') ? 'Book' : 'Article';
  const readMeta = (p) => [kind(p), fmtDate(p.date), p.min && p.min > 1 ? p.min + ' min read' : ''].filter(Boolean).join(' · ');
  const thumb = (p, w, h) => p.img ? p.img.replace(/\/v1\/fill\/w_\d+,h_\d+,/, `/v1/fill/w_${w},h_${h},`) : '';
  const postUrl = (p) => 'post.html?p=' + encodeURIComponent(p.slug);

  const card = (p, opts = {}) => {
    const portrait = p.ih > p.iw;
    const img = portrait ? thumb(p, 480, 720) : thumb(p, 720, 405);
    const primary = opts.cat && p.cats.includes(opts.cat) ? opts.cat : p.cats[0];
    return `
    <a class="card post-card" href="${postUrl(p)}">
      <div class="thumb${portrait ? ' thumb-portrait' : ''}"${portrait && img ? ` style="--bg:url('${esc(img)}')"` : ''}>
        ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<div class="thumb-fallback"><span>${esc(niceTitle(p.title))}</span></div>`}
        ${p.video ? '<span class="play" aria-hidden="true"></span>' : ''}
      </div>
      <p class="card-cat">${esc(catName(primary))}</p>
      <h3>${esc(niceTitle(p.title))}</h3>
      ${opts.desc !== false && p.desc ? `<p class="card-desc">${esc(clean(p.desc))}</p>` : ''}
      <p class="meta">${esc(readMeta(p))}</p>
    </a>`;
  };

  // Reveal-on-scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.08 }) : null;
  const reveal = (root = document) => root.querySelectorAll('section:not(.hero):not(.page-hero):not(.reveal)').forEach((s) => {
    if (!io) return;
    s.classList.add('reveal'); io.observe(s);
  });

  window.SITE = { esc, clean, niceTitle, fmtDate, data, catName, kind, readMeta, thumb, postUrl, card, reveal };
  document.addEventListener('DOMContentLoaded', () => reveal());
})();
