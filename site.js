// Shared layout + helpers for every page.
(function () {
  const T = window.I18N || { t: (k) => k, apply() {}, lang: 'en', setLang() {}, date: (d) => d };
  const { t } = T;
  const page = document.body.dataset.page || '';

  // Three arches: the "three bridges" between East & West, tradition & modernity, science & faith
  const LOGO = `<img class="brand-logo" src="img/logo.png" alt="" width="44" height="44">`;

  const NAV = [
    ['community', 'community.html', 'nav.community'],
    ['write', 'write.html', 'nav.write'],
    ['works', 'works.html', 'nav.ftl'],
    ['reading', 'reading.html', 'nav.reading'],
    ['membership', 'membership.html', 'nav.membership'],
  ];

  const brand = (cls = '') => `
    <a href="index.html" class="brand ${cls}" aria-label="${t('brand.name')}">
      ${LOGO}
      <span class="brand-text"><strong data-i18n="brand.name">${t('brand.name')}</strong><small data-i18n="brand.tag">${t('brand.tag')}</small></span>
    </a>`;

  const header = document.getElementById('site-header');
  if (header) {
    header.outerHTML = `
    <header class="site-header" id="top">
      <div class="wrap header-inner">
        ${brand()}
        <button class="menu-toggle" aria-expanded="false" aria-controls="nav">${t('nav.menu')}</button>
        <nav id="nav" class="nav">
          ${NAV.map(([k, h, l]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''} data-i18n="${l}">${t(l)}</a>`).join('')}
          <a class="nav-login" id="nav-account" href="account.html"${page === 'account' ? ' aria-current="page"' : ''}>${t('nav.signin')}</a>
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
          <p class="footer-note" data-i18n="foot.note">${t('foot.note')}</p>
        </div>
        <div>
          <h4 data-i18n=\"foot.community\">${t('foot.community')}</h4>
          <a href=\"community.html\" data-i18n=\"foot.browse\">${t('foot.browse')}</a>
          <a href=\"write.html\" data-i18n=\"foot.write\">${t('foot.write')}</a>
          <a href=\"account.html\" data-i18n=\"foot.account\">${t('foot.account')}</a>
          <a href=\"reading.html\" data-i18n=\"foot.reading\">${t('foot.reading')}</a>
          <a href=\"membership.html\" data-i18n=\"foot.membership\">${t('foot.membership')}</a>
        </div>
        <div>
          <h4 data-i18n=\"foot.ftl\">${t('foot.ftl')}</h4>
          <a href=\"works.html?c=watch\" data-i18n=\"foot.videos\">${t('foot.videos')}</a>
          <a href=\"works.html?c=stories\" data-i18n=\"foot.stories\">${t('foot.stories')}</a>
          <a href=\"works.html?c=books\" data-i18n=\"foot.books\">${t('foot.books')}</a>
          <a href=\"works.html?c=health\" data-i18n=\"foot.health\">${t('foot.health')}</a>
          <a href=\"works.html?c=growth\" data-i18n=\"foot.growth\">${t('foot.growth')}</a>
        </div>
      </div>
      <div class="wrap footer-base"><span data-i18n="foot.copy">${t('foot.copy')}</span><span class="footer-legal"><a href=\"privacy.html\" data-i18n=\"foot.privacy\">${t('foot.privacy')}</a><a href=\"terms.html\" data-i18n=\"foot.terms\">${t('foot.terms')}</a></span></div>
    </footer>`;
  }
  T.apply();

  // ---- Community API ----
  const api = async (path, opts = {}) => {
    let res;
    try {
      res = await fetch('/api' + path, {
        method: opts.method || (opts.body ? 'POST' : 'GET'),
        headers: opts.body ? { 'Content-Type': 'application/json' } : {},
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        credentials: 'same-origin',
      });
    } catch (e) { throw new Error(t('err.network')); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const key = 'err.' + (data.error || 'server');
      const err = new Error(t(key) === key ? t('err.server') : t(key));
      err.code = data.error; err.status = res.status;
      throw err;
    }
    return data;
  };
  let meP = null;
  const me = () => (meP = meP || api('/me').then((d) => d.user).catch(() => null));
  // Show the reader's name instead of "Sign in" once we know who they are
  const acct = document.getElementById('nav-account');
  if (acct) me().then((u) => { if (u) acct.textContent = u.name; });
  // Editors get the "Edit site" button: retype any text on the page in place
  me().then((u) => {
    if (!u || u.role !== 'editor') return;
    const s = document.createElement('script'); s.src = 'edit.js?v=2'; s.defer = true;
    document.body.appendChild(s);
  });

  // Mobile menu
  const mt = document.querySelector('.menu-toggle');
  const n = document.getElementById('nav');
  if (mt && n) {
    mt.addEventListener('click', () => {
      const open = n.classList.toggle('open');
      mt.setAttribute('aria-expanded', open);
    });
  }

  // Helpers shared by page scripts
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const fmtDate = (d) => d ? new Date(d + 'T12:00:00Z').toLocaleDateString(T.lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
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


  // ---- Community helpers ----
  const workUrl = (w) => 'work.html?id=' + w.id;
  const authorUrl = (slug) => 'author.html?u=' + encodeURIComponent(slug);
  const commentsLabel = (n) => n === 1 ? t('comments.one') : t('comments.n', { n });
  const workCard = (w, opts = {}) => `
    <a class="card work-card" href="${workUrl(w)}" lang="${w.lang === 'zh' ? 'zh-Hans' : 'en'}">
      <p class="card-cat">${esc(t('cat.' + w.category))}${w.lang === 'zh' ? ' · 中文' : ' · EN'}</p>
      <h3>${esc(w.title)}</h3>
      ${w.summary ? `<p class="card-desc">${esc(w.summary)}</p>` : ''}
      <p class="meta">${opts.noAuthor ? '' : `${esc(w.author.name)} · `}${esc(T.date(w.published_at))}${w.comments ? ' · ' + esc(commentsLabel(w.comments)) : ''}</p>
    </a>`;

  // Writers' plain text → safe HTML: blank lines split paragraphs, "## " is a heading, "> " a quotation
  const renderBody = (text) => String(text || '').split(/\n\s*\n/).map((block) => {
    const b = block.trim();
    if (!b) return '';
    if (/^#{1,3}\s/.test(b)) return `<h2>${esc(b.replace(/^#{1,3}\s+/, ''))}</h2>`;
    if (/^>\s?/.test(b)) return `<blockquote>${esc(b.replace(/^>\s?/gm, '')).replace(/\n/g, '<br>')}</blockquote>`;
    return `<p>${esc(b).replace(/\n/g, '<br>')}</p>`;
  }).join('');

  // Discussion under a work ("work:12") or one of the site's own posts ("post:<slug>")
  async function comments(el, target) {
    el.innerHTML = `<div class="wrap narrow"><h2 class="comments-h">${t('c.h')}</h2><ol class="comment-list" aria-live="polite"><li class="muted">${t('loading')}</li></ol><div class="comment-form"></div></div>`;
    const list = el.querySelector('.comment-list');
    const form = el.querySelector('.comment-form');
    const user = await me();
    let data = { comments: [], can_moderate: false };
    const row = (c) => `<li class="comment${c.status === 'hidden' ? ' is-hidden' : ''}" data-id="${c.id}">
        <p class="comment-meta"><a href="${authorUrl(c.author.slug)}">${esc(c.author.name)}</a> · ${esc(T.date(c.created_at))}${c.status === 'hidden' ? ` · <em>${t('c.hidden')}</em>` : ''}</p>
        <div class="comment-body">${renderBody(c.body)}</div>
        <p class="comment-actions">
          ${c.mine ? `<button type="button" class="link-btn" data-act="delete">${t('delete')}</button>` : user ? `<button type="button" class="link-btn" data-act="report">${t('c.report')}</button>` : ''}
          ${data.can_moderate ? `<button type="button" class="link-btn" data-act="${c.status === 'hidden' ? 'show' : 'hide'}">${t(c.status === 'hidden' ? 'c.show' : 'c.hide')}</button>` : ''}
        </p></li>`;
    const draw = () => { list.innerHTML = data.comments.length ? data.comments.map(row).join('') : `<li class="muted">${t('c.empty')}</li>`; };
    try { data = await api('/comments?target=' + encodeURIComponent(target)); } catch (e) { /* show an empty list */ }
    draw();
    if (user) {
      form.innerHTML = `<form><label class="sr-only" for="c-text">${t('c.h')}</label>
        <textarea id="c-text" rows="4" maxlength="4000" required placeholder="${esc(t('c.ph'))}"></textarea>
        <p class="form-msg" role="alert"></p><button class="btn btn-primary">${t('c.post')}</button></form>`;
      const f = form.querySelector('form');
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ta = f.querySelector('textarea'); const msg = f.querySelector('.form-msg'); const btn = f.querySelector('button');
        btn.disabled = true; msg.textContent = '';
        try {
          const r = await api('/comments', { body: { target, body: ta.value } });
          data.comments.push(r.comment); draw(); ta.value = '';
        } catch (err) { msg.textContent = err.message; }
        btn.disabled = false;
      });
    } else {
      form.innerHTML = `<p class="signin-note">${t('c.signin', { next: encodeURIComponent(location.pathname.replace(/^\//, '') + location.search) })}</p>`;
    }
    list.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      const li = b.closest('li'); const id = li.dataset.id; const act = b.dataset.act;
      try {
        if (act === 'delete') {
          if (!confirm(t('c.delete_q'))) return;
          await api('/comments/' + id, { method: 'DELETE', body: {} });
          data.comments = data.comments.filter((c) => String(c.id) !== id);
        } else if (act === 'report') {
          const reason = prompt(t('c.report_q'));
          if (reason === null) return;
          await api('/comments/' + id + '/report', { body: { reason } });
          b.replaceWith(Object.assign(document.createElement('span'), { className: 'muted', textContent: t('c.reported') }));
          return;
        } else {
          await api('/editor/comments/' + id, { body: { action: act } });
          data.comments.find((c) => String(c.id) === id).status = act === 'hide' ? 'hidden' : 'visible';
        }
        draw();
      } catch (err) { alert(err.message); }
    });
  }

  // Pages that show one item from the address (a post, work or author) set their own search details once it is known
  const ORIGIN = 'https://3bridges.org.uk';
  const setSeo = ({ title, desc, path }) => {
    document.title = title + ' — Three Bridges';
    desc = clean(desc);
    if (desc.length > 160) desc = desc.slice(0, 160).replace(/\s+\S*$/, '') + '…';
    const m = document.querySelector('meta[name="description"]');
    if (m && desc) m.content = desc;
    const l = document.querySelector('link[rel="canonical"]') || document.head.appendChild(document.createElement('link'));
    l.rel = 'canonical';
    l.href = ORIGIN + path;
  };

  window.SITE = { setSeo, esc, clean, niceTitle, fmtDate, data, catName, kind, readMeta, thumb, postUrl, card, reveal, t, T, api, me, workCard, workUrl, authorUrl, renderBody, comments, commentsLabel };
  document.addEventListener('DOMContentLoaded', () => reveal());
})();
