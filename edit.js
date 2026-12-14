// "Edit site" for editors: click any text on the page, retype it, click away to save.
// Saved per language (English and 中文 are edited separately). Clearing a text puts the original back.
(function () {
  const { api, t, T } = window.SITE;
  const SEL = '[data-i18n],[data-i18n-html],[data-edit]';
  const keyOf = (el) => el.dataset.i18n || el.dataset.i18nHtml || el.dataset.edit;
  const isHtml = (el) => !el.dataset.i18n; // data-i18n texts are plain; the others keep links and emphasis

  const bar = document.createElement('div');
  bar.className = 'edit-bar';
  bar.innerHTML = `<button type="button" class="edit-toggle"></button>
    <a href="editor.html#text">${t('edit.history')}</a>
    <span class="edit-status" role="status" aria-live="polite"></span>`;
  document.body.appendChild(bar);
  const btn = bar.querySelector('.edit-toggle');
  const status = bar.querySelector('.edit-status');
  let timer = null;
  const say = (msg, sticky) => {
    status.textContent = msg;
    clearTimeout(timer);
    if (!sticky) timer = setTimeout(() => { status.textContent = on ? t('edit.lang') : ''; }, 2500);
  };

  let on = false;
  try { on = sessionStorage.getItem('editing') === '1'; } catch (e) {}

  const mark = () => {
    document.querySelectorAll(SEL).forEach((el) => {
      if (el.closest('.edit-bar') || el.closest('[data-noedit]')) return;
      if (on) {
        if (el.isContentEditable) return;
        el.setAttribute('contenteditable', isHtml(el) ? 'true' : 'plaintext-only');
        if (!el.isContentEditable) el.setAttribute('contenteditable', 'true'); // browsers without plaintext-only
        el.classList.add('editable');
      } else {
        el.removeAttribute('contenteditable');
        el.classList.remove('editable');
      }
    });
  };
  const draw = () => {
    document.body.classList.toggle('editing', on);
    btn.textContent = on ? t('edit.off') : t('edit.on');
    btn.setAttribute('aria-pressed', on);
    btn.title = t('edit.hint');
    status.textContent = on ? t('edit.lang') : '';
    mark();
  };
  btn.addEventListener('click', () => {
    if (on && document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
    on = !on;
    try { sessionStorage.setItem('editing', on ? '1' : '0'); } catch (e) {}
    draw();
    if (on) say(t('edit.hint'), true);
  });

  // Pages add content after loading (lists, comments …): make new text editable too
  let pending = false;
  new MutationObserver(() => {
    if (!on || pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; mark(); });
  }).observe(document.body, { childList: true, subtree: true });

  const target = (e) => (on && e.target.closest ? e.target.closest('.editable') : null);
  const read = (el) => (isHtml(el) ? el.innerHTML.trim() : el.innerText.replace(/\s*\n\s*/g, ' ').trim());

  // While editing, links and buttons inside text don't navigate
  document.addEventListener('click', (e) => { if (target(e)) e.preventDefault(); }, true);

  document.addEventListener('focusin', (e) => {
    const el = target(e);
    if (el) el.dataset.before = read(el);
  });
  document.addEventListener('keydown', (e) => {
    const el = target(e);
    if (!el) return;
    if (e.key === 'Escape') {
      if (isHtml(el)) el.innerHTML = el.dataset.before; else el.textContent = el.dataset.before;
      el.blur();
    } else if (e.key === 'Enter' && !isHtml(el)) {
      e.preventDefault(); el.blur();
    }
  });
  // Paste as plain text, so styles from other sites don't come along
  document.addEventListener('paste', (e) => {
    const el = target(e);
    if (!el) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, isHtml(el) ? text : text.replace(/\s*\n\s*/g, ' '));
  });

  document.addEventListener('focusout', async (e) => {
    const el = target(e);
    if (!el) return;
    const before = el.dataset.before;
    const value = read(el);
    delete el.dataset.before;
    if (before === undefined || value === before) return;
    say(t('edit.saving'), true);
    try {
      const r = await api('/editor/text', { method: 'PUT', body: { key: keyOf(el), lang: T.lang, value, html: isHtml(el) } });
      T.setText(keyOf(el), r.value);
      say(r.value === null ? t('edit.reset') : t('edit.saved'));
    } catch (err) {
      if (isHtml(el)) el.innerHTML = before; else el.textContent = before;
      say(err.message);
    }
  });

  draw();
})();
