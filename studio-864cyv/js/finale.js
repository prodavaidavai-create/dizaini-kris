// Финал курса: окно «Ура!» с блёстками и сертификат, который скачивается в PDF.
// Подпись берётся из assets/ui/signature.svg (замени файл своей подписью, можно PNG с тем же именем, поменяв путь ниже).
(function () {
  const $ = s => document.querySelector(s);
  const SIGN = 'assets/ui/signature.svg';
  const PHOTO = 'assets/login-banner.jpg';
  const TITLE = 'assets/ui/login-title.svg';
  const W = 2339, H = 1654;                 // A4 альбомный, 200 dpi
  const INK = '#140A22', MUT = '#6B5F7A', ACC = '#A100FF', LINE = '#ECE6F2';
  const NK = 'dzk_cert_name';
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  let assets;
  async function load() {
    if (assets) return assets;
    const svg = await fetch(TITLE).then(r => r.text()).catch(() => '');
    const title = svg ? await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)) : null;
    const [photo, sign] = await Promise.all([img(PHOTO), img(SIGN)]);
    await Promise.all(['700 180px "TT Bluescreens"', '400 40px Inter', '600 40px Inter'].map(f => document.fonts.load(f).catch(() => {})));
    return (assets = { title, photo, sign });
  }

  function wrap(ctx, text, x, y, max, lh) {
    let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > max && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = t;
    }
    ctx.fillText(line, x, y);
    return y;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function star(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.quadraticCurveTo(r * .12, r * .12, 0, r); ctx.quadraticCurveTo(-r * .12, r * .12, 0, 0); }
    ctx.fill(); ctx.restore();
  }

  function fitName(ctx, name, max) {
    let size = 190;
    do { ctx.font = `700 ${size}px "TT Bluescreens", Inter, sans-serif`; size -= 6; } while (ctx.measureText(name).width > max && size > 80);
  }

  function draw(cv, name, a, date, num) {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = LINE; ctx.lineWidth = 4; rr(ctx, 60, 60, W - 120, H - 120, 56); ctx.stroke();

    // правая колонка: фото из баннера входа и надпись курса
    const px = 1500, py = 120, pw = W - px - 120, ph = H - 240;
    ctx.save(); rr(ctx, px, py, pw, ph, 44); ctx.clip();
    ctx.fillStyle = '#F08BC3'; ctx.fillRect(px, py, pw, ph);
    if (a.photo) { const s = Math.max(pw / a.photo.width, ph / a.photo.height), iw = a.photo.width * s, ih = a.photo.height * s; ctx.drawImage(a.photo, px + (pw - iw) / 2, py + ph - ih, iw, ih); }
    if (a.title) { const tw = pw * .74, th = tw * a.title.height / a.title.width; ctx.drawImage(a.title, px + (pw - tw) / 2, py + 64, tw, th); }
    ctx.restore();
    star(ctx, px - 8, py + 210, 46, ACC); star(ctx, px + 40, py + 300, 22, '#F08BC3'); star(ctx, px + pw - 30, py + ph - 40, 56, '#FFE45C');

    // левая колонка
    const x = 170, max = px - x - 110;
    ctx.textBaseline = 'alphabetic'; ctx.fillStyle = ACC; ctx.font = '600 38px Inter, sans-serif';
    ctx.letterSpacing = '8px'; ctx.fillText('СЕРТИФИКАТ', x, 250); ctx.letterSpacing = '0px';
    ctx.fillStyle = MUT; ctx.font = '400 32px Inter, sans-serif'; ctx.fillText(num, x, 304);

    ctx.fillStyle = MUT; ctx.font = '400 44px Inter, sans-serif'; ctx.fillText('Выдан', x, 520);
    ctx.fillStyle = INK; fitName(ctx, name || 'Твоё имя', max); ctx.fillText(name || 'Твоё имя', x, 700);
    ctx.font = '600 56px Inter, sans-serif';
    let y = wrap(ctx, 'за прохождение курса «Дизайни с Крис»: дизайн и запуск сайтов', x, 830, max, 72);
    ctx.fillStyle = MUT; ctx.font = '400 38px Inter, sans-serif';
    wrap(ctx, '11 уроков: бриф и прототип, референсы, дизайн в Фигме, фото, состояния и адаптивы, перенос в код с Claude, анимации, полёт дрона, хостинг, домен и заявки.', x, y + 96, max, 54);

    // подпись и дата
    const by = H - 250;
    if (a.sign) ctx.drawImage(a.sign, x - 10, by - 150, 330, 330 * a.sign.height / a.sign.width);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, by + 20); ctx.lineTo(x + 440, by + 20); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '600 36px Inter, sans-serif'; ctx.fillText('Крис', x, by + 76);
    ctx.fillStyle = MUT; ctx.font = '400 32px Inter, sans-serif'; ctx.fillText('автор курса', x, by + 120);
    const dx = x + 620;
    ctx.beginPath(); ctx.moveTo(dx, by + 20); ctx.lineTo(dx + 400, by + 20); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '600 36px Inter, sans-serif'; ctx.fillText(date, dx, by + 76);
    ctx.fillStyle = MUT; ctx.font = '400 32px Inter, sans-serif'; ctx.fillText('дата выдачи', dx, by + 120);
  }

  // Минимальный PDF: одна страница A4 с картинкой сертификата (без библиотек)
  function pdf(jpeg, w, h) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
    const obj = (n, body, stream) => { offs[n] = len; put(`${n} 0 obj\n${body}\n`); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
    const content = enc.encode('q 842 0 0 595 0 0 cm /Im0 Do Q');
    put('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
    obj(5, `<< /Length ${content.length} >>`, content);
    const x = len;
    put(`xref\n0 6\n0000000000 65535 f \n${offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  // Блёстки и звёздочки на весь экран
  function sparkles(cv) {
    const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    const colors = [ACC, '#D58DFF', '#F08BC3', '#FFE45C', '#FFC94D'];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, ps = [], raf, t0 = performance.now();
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const make = burst => {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      return burst
        ? { x: w / 2, y: h * .38, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 4 + Math.random() * 9, c: colors[Math.random() * 5 | 0], s: Math.random() < .55, rot: Math.random() * 6, vr: (Math.random() - .5) * .2, life: 1 }
        : { x: Math.random() * w, y: -20, vx: (Math.random() - .5) * 1.2, vy: 1 + Math.random() * 2, r: 3 + Math.random() * 7, c: colors[Math.random() * 5 | 0], s: Math.random() < .5, rot: Math.random() * 6, vr: (Math.random() - .5) * .1, life: 1 };
    };
    if (!calm) for (let k = 0; k < 140; k++) ps.push(make(true));
    const twinkles = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 6 + Math.random() * 12, c: colors[Math.random() * 5 | 0], p: Math.random() * 6 }));
    const tick = now => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const s of twinkles) { const k = calm ? .8 : (Math.sin(t * 2.2 + s.p) + 1) / 2; ctx.globalAlpha = .25 + k * .6; star(ctx, s.x * w, s.y * h, s.r * (.6 + k * .5), s.c); }
      if (!calm && t < 7 && Math.random() < .6) ps.push(make(false));
      ps = ps.filter(p => p.life > 0 && p.y < h + 40);
      for (const p of ps) {
        p.vy += .18; p.vx *= .985; p.vy = Math.min(p.vy, 6); p.x += p.vx; p.y += p.vy; p.rot += p.vr; if (t > 6) p.life -= .006;
        ctx.globalAlpha = Math.max(p.life, 0);
        if (p.s) star(ctx, p.x, p.y, p.r * 1.6, p.c);
        else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }
      }
      ctx.globalAlpha = 1;
      if (!calm) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); ctx.clearRect(0, 0, w, h); };
  }

  let stop = null;
  async function show(user) {
    const box = $('#fin'), cv = $('#cert'), form = $('#finForm'), input = form.name;
    const d = new Date(), date = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const num = '№ DZK-' + d.getFullYear() + '-' + String(Math.abs([...(user.email || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 100000).padStart(5, '0');
    input.value = localStorage.getItem(NK) || user.name || '';
    box.hidden = false; document.documentElement.classList.add('no-scroll');
    if (stop) stop(); stop = sparkles($('#finFx'));
    const a = await load();
    const redraw = () => draw(cv, input.value.trim(), a, date, num);
    redraw();
    input.oninput = () => { localStorage.setItem(NK, input.value.trim()); redraw(); };
    form.onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      redraw();
      const bin = atob(cv.toDataURL('image/jpeg', .92).split(',')[1]), bytes = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      const url = URL.createObjectURL(pdf(bytes, W, H)), link = document.createElement('a');
      link.href = url; link.download = 'Сертификат Дизайни с Крис.pdf'; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    $('#finClose').focus();
  }
  function hide() { $('#fin').hidden = true; document.documentElement.classList.remove('no-scroll'); if (stop) { stop(); stop = null; } }
  document.addEventListener('click', e => { if (e.target.closest('#finClose')) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#fin').hidden) hide(); });
  window.Finale = { show, hide };
})();
