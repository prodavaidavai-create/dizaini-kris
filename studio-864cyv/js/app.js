(async function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ARROW = '<svg class="ar" viewBox="0 0 16 16" fill="none"><path d="M4.5 11.5L11.5 4.5M11.5 10.25V4.5H5.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LOCK = '<svg viewBox="0 0 14 14" fill="none"><path d="M4.375 6.125h5.25c.967 0 1.75.784 1.75 1.75V10.5c0 .967-.783 1.75-1.75 1.75h-5.25c-.967 0-1.75-.783-1.75-1.75V7.875c0-.966.783-1.75 1.75-1.75z" stroke="currentColor" stroke-width="1.3"/><path d="M4.8125 6.125v-1.75a2.1875 2.1875 0 014.375 0v1.75" stroke="currentColor" stroke-width="1.3"/></svg>';
  const UNLOCK = '<svg viewBox="0 0 14 14" fill="none"><path d="M4.375 6.125h5.25c.967 0 1.75.784 1.75 1.75V10.5c0 .967-.783 1.75-1.75 1.75h-5.25c-.967 0-1.75-.783-1.75-1.75V7.875c0-.966.783-1.75 1.75-1.75z" stroke="currentColor" stroke-width="1.3"/><path d="M4.8125 6.125v-1.75a2.1875 2.1875 0 013.734-1.547" stroke="currentColor" stroke-width="1.3"/></svg>';
  const DONE = '<svg viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHECK = '<svg class="pts__i" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M6 10.2l2.6 2.6L14 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DL = '<svg class="mat__dl" viewBox="0 0 20 20" fill="none"><path d="M10 3.33V12.5M13.75 8.75L10 12.5 6.25 8.75M4.17 15.83h11.66" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const OUT = '<svg class="mat__dl" viewBox="0 0 16 16" fill="none"><path d="M4.5 11.5L11.5 4.5M11.5 10.25V4.5H5.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HAND = '<svg viewBox="0 0 24 24" fill="none"><path d="M9.5 11.5V6.8a1.4 1.4 0 012.8 0V11m0-1V4.9a1.4 1.4 0 012.8 0V10m0-.3V6.4a1.4 1.4 0 012.8 0v6.1c0 4.1-2.6 7-6.2 7-2.4 0-3.9-1-5.2-2.9l-2.3-3.5a1.4 1.4 0 012.2-1.7l1.3 1.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PLAY = '<svg viewBox="0 0 42 42" fill="#fff"><path d="M14.2 10.15c-1.75-1-3.94.25-3.94 2.28v17.17c0 2.02 2.19 3.28 3.94 2.27l14.88-8.58c1.75-1.01 1.75-3.54 0-4.55L14.2 10.15z"/></svg>';
  const TAG = { figma: 'FIG', pdf: 'PDF', doc: 'DOC', zip: 'ZIP', link: 'URL' };
  const TYPES = { figma: 'Фигма', pdf: 'PDF', doc: 'Документ', zip: 'Архив', link: 'Ссылка' };
  const TARIFF = { kris: 'Дизайни с Крис', sama: 'Дизайни сам' };

  if (API.LIVE) await API.client();
  const user = await API.user();
  if (!user) return location.replace('index.html');
  if (API.LIVE && !user.tariff) {
    $('#lesson').innerHTML = '<div class="card" style="grid-column:1/-1"><h2 class="hi__t">Доступ ещё не открыт</h2><p class="card__p">Если ты уже оплатила курс, напиши Крис, и мы всё проверим.</p></div>';
    return;
  }
  const C = window.COURSE;
  $('#demo').hidden = API.LIVE;
  $('#mail').textContent = $('#accMail').textContent = $('#askMail').textContent = user.email;
  $('#tariff').textContent = $('#accTariff').textContent = TARIFF[user.tariff] || TARIFF.sama;
  // Курс по скрытой ссылке без входа: прячем всё, что связано с аккаунтом
  if (user.open) {
    $('#demo').hidden = true;
    ['#mail', '#tariff', '#ask'].forEach(s => $(s).hidden = true);
    $('.acc').closest('section').hidden = true;
  }

  const all = API.lessonsAll();
  const modOf = id => C.modules.find(m => m.lessons.some(l => l.id === id));
  let done = new Set(await API.progress());
  let current = null;
  // Урок открыт, если досмотрен предыдущий. Урок 0 по желанию, поэтому уроки 0 и 1 открыты сразу.
  const isOpen = i => i === 0 || all[i - 1].optional || done.has(all[i - 1].id);
  const req = all.filter(l => !l.optional);                    // обязательные уроки 1–11
  const finished = () => req.every(l => done.has(l.id));
  const skip = (l, k) => l.optional && all.slice(k + 1).some(x => done.has(x.id));   // урок 0 не напоминаем, если ученик пошёл дальше
  const firstTodo = () => { const i = all.findIndex((l, k) => isOpen(k) && !done.has(l.id) && !skip(l, k)); return all[i < 0 ? all.length - 1 : i].id; };
  const label = l => 'Урок ' + l.id;

  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('is-on'), 2600); }

  function renderTrack(cur) {
    $('#track').innerHTML = all.map((l, i) => {
      const open = isOpen(i), d = done.has(l.id);
      const cls = ['tab', l.id === cur && 'is-on', d && 'is-done', !open && 'is-lock', l.soon && 'is-soon'].filter(Boolean).join(' ');
      const n = d && l.id !== cur ? DONE : open ? UNLOCK : LOCK;
      const line = i ? `<i class="track__line${done.has(all[i - 1].id) ? ' is-done' : ''}"></i>` : '';
      return `${line}<a class="${cls}" href="#/${l.id}" title="${esc(l.title)}${l.soon ? ' · скоро' : ''}"${l.id === cur ? ' aria-current="page"' : ''}><span class="tab__n">${n}</span><span class="t">${label(l)}</span></a>`;
    }).join('');
    $('#track').querySelectorAll('.is-lock').forEach(a => a.onclick = e => { e.preventDefault(); toast('Урок откроется, когда досмотришь предыдущий'); });
    const on = $('#track .is-on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // Промпты для фото по сайту (js/prompts.js): раскрывающиеся разделы под видео, у каждого промпта — фото-пример и «Скопировать»
  function promptsHtml(id) {
    const p = (window.COURSE_PROMPTS || {})[id];
    if (!p) return '';
    const item = ([name, img, text]) => `<div class="prm__item">${img ? `<img class="prm__img" src="assets/prompts/${img}" alt="" loading="lazy">` : ''}<div class="prm__body"><div class="prm__head"><b>${esc(name)}</b><button type="button" class="prm__copy">Скопировать</button></div><p class="prm__text">${esc(text)}</p></div></div>`;
    return `<details class="toc prm"><summary>${esc(p.title)}<i aria-hidden="true"></i></summary>
      <p class="prm__intro">${esc(p.intro)}</p>
      ${p.groups.map((g, k) => `<details class="prm__group"${k === 0 ? ' open' : ''}><summary>${esc(g.group)}<span>${g.items.length}</span><i aria-hidden="true"></i></summary>${g.items.map(item).join('')}</details>`).join('')}
      ${p.fixes ? `<div class="prm__fixes"><b>Если ChatGPT выдал не то</b><ul>${p.fixes.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
    </details>`;
  }

  async function renderLesson(id) {
    const i = all.findIndex(l => l.id === id);
    if (i < 0 || !isOpen(i)) return go(firstTodo());
    current = id;
    if (player && player.destroy) { try { player.destroy(); } catch (e) {} player = null; }
    const l = all[i], m = modOf(id), next = all[i + 1];
    renderTrack(id);
    renderProgress();
    const media = await API.media(id);
    const d = done.has(id);
    const num = l.optional ? 'Вводный урок, по желанию' : `Урок ${l.id} из ${req.length}`;
    const sub = [label(l), l.duration].filter(Boolean).join(' · ');
    const nextOpen = next && isOpen(i + 1);
    $('#lesson').innerHTML = `
      <section class="main">
        <div class="head">
          <div class="crumb">${esc(m.short)} · ${num}</div>
          <h1 class="title">${esc(l.title)}</h1>
        </div>
        <div class="video${l.soon ? ' is-soon' : ''}" id="video">
          <div class="video__stub">${l.soon ? '<span class="video__soon">Урок скоро появится</span>' : `<span class="video__play">${PLAY}</span>`}</div>
        </div>
        <div class="under">
          <div class="status${d ? ' is-done' : ''}" id="status"><i></i><span>${d ? 'Урок просмотрен' : l.soon ? 'Урок скоро появится' : l.optional ? 'Урок по желанию: урок 1 уже открыт' : next ? 'Досмотри видео, чтобы открыть следующий урок' : 'Досмотри видео, чтобы завершить курс'}</span></div>
          ${!media.video && !d && !l.soon && !user.open ? '<button class="demo-end" id="fake" type="button">Демо: считать видео досмотренным</button>' : ''}
          <div class="under__btns">
            ${!d && !l.soon ? `<button class="btn2" id="skip" type="button">Знаю материал — дальше</button>` : ''}
            ${next ? `<a class="btn" id="next" href="#/${next.id}" ${nextOpen ? '' : 'disabled'}><span class="btn__pill">${label(next)}</span><span class="btn__arrow">${ARROW}</span></a>` : ''}
          </div>
        </div>
        ${l.toc && l.toc.length ? `<details class="toc" open><summary>Содержание урока<i aria-hidden="true"></i></summary><ol class="toc__list" style="--rows:${Math.ceil(l.toc.length / 2)}">${l.toc.map(([t, name]) => `<li><button type="button" data-t="${secs(t)}"><span class="toc__t">${esc(t)}</span><span>${esc(name)}</span></button></li>`).join('')}</ol></details>` : ''}
        ${promptsHtml(l.id)}
      </section>
      <aside class="side">
        <div class="card">
          <div class="hi">
            <span class="hi__ic">${HAND}</span>
            <div><h2 class="hi__t">${esc(l.hello || l.title)}</h2><p class="hi__s">${esc(sub)}</p></div>
          </div>
          <p class="card__p">${esc(l.about)}</p>
          <hr>
          <div class="sec"><h3 class="lbl">В уроке</h3><ul class="pts">${l.points.map(p => `<li>${CHECK}<span>${esc(p)}</span></li>`).join('')}</ul></div>
          <hr>
          <div class="sec"><h3 class="lbl">Задание</h3><p class="card__p card__p--ink">${esc(l.task)}</p>${l.kris && user.tariff === 'kris' ? `<p class="card__kris"><b>Дизайни с Крис</b>${esc(l.kris)}</p>` : ''}</div>
          <hr>
          <div class="sec sec--mats"><h3 class="lbl">Материалы</h3><div class="mats" id="mats">${media.materials.length ? '' : '<p class="empty">К этому уроку материалов нет</p>'}</div></div>
        </div>
        ${user.tariff === 'kris' ? `<div class="card prem"><h3 class="lbl">Созвоны 1:1</h3><ul>${C.premium.calls.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
          <a class="btn" href="${esc(C.premium.booking || '#')}" target="_blank" rel="noopener"><span class="btn__pill">Записаться</span><span class="btn__arrow">${ARROW}</span></a>
          ${C.premium.chat ? `<a class="prem__chat" href="${esc(C.premium.chat)}" target="_blank" rel="noopener">Чат потока в Телеграме</a>` : ''}</div>` : ''}
      </aside>`;

    const mats = $('#mats');
    for (const f of media.materials) {
      const url = f.file ? await API.fileUrl(f.file) : '';
      const tag = url ? 'a' : 'div';
      const ext = /^https?:/.test(f.file || '') && !/supabase/.test(url) ? ' target="_blank" rel="noopener"' : '';
      const meta = url ? [TYPES[f.type] || 'Файл', f.size].filter(Boolean).join(' · ') : 'Появится к старту';
      mats.insertAdjacentHTML('beforeend', `<${tag} class="mat${url ? '' : ' is-soon'}"${url ? ` href="${esc(url)}"${ext}` : ''}><span class="mat__ic">${TAG[f.type] || 'FILE'}</span><span class="mat__t">${esc(f.title)}<span class="mat__s">${esc(meta)}</span></span>${url ? (f.type === 'link' || f.type === 'figma' ? OUT : DL) : ''}</${tag}>`);
    }

    if (media.video) mountVideo(media.video, () => complete(id));
    const fake = $('#fake'); if (fake) fake.onclick = () => complete(id);
    const skip = $('#skip'); if (skip) skip.onclick = async () => { await complete(id); if (next && !finished()) go(next.id); };
    $('#lesson').querySelectorAll('.toc button').forEach(b => b.onclick = () => seek(+b.dataset.t));
    $('#lesson').querySelectorAll('.prm__copy').forEach(b => b.onclick = async () => {
      const text = b.closest('.prm__item').querySelector('.prm__text').textContent;
      try { await navigator.clipboard.writeText(text); }
      catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
      b.textContent = 'Скопировано'; b.classList.add('is-ok');
      setTimeout(() => { b.textContent = 'Скопировать'; b.classList.remove('is-ok'); }, 1600);
    });
    window.scrollTo({ top: 0 });
  }

  async function complete(id) {
    if (done.has(id)) return;
    done.add(id);
    await API.mark(id, true);
    const i = all.findIndex(l => l.id === id), next = all[i + 1];
    const wasOpen = next && (all[i].optional || false);
    renderTrack(id);
    renderProgress();
    const st = $('#status'); st.classList.add('is-done'); st.querySelector('span').textContent = 'Урок просмотрен';
    const n = $('#next'); if (n) n.removeAttribute('disabled');
    const f = $('#fake'); if (f) f.remove();
    const sk = $('#skip'); if (sk) sk.remove();
    if (finished() && !all[i].optional) return window.Finale.show(user);
    if (next) toast(wasOpen ? 'Урок просмотрен' : `Открыт урок ${next.id}`);
  }

  // Таймкоды: перемотка через API плеера Kinescope, запасной вариант — перезагрузить плеер с ?t=
  let player = null, playerUrl = '';
  const secs = t => t.split(':').reduce((a, n) => a * 60 + +n, 0);
  function seek(sec) {
    const box = $('#video');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (!player || !player.seekTo) return reloadAt(sec);
    const p = player, wait = ms => new Promise(r => setTimeout(r, ms));
    // Видео, которое ещё не запускали, перематывается только после старта — поэтому сначала play
    (async () => {
      try { await p.play(); } catch (e) {}
      for (let k = 0; k < 4; k++) {
        await p.seekTo(sec);
        await wait(500);
        if (Math.abs((await p.getCurrentTime()) - sec) < 3) return;
      }
      reloadAt(sec);
    })().catch(() => reloadAt(sec));
  }
  function reloadAt(sec) {
    if (!playerUrl) return;
    const id = playerUrl.split('/').pop();
    $('#video').innerHTML = `<iframe src="https://kinescope.io/embed/${id}?t=${sec}&autoplay=1" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
  }

  // Видео в Kinescope: урок засчитывается, когда досмотрен до конца (скорость не важна).
  mountVideo.gen = 0;
  function mountVideo(video, onEnd) {
    const box = $('#video');
    // Свой файл (mp4/mov/webm): обычный плеер браузера. Для проверки до загрузки в Kinescope.
    if (/\.(mp4|mov|webm)(\?|$)/i.test(video)) {
      box.innerHTML = '<video class="video__file" controls playsinline preload="metadata"></video>';
      const v = box.firstChild; v.src = video;
      v.addEventListener('loadeddata', () => box.classList.add('is-ready'));
      v.addEventListener('ended', onEnd);
      v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime / v.duration > 0.97) onEnd(); });
      return;
    }
    box.innerHTML = '<div id="kp"></div>';
    const url = /^https?:/.test(video) ? video : 'https://kinescope.io/' + video;
    const gen = ++mountVideo.gen; player = null; playerUrl = url;
    const start = () => window.Kinescope.IframePlayer.create('kp', { url, size: { width: '100%', height: '100%' } })
      .then(p => {
        if (gen !== mountVideo.gen) return p.destroy && p.destroy();
        player = p;
        box.classList.add('is-ready');   // плеер загружен — скелетон больше не нужен
        p.once(p.Events.Ended, onEnd);
        p.on(p.Events.TimeUpdate, e => { const d = e.data; if (d && d.duration && d.currentTime / d.duration > 0.97) onEnd(); });
      });
    if (window.Kinescope && window.Kinescope.IframePlayer) return start();
    window.onKinescopeIframeAPIReady = start;
    const s = document.createElement('script'); s.src = 'https://player.kinescope.io/latest/iframe.player.js'; document.head.appendChild(s);
  }

  // ===== Меню =====
  const menu = $('#menu'), openBtn = $('#menuOpen');
  function setMenu(on) {
    menu.hidden = !on;
    openBtn.setAttribute('aria-expanded', on);
    document.documentElement.classList.toggle('no-scroll', on);
    if (on) { menu.scrollTop = 0; $('#menuClose').focus(); } else openBtn.focus();
  }
  openBtn.onclick = () => setMenu(true);
  $('#menuClose').onclick = () => setMenu(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  function renderProgress() {
    const n = req.filter(l => done.has(l.id)).length, pct = Math.round(n / req.length * 100);
    const word = k => (k % 10 === 1 && k % 100 !== 11) ? 'урока' : 'уроков';
    $('#progNum').textContent = `${n} из ${req.length} ${word(req.length)}`;
    $('#progPct').textContent = pct + '%';
    $('#progBar').style.width = Math.max(pct, 2) + '%';
    const t = firstTodo(), tl = all.find(l => l.id === t);
    const go = $('#progGo');
    go.href = '#/' + t;
    go.textContent = finished() ? 'Мой сертификат' : t === current ? 'Продолжить урок' : `Продолжить: урок ${t}`;
    go.onclick = e => { setMenu(false); if (finished()) { e.preventDefault(); window.Finale.show(user); } };
  }

  $('#faq').innerHTML = (C.faq || []).map(([q, a], i) => `
    <details class="faq__it"${i ? '' : ' open'}><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('');

  if (C.telegram) { const tg = $('#tg'); tg.href = C.telegram; tg.hidden = false; }

  $('#ask').onsubmit = async e => {
    e.preventDefault();
    const f = e.target, text = f.text.value.trim(), b = f.querySelector('button');
    if (text.length < 3) return;
    b.disabled = true;
    try { await API.ask(text, current); f.text.value = ''; $('#askOk').hidden = false; }
    catch (err) { toast('Не получилось отправить. Попробуй ещё раз'); }
    b.disabled = false;
  };

  $('#pwToggle').onclick = () => {
    const pw = $('#pw'), on = pw.hidden;
    pw.hidden = !on; $('#pwToggle').setAttribute('aria-expanded', on);
    if (on) pw.p1.focus();
  };
  $('#pw').onsubmit = async e => {
    e.preventDefault();
    const f = e.target, msg = $('#pwMsg');
    msg.className = 'msg';
    if (f.p1.value !== f.p2.value) { msg.textContent = 'Пароли не совпадают'; msg.classList.add('err'); return; }
    try { await API.setPassword(f.p1.value); f.reset(); msg.textContent = 'Пароль изменён'; msg.classList.add('ok'); }
    catch (err) { msg.textContent = 'Не получилось сменить пароль. Попробуй ещё раз'; msg.classList.add('err'); }
  };
  $('#out').onclick = async () => { await API.signOut(); location.replace('index.html'); };

  function go(id) { location.hash = '#/' + id; }
  function route() { const m = location.hash.match(/#\/(\d+)/); m ? renderLesson(+m[1]) : go(firstTodo()); }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', e => { const a = e.target.closest('a[disabled]'); if (a) { e.preventDefault(); toast('Сначала досмотри этот урок'); } });
  route();
})();
