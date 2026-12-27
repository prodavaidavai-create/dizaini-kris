// Слой данных: демо-режим (без сервера) или Supabase.
// Тексты уроков открыты (они и так есть на лендинге), а видео и материалы
// в боевом режиме приходят только ученикам: таблица lesson_media и закрытое
// хранилище materials защищены правилами доступа (см. supabase/schema.sql).
(function () {
  const cfg = window.APP_CONFIG || {};
  const LIVE = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  let sb = null;
  const RK = 'dzk_remember';
  const remember = on => localStorage.setItem(RK, on ? '1' : '0');

  async function client() {
    if (!LIVE) return null;
    if (sb) return sb;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    // «Запомнить меня»: сессия в localStorage, иначе только до закрытия браузера
    const storage = {
      getItem: k => localStorage.getItem(k) ?? sessionStorage.getItem(k),
      setItem: (k, v) => (localStorage.getItem(RK) === '0' ? sessionStorage : localStorage).setItem(k, v),
      removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
    };
    sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      auth: { persistSession: true, detectSessionInUrl: true, flowType: 'implicit', storage }
    });
    return sb;
  }

  const lessonsAll = () => window.COURSE.modules.flatMap(m => m.lessons);

  // ---------- демо ----------
  const DK = 'dzk_demo_user', PK = 'dzk_progress';
  const demo = {
    async user() { if (cfg.open) return { email: '', tariff: 'sama', open: true }; try { return JSON.parse(localStorage.getItem(DK)); } catch (e) { return null; } },
    async signIn(email) {
      const tariff = /premium|kris/i.test(location.search) ? 'kris' : 'sama';
      const u = { email, tariff };
      localStorage.setItem(DK, JSON.stringify(u));
      return u;
    },
    async signOut() { localStorage.removeItem(DK); },
    async reset() { return true; },
    async magic() { return true; },
    async setPassword() { return true; },
    async ask(text, lessonId) {
      const q = JSON.parse(localStorage.getItem('dzk_questions') || '[]');
      q.push({ text, lessonId, at: Date.now() });
      localStorage.setItem('dzk_questions', JSON.stringify(q));
      return true;
    },
    async media(id) { const l = lessonsAll().find(x => x.id === id); return { video: l.video, materials: l.materials }; },
    async fileUrl(f) { return f; },
    async progress() { try { return JSON.parse(localStorage.getItem(PK)) || []; } catch (e) { return []; } },
    async mark(id, on) {
      const p = new Set(await demo.progress());
      on ? p.add(id) : p.delete(id);
      localStorage.setItem(PK, JSON.stringify([...p]));
    }
  };

  // ---------- Supabase ----------
  const live = {
    async user() {
      const c = await client();
      const { data } = await c.auth.getSession();
      const s = data.session;
      if (!s) return null;
      const { data: st } = await c.from('students').select('tariff').eq('user_id', s.user.id).maybeSingle();
      return { email: s.user.email, tariff: st ? st.tariff : null, id: s.user.id };
    },
    async signIn(email, password) {
      const c = await client();
      const { error } = await c.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message.includes('Invalid') ? 'Неверная почта или пароль' : error.message);
      return live.user();
    },
    async signOut() { const c = await client(); await c.auth.signOut(); },
    async reset(email) {
      const c = await client();
      const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html' });
      if (error) throw error;
      return true;
    },
    async magic(email) {
      const c = await client();
      const { error } = await c.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'kurs.html' } });
      if (error) throw error;
      return true;
    },
    async setPassword(password) {
      const c = await client();
      const { error } = await c.auth.updateUser({ password });
      if (error) throw error;
      return true;
    },
    async ask(text, lessonId) {
      const c = await client();
      const { data } = await c.auth.getUser();
      const { error } = await c.from('questions').insert({ user_id: data.user.id, email: data.user.email, lesson_id: lessonId || null, text });
      if (error) throw error;
      return true;
    },
    async media(id) {
      const c = await client();
      const { data } = await c.from('lesson_media').select('video, materials').eq('lesson_id', id).maybeSingle();
      const l = lessonsAll().find(x => x.id === id);
      return data ? { video: data.video || '', materials: data.materials || [] } : { video: '', materials: l.materials.map(m => ({ ...m, file: '' })) };
    },
    async fileUrl(f) {
      if (!f || /^https?:/.test(f)) return f;
      const c = await client();
      const { data } = await c.storage.from('materials').createSignedUrl(f, 60 * 60, { download: true });
      return data ? data.signedUrl : '';
    },
    async progress() {
      const c = await client();
      const { data } = await c.from('progress').select('lesson_id');
      return (data || []).map(r => r.lesson_id);
    },
    async mark(id, on) {
      const c = await client();
      const { data } = await c.auth.getUser();
      if (on) await c.from('progress').upsert({ user_id: data.user.id, lesson_id: id });
      else await c.from('progress').delete().eq('lesson_id', id);
    }
  };

  window.API = Object.assign({ LIVE, client, remember, lessonsAll, urlHasAuth: () => /type=(recovery|invite|signup)/.test(location.hash) }, LIVE ? live : demo);
})();
