// Toma Uno — SPA con rutas por hash. Todo el contenido de usuarios se inserta con textContent.
(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const MAX_TEAM = 20;
  const SEMESTERS = [1, 3, 5];
  const SPECIALTIES = [
    { key: 'computacion', label: 'Computación', cls: 'comp', color: 'var(--comp)' },
    { key: 'ejecutivo-bilingue', label: 'Ejecutivo Bilingüe', cls: 'bil', color: 'var(--bil)' },
  ];
  const ROLE_LABEL = { admin: 'Admin', creator: 'Creador', user: 'Usuario' };
  const AVATAR_COLORS = ['#2F6BFF', '#E59A12', '#18A36B', '#E0475B', '#0E9DB3', '#5B6472', '#D9682B'];

  // ---------- Íconos (SVG fijos, sin datos de usuario) ----------
  const ICONS = {
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
    verified: '<path d="M12 2.5l2.2 1.6 2.7-.1.9 2.6 2.2 1.6-.8 2.6.8 2.6-2.2 1.6-.9 2.6-2.7-.1L12 21.5l-2.2-1.6-2.7.1-.9-2.6-2.2-1.6.8-2.6-.8-2.6 2.2-1.6.9-2.6 2.7.1z" fill="currentColor"/><path d="M8.3 12.2l2.5 2.4 4.9-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    pin: '<path d="M9 4h6l-1 5 3 3v1.5H7V12l3-3zM12 13.5V20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    comment: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    flag: '<path d="M5.5 21V4.5h11l-2 4 2 4h-11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    edit: '<path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7zM13.6 6.6l3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    search: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    film: '<rect x="3.5" y="5" width="17" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
    upload: '<path d="M12 15.5V4.5m0 0L7.5 9M12 4.5L16.5 9M5 15v2.5A2 2 0 0 0 7 19.5h10a2 2 0 0 0 2-2V15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    share: '<path d="M12 15V4m0 0L8 8m4-4l4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8.5c.3-.6.9-.6 1.1 0l.6 1.4c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.6 2.2 2.8 2.8l.5-.5c.2-.2.5-.3.8-.2l1.4.6c.6.2.6.8 0 1.1-.9.6-2 .7-3 .2a8 8 0 0 1-3.7-3.7c-.5-1-.4-2.1.2-3z" fill="currentColor"/>',
    download: '<path d="M12 4.5v11m0 0l-4.5-4.5m4.5 4.5l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  };
  function icon(name) {
    const span = document.createElement('span');
    span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
    return span.firstChild;
  }

  // ---------- Utilidades DOM ----------
  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    for (const c of children.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function render(...nodes) {
    app.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
    window.scrollTo(0, 0);
  }

  const wrap = (...children) => h('div', { class: 'wrap' }, ...children);

  let toastTimer;
  function toast(message, isError = false) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'toast' + (isError ? ' error' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3500);
  }

  const fmtDate = (iso) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const spec = (key) => SPECIALTIES.find((s) => s.key === key);
  const groupHref = (sem, esp, orden) => {
    const q = new URLSearchParams();
    if (sem) q.set('sem', sem);
    if (esp) q.set('esp', esp);
    if (orden === 'vistas') q.set('orden', 'vistas');
    const s = q.toString();
    return `#/cortos${s ? `?${s}` : ''}`;
  };

  /** Etiquetas del grupo: semestre y especialidad (con su color). */
  function groupBadges(v) {
    if (!v.semester) return h('div', { class: 'badges' }, h('span', { class: 'badge', text: 'Sin grupo' }));
    const s = spec(v.specialty);
    return h('div', { class: 'badges' },
      h('span', { class: `badge ${s?.cls ?? ''}` }, h('span', { class: 'dot' }), `${v.semester}° ${s?.label ?? ''}`));
  }

  function initials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }
  function avatar(name, small = false) {
    let hash = 0;
    for (const ch of String(name)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return h('span', {
      class: 'avatar' + (small ? ' sm' : ''), 'aria-hidden': 'true',
      style: `background:${AVATAR_COLORS[hash % AVATAR_COLORS.length]}`, text: initials(name),
    });
  }

  const STATUS_LABEL = { pending: 'En revisión', rejected: 'Rechazado' };
  const views = (n) => plural(n, 'vista', 'vistas');
  const shareUrl = (id) => `${location.origin}/v/${id}`;

  const me = () => Api.session.user;
  const isRole = (...roles) => !!me() && roles.includes(me().role);
  const go = (hash) => { location.hash = hash; };

  function requireLogin() {
    if (me()) return true;
    toast('Inicia sesión para continuar');
    go('#/entrar');
    return false;
  }

  // ---------- Navegación ----------
  function renderNav(route) {
    const user = me();
    const link = (href, label, key) => h('a', { href, class: 'navlink' + (route === key ? ' current' : ''), text: label });
    const links = h('div', { class: 'nav-links' }, link('#/', 'Inicio', ''), link('#/cortos', 'Cortos', 'cortos'));
    const account = h('div', { class: 'nav-account' });
    if (user) {
      if (isRole('creator', 'admin')) links.append(link('#/mis-cortos', 'Mis cortos', 'mis-cortos'));
      if (isRole('admin')) {
        const adminLink = link('#/admin', 'Administrar', 'admin');
        adminLink.append(adminDot);
        links.append(adminLink);
        refreshAdminDot();
      }
      if (isRole('creator', 'admin')) account.append(h('a', { href: '#/subir', class: 'btn sm' }, icon('upload'), 'Subir corto'));
      account.append(
        h('span', { class: 'me-chip', title: `${user.name} (${ROLE_LABEL[user.role]})` }, avatar(user.name, true), h('span', { class: 'me-name', text: user.name })),
        h('button', { class: 'navlink', onclick: logout, text: 'Salir' }));
    } else {
      account.append(link('#/entrar', 'Entrar', 'entrar'), h('a', { href: '#/registro', class: 'btn sm', text: 'Crear cuenta' }));
    }
    nav.replaceChildren(links, account);
  }

  // Aviso del admin: cortos por aprobar + cortos con reportes. Se actualiza al navegar y cada minuto.
  const adminDot = h('span', { class: 'nav-dot', hidden: true });
  async function refreshAdminDot() {
    if (!isRole('admin')) return;
    try {
      const { pendingVideos, reportedVideos } = await Api.get('/api/admin/summary');
      const total = pendingVideos + reportedVideos;
      adminDot.textContent = total > 99 ? '99+' : String(total);
      adminDot.hidden = total === 0;
      adminDot.setAttribute('aria-label', `${plural(pendingVideos, 'corto por aprobar', 'cortos por aprobar')} y ${plural(reportedVideos, 'corto con reportes', 'cortos con reportes')}`);
    } catch { adminDot.hidden = true; }
  }
  setInterval(() => { if (document.visibilityState === 'visible') refreshAdminDot(); }, 60000);

  async function logout() {
    try { await Api.post('/api/auth/logout'); } catch {}
    Api.session.clear();
    toast('Cerraste sesión');
    if (location.hash === '#/' || !location.hash) router(); else go('#/');
  }

  const topbar = document.getElementById('topbar');
  window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', window.scrollY > 4), { passive: true });

  // ---------- Componentes ----------
  function videoCard(v) {
    return h('a', { href: `#/video/${v.id}`, class: 'card' },
      h('div', { class: 'card-thumb' },
        h('img', { src: v.thumbnailUrl, alt: '', loading: 'lazy' }),
        v.hidden ? h('span', { class: 'card-flag', text: 'Oculto' }) : null,
        STATUS_LABEL[v.status] ? h('span', { class: `card-flag status ${v.status}`, text: STATUS_LABEL[v.status] }) : null),
      h('h3', { class: 'card-title', text: v.title }),
      v.status === 'rejected' && v.rejectionReason ? h('p', { class: 'card-note', text: `Motivo: ${v.rejectionReason}` }) : null,
      h('div', { class: 'card-foot' },
        groupBadges(v),
        h('div', { class: 'card-stats' },
          h('span', { 'aria-label': views(v.views) }, icon('eye'), String(v.views)),
          h('span', { 'aria-label': plural(v.likes, 'me gusta', 'me gusta') }, icon('heart'), String(v.likes)),
          h('span', { 'aria-label': plural(v.commentsCount, 'comentario', 'comentarios') }, icon('comment'), String(v.commentsCount)))),
    );
  }

  const grid = (videos) => h('div', { class: 'grid' }, videos.map(videoCard));

  function loading() {
    render(wrap(h('div', { class: 'skeleton', 'aria-label': 'Cargando' }, Array.from({ length: 6 }, () => h('div')))));
  }

  function emptyState(title, text, action) {
    return h('div', { class: 'empty' }, icon('film'), h('h2', { class: 'title-md', text: title }), h('p', { text }), action ?? null);
  }

  function errorView(err) {
    render(wrap(emptyState('No pudimos abrir esta página', err.message || 'Intenta de nuevo en un momento.',
      h('a', { href: '#/', class: 'btn', text: 'Ir al inicio' }))));
  }

  // ---------- Inicio ----------
  async function homeView() {
    loading();
    const [videos, groups] = await Promise.all([Api.get('/api/videos'), Api.get('/api/videos/groups')]);
    const latest = videos[0];
    const uploadHref = me() ? '#/subir' : '#/registro';
    const count = (sem, esp) => groups.counts.find((c) => c.semester === sem && c.specialty === esp)?.count ?? 0;
    const groupsWithShorts = groups.counts.filter((c) => c.count > 0).length;

    const feature = latest
      ? h('a', { href: `#/video/${latest.id}`, class: 'feature enter d2' },
          h('div', { class: 'feature-frame' },
            h('img', { src: latest.thumbnailUrl, alt: `Miniatura de ${latest.title}` }),
            h('span', { class: 'feature-play' }, h('i', {}, icon('play')), 'Ver el estreno más reciente')),
          h('div', { class: 'feature-info' },
            h('h2', { class: 'title-sm', text: latest.title }),
            groupBadges(latest)))
      : h('div', { class: 'feature-empty enter d2' }, h('div', {}, icon('film'), h('p', { text: 'Aquí aparecerá el primer corto que se publique.' })));

    const hero = h('section', { class: 'hero' }, wrap(h('div', { class: 'hero-grid' },
      h('div', { class: 'enter' },
        h('h1', { class: 'title-xl', text: 'Los cortometrajes de la prepa, en un solo lugar.' }),
        h('p', { class: 'lead', text: 'Cada equipo sube su corto con los nombres de quienes lo hicieron. Tú lo encuentras por semestre y especialidad, lo ves y le dejas un comentario.' }),
        h('div', { class: 'hero-actions' },
          h('a', { href: '#/cortos', class: 'btn' }, icon('play'), 'Ver los cortos'),
          h('a', { href: uploadHref, class: 'btn secondary', text: 'Subir el corto de mi equipo' })),
        h('div', { class: 'hero-stats' },
          h('div', {}, h('strong', { text: String(groups.total) }), h('span', { text: groups.total === 1 ? 'corto publicado' : 'cortos publicados' })),
          h('div', {}, h('strong', { text: `${groupsWithShorts}/${SEMESTERS.length * SPECIALTIES.length}` }), h('span', { text: 'grupos con corto' })))),
      feature)));

    const tracks = h('section', { class: 'block tint' }, wrap(
      h('div', { class: 'block-head' },
        h('div', {}, h('h2', { class: 'title-lg', text: 'Encuentra el corto de tu grupo' }),
          h('p', { class: 'muted', text: 'Tres semestres, dos especialidades. Elige el tuyo.' }))),
      h('div', { class: 'tracks' }, SPECIALTIES.map((s) => h('div', { class: `track ${s.cls}` },
        h('div', { class: 'track-head' },
          h('h3', { class: 'title-md', text: s.label }),
          h('a', { href: groupHref(null, s.key), text: 'Ver todos' })),
        h('div', { class: 'sem-grid' }, SEMESTERS.map((sem) => {
          const n = count(sem, s.key);
          return h('a', { href: groupHref(sem, s.key), class: 'sem', 'aria-label': `${sem}° semestre de ${s.label}, ${plural(n, 'corto', 'cortos')}` },
            h('strong', { text: `${sem}°` }), h('span', { text: n ? plural(n, 'corto', 'cortos') : 'Sin cortos' }));
        }))))),
    ));

    const recent = h('section', { class: 'block' }, wrap(
      h('div', { class: 'block-head' },
        h('h2', { class: 'title-lg', text: 'Recién publicados' }),
        videos.length > 4 ? h('a', { href: '#/cortos', class: 'btn ghost sm', text: 'Ver todos los cortos' }) : null),
      videos.length ? grid(videos.slice(0, 4))
        : emptyState('Todavía no hay cortos', 'Cuando un equipo publique el suyo, aparecerá aquí.', h('a', { href: uploadHref, class: 'btn', text: 'Subir el primero' })),
    ));

    const top = [...videos].filter((v) => v.views > 0).sort((a, b) => b.views - a.views).slice(0, 4);
    const popular = top.length ? h('section', { class: 'block' }, wrap(
      h('div', { class: 'block-head' },
        h('h2', { class: 'title-lg', text: 'Más vistos' }),
        h('a', { href: groupHref(null, null, 'vistas'), class: 'btn ghost sm', text: 'Ver el ranking completo' })),
      grid(top))) : null;

    const about = h('section', { class: 'block tint' }, wrap(h('div', { class: 'about' },
      h('h2', { class: 'title-lg', text: 'Para qué existe Toma Uno' }),
      h('div', {},
        h('p', { text: 'Un cortometraje lleva semanas de guion, rodaje y edición. Casi siempre se proyecta una vez en clase y termina olvidado en una memoria USB.' }),
        h('p', { text: 'Toma Uno es la sala permanente de esos cortos: cualquiera los puede ver, cada equipo recibe el crédito con su nombre y cada generación deja su trabajo para las que vienen.' })),
    )));

    const how = h('section', { class: 'block' }, wrap(
      h('div', { class: 'block-head' }, h('h2', { class: 'title-lg', text: 'Cómo publicar el corto de tu equipo' })),
      h('div', { class: 'steps' },
        h('div', { class: 'step-card' }, h('h3', { class: 'title-sm', text: 'Crea la cuenta del equipo' }),
          h('p', { text: 'Solo necesitas un correo y una contraseña. Con cualquier cuenta ya puedes comentar y dar me gusta.' })),
        h('div', { class: 'step-card' }, h('h3', { class: 'title-sm', text: 'Pide que la activen' }),
          h('p', { text: 'Un administrador activa la cuenta como Creador. Así solo publican los equipos de la prepa.' })),
        h('div', { class: 'step-card' }, h('h3', { class: 'title-sm', text: 'Sube el corto' }),
          h('p', { text: 'Elige semestre y especialidad, escribe cuántos son y sus nombres, y agrega el video con su miniatura.' }))),
    ));

    render(hero, tracks, recent, popular, about, how);
  }

  // ---------- Catálogo ----------
  async function catalogView(query) {
    loading();
    const sem = SEMESTERS.includes(Number(query.get('sem'))) ? Number(query.get('sem')) : null;
    const esp = spec(query.get('esp'))?.key ?? null;
    const orden = query.get('orden') === 'vistas' ? 'vistas' : null;
    const params = new URLSearchParams();
    if (sem) params.set('semester', sem);
    if (esp) params.set('specialty', esp);
    const videos = await Api.get(`/api/videos?${params}`);

    const segLink = (label, href, on, dot) => h('a', { href, class: on ? 'on' : null },
      dot ? h('span', { class: 'dot', style: `background:${dot}` }) : null, label);
    const semSeg = h('nav', { class: 'segment', 'aria-label': 'Semestre' },
      segLink('Todos', groupHref(null, esp, orden), !sem), SEMESTERS.map((s) => segLink(`${s}°`, groupHref(s, esp, orden), sem === s)));
    const espSeg = h('nav', { class: 'segment', 'aria-label': 'Especialidad' },
      segLink('Todas', groupHref(sem, null, orden), !esp), SPECIALTIES.map((s) => segLink(s.label, groupHref(sem, s.key, orden), esp === s.key, s.color)));
    const sortSel = h('select', { class: 'input sort-select', 'aria-label': 'Ordenar' },
      h('option', { value: '', text: 'Más recientes', selected: !orden }),
      h('option', { value: 'vistas', text: 'Más vistos', selected: !!orden }));
    sortSel.addEventListener('change', () => go(groupHref(sem, esp, sortSel.value)));
    const search = h('input', { type: 'search', placeholder: 'Buscar por título o integrante', 'aria-label': 'Buscar cortos' });
    const results = h('div');

    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const list = videos.filter((v) => !q || [v.title, v.description, ...v.teamMembers].some((s) => s.toLowerCase().includes(q)));
      // Ordenado por vistas: un solo ranking, sin separar por grupo.
      if (orden && list.length) { results.replaceChildren(grid([...list].sort((a, b) => b.views - a.views))); return; }
      if (!list.length) {
        results.replaceChildren(q
          ? emptyState('Sin resultados', 'Prueba con otro título o con el nombre de alguien del equipo.')
          : emptyState('Este grupo aún no tiene cortos', 'Cuando un equipo de este grupo publique el suyo, aparecerá aquí.'));
        return;
      }
      if (sem && esp) { results.replaceChildren(grid(list)); return; }
      // Sin un grupo exacto: una sección por grupo que tenga cortos.
      const blocks = [];
      for (const s of SEMESTERS) {
        for (const sp of SPECIALTIES) {
          const items = list.filter((v) => v.semester === s && v.specialty === sp.key);
          if (!items.length) continue;
          blocks.push(h('section', { class: 'group-section' },
            h('h2', { class: 'title-md' },
              h('span', { class: `badge ${sp.cls}` }, h('span', { class: 'dot' }), sp.label),
              h('a', { href: groupHref(s, sp.key), text: `${s}° semestre` }),
              h('span', { class: 'count', text: plural(items.length, 'corto', 'cortos') })),
            grid(items)));
        }
      }
      const orphan = list.filter((v) => !v.semester);
      if (orphan.length) {
        blocks.push(h('section', { class: 'group-section' },
          h('h2', { class: 'title-md' }, 'Sin grupo asignado', h('span', { class: 'count', text: 'Edítalos para elegir su grupo' })),
          grid(orphan)));
      }
      results.replaceChildren(...blocks);
    };
    search.addEventListener('input', paint);
    paint();

    const s = spec(esp);
    const title = sem && s ? `${sem}° semestre de ${s.label}` : sem ? `${sem}° semestre` : s ? s.label : 'Todos los cortos';

    render(wrap(
      h('div', { class: 'page-head' },
        h('h1', { class: 'title-lg', text: title }),
        h('p', { class: 'muted', text: plural(videos.length, 'corto', 'cortos') })),
      h('div', { class: 'toolbar' }, semSeg, h('div', { class: 'search-box' }, icon('search'), search)),
      h('div', { class: 'toolbar' }, espSeg, sortSel),
      results,
      h('div', { style: 'height:3rem' }),
    ));
  }

  // ---------- Página del corto ----------
  async function videoView(id) {
    loading();
    const [video, comments] = await Promise.all([Api.get(`/api/videos/${id}`), Api.get(`/api/videos/${id}/comments`)]);
    const user = me();
    const canManage = user && (user.role === 'admin' || user.id === video.userId);

    const likeBtn = h('button', { class: 'pill-btn', 'aria-pressed': String(video.liked) });
    const paintLike = (s) => {
      likeBtn.replaceChildren(icon('heart'), s.likes === 1 ? '1 me gusta' : `${s.likes} me gusta`);
      likeBtn.classList.toggle('on', s.liked);
      likeBtn.setAttribute('aria-pressed', String(s.liked));
    };
    paintLike(video);
    likeBtn.addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { paintLike(await Api.post(`/api/videos/${id}/like`)); } catch (e) { toast(e.message, true); }
    });

    const isPublished = video.status === 'approved' && !video.hidden;
    const reportSlot = h('div');
    const actions = h('div', { class: 'watch-actions' }, likeBtn);
    if (isPublished) actions.append(shareButton(video));
    if (isPublished && (!user || user.id !== video.userId)) {
      actions.append(h('button', {
        class: 'pill-btn', onclick: () => {
          if (!requireLogin()) return;
          const reason = h('input', { class: 'input', placeholder: 'Cuéntanos qué tiene de inapropiado', maxlength: 300, 'aria-label': 'Motivo del reporte' });
          const form = h('form', { class: 'composer' }, reason,
            h('div', { class: 'row' },
              h('button', { class: 'btn ghost sm', type: 'button', text: 'Cancelar', onclick: () => reportSlot.replaceChildren() }),
              h('button', { class: 'btn sm', type: 'submit', text: 'Enviar reporte' })));
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const r = await Api.post(`/api/videos/${id}/report`, { reason: reason.value });
              reportSlot.replaceChildren();
              toast(r.hidden ? 'Reporte enviado. El corto queda oculto hasta que un admin lo revise.' : 'Reporte enviado');
            } catch (err) { toast(err.message, true); }
          });
          reportSlot.replaceChildren(form);
          reason.focus();
        },
      }, icon('flag'), 'Reportar'));
    }
    if (canManage) {
      actions.append(
        h('a', { href: `#/editar/${id}`, class: 'pill-btn' }, icon('edit'), 'Editar'),
        h('button', {
          class: 'pill-btn', onclick: async () => {
            if (!confirm('¿Eliminar este corto? No se puede deshacer.')) return;
            try { await Api.del(`/api/videos/${id}`); toast('Corto eliminado'); go('#/cortos'); } catch (e) { toast(e.message, true); }
          },
        }, icon('trash'), 'Eliminar'));
    }

    const commentsBox = h('div');
    const commentsTitle = h('h2', { class: 'title-md', style: 'margin-bottom:.75rem' });
    const reload = async () => paintComments(await Api.get(`/api/videos/${id}/comments`));
    const paintComments = (list) => {
      const total = list.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0);
      commentsTitle.textContent = total ? `${plural(total, 'comentario', 'comentarios')}` : 'Comentarios';
      commentsBox.replaceChildren(...(list.length
        ? list.map((c) => commentNode(c, video, reload))
        : [h('p', { class: 'muted', text: 'Nadie ha comentado todavía.' })]));
    };
    paintComments(comments);

    const commentForm = user
      ? composer('Escribe un comentario', 'Comentar', async (text) => {
          await Api.post(`/api/videos/${id}/comments`, { text });
          await reload();
        })
      : h('p', { class: 'muted' }, h('a', { href: '#/entrar', text: 'Entra' }), ' o ', h('a', { href: '#/registro', text: 'crea una cuenta' }), ' para comentar.');

    // Una vista cuenta cuando el video empieza a reproducirse, una vez por carga de página.
    const player = h('video', { class: 'player', src: video.videoUrl, poster: video.thumbnailUrl, controls: true, preload: 'metadata', playsinline: true });
    const viewsText = h('span', { text: views(video.views) });
    player.addEventListener('play', async () => {
      try { viewsText.textContent = views((await Api.post(`/api/videos/${id}/view`)).views); } catch {}
    }, { once: true });

    const s = spec(video.specialty);
    render(wrap(
      h('a', { href: video.semester ? groupHref(video.semester, video.specialty) : '#/cortos', class: 'back' }, icon('back'),
        video.semester ? `${video.semester}° semestre de ${s?.label ?? ''}` : 'Todos los cortos'),
      player,
      statusNotice(video, () => videoView(id).catch(errorView)),
      video.hidden ? h('div', { class: 'notice', text: 'Este corto está oculto por reportes. Solo lo ven su equipo y los administradores.' }) : null,
      h('div', { class: 'watch' },
        h('div', {},
          groupBadges(video),
          h('h1', { class: 'title-lg', text: video.title }),
          h('p', { class: 'muted small' }, `Publicado el ${fmtDate(video.createdAt)} por ${video.author?.name ?? 'un equipo'} · `, viewsText),
          actions,
          reportSlot,
          video.description ? h('p', { class: 'description', text: video.description }) : null,
          commentsTitle,
          commentForm,
          commentsBox),
        h('aside', {},
          h('div', { class: 'team' },
            h('div', { class: 'team-head' },
              h('span', { class: 'title-sm', text: 'Equipo' }),
              h('span', {}, h('strong', { text: String(video.teamSize) }), h('span', { class: 'muted', text: video.teamSize === 1 ? ' integrante' : ' integrantes' }))),
            h('ul', {}, video.teamMembers.map((m) => h('li', {}, avatar(m, true), h('span', { text: m })))),
            video.semester ? h('div', { class: 'team-foot' },
              h('a', { href: groupHref(video.semester, video.specialty), class: 'btn secondary sm', text: 'Ver más cortos de este grupo' })) : null))),
    ));
  }

  /** Aviso para el dueño o el admin cuando el corto no está publicado. El admin puede aprobarlo o rechazarlo ahí mismo. */
  function statusNotice(video, onChange) {
    if (video.status === 'approved') return null;
    const isAdmin = isRole('admin');
    const text = video.status === 'pending'
      ? (isAdmin ? 'Este corto espera tu aprobación. Nadie más lo ve todavía.' : 'Tu corto está en revisión. Aparecerá en el catálogo cuando un admin lo apruebe.')
      : `Este corto fue rechazado${video.rejectionReason ? `: ${video.rejectionReason.replace(/[.\s]+$/, '')}.` : '.'}${isAdmin ? '' : ' Corrígelo con Editar y volverá a revisión.'}`;
    const box = h('div', { class: `notice status-notice ${video.status}` }, h('p', { text }));
    if (isAdmin) box.append(moderationActions(video, onChange));
    return box;
  }

  /** Botones Aprobar / Rechazar (rechazar pide el motivo en línea). */
  function moderationActions(video, onDone) {
    const slot = h('div', { class: 'moderate' });
    const paint = () => slot.replaceChildren(
      h('button', { class: 'btn sm', type: 'button', text: 'Aprobar', onclick: async () => {
        try { await Api.post(`/api/videos/${video.id}/moderate`, { action: 'approve' }); toast('Corto aprobado y publicado'); refreshAdminDot(); onDone(); }
        catch (e) { toast(e.message, true); }
      } }),
      video.status === 'rejected' ? null : h('button', { class: 'btn secondary sm', type: 'button', text: 'Rechazar', onclick: () => {
        const reason = h('input', { class: 'input', placeholder: 'Motivo para el equipo', maxlength: 300, 'aria-label': 'Motivo del rechazo' });
        const form = h('form', { class: 'composer' }, reason, h('div', { class: 'row' },
          h('button', { class: 'btn ghost sm', type: 'button', text: 'Cancelar', onclick: paint }),
          h('button', { class: 'btn danger sm', type: 'submit', text: 'Rechazar corto' })));
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          try { await Api.post(`/api/videos/${video.id}/moderate`, { action: 'reject', reason: reason.value }); toast('Corto rechazado'); refreshAdminDot(); onDone(); }
          catch (err) { toast(err.message, true); }
        });
        slot.replaceChildren(form);
        reason.focus();
      } }));
    paint();
    return slot;
  }

  /** Compartir: enlace /v/:id (con vista previa de la miniatura) por WhatsApp, copiado o el menú del sistema. */
  function shareButton(video) {
    const url = shareUrl(video.id);
    const text = `Mira "${video.title}" en Toma Uno`;
    const menu = h('div', { class: 'share-menu', role: 'menu', hidden: true },
      h('button', { type: 'button', role: 'menuitem', onclick: async () => {
        try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); }
        catch { prompt('Copia el enlace:', url); }
        menu.hidden = true;
      } }, icon('link'), 'Copiar enlace'),
      h('a', { role: 'menuitem', href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, target: '_blank', rel: 'noopener', onclick: () => { menu.hidden = true; } }, icon('whatsapp'), 'WhatsApp'),
      navigator.share ? h('button', { type: 'button', role: 'menuitem', onclick: async () => {
        menu.hidden = true;
        try { await navigator.share({ title: video.title, text, url }); } catch {}
      } }, icon('share'), 'Más opciones') : null);
    const btn = h('button', { class: 'pill-btn', type: 'button', 'aria-haspopup': 'menu', onclick: (e) => {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
    } }, icon('share'), 'Compartir');
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.hidden = true; });
    return h('div', { class: 'share' }, btn, menu);
  }

  function composer(placeholder, label, onSubmit, initial = '', onCancel) {
    const textarea = h('textarea', { class: 'input', placeholder, maxlength: 1000, required: true, rows: 2, 'aria-label': placeholder });
    textarea.value = initial;
    const btn = h('button', { class: 'btn sm', type: 'submit', text: label });
    const form = h('form', { class: 'composer' }, textarea,
      h('div', { class: 'row' }, onCancel ? h('button', { class: 'btn ghost sm', type: 'button', text: 'Cancelar', onclick: onCancel }) : null, btn));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = textarea.value.trim();
      if (!text) return;
      btn.disabled = true;
      try { await onSubmit(text); textarea.value = ''; } catch (err) { toast(err.message, true); }
      btn.disabled = false;
    });
    return form;
  }

  const BADGES = {
    creator: { label: 'Creador', cls: 'is-creator' },
    admin: { label: 'Admin', cls: 'is-admin' },
  };

  function commentNode(c, video, reload, isReply = false) {
    const user = me();
    const like = h('button', { class: 'link-btn likes' });
    const paintLike = (s) => { like.replaceChildren(icon('heart'), String(s.likes)); like.classList.toggle('on', s.liked); };
    paintLike(c);
    like.addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { paintLike(await Api.post(`/api/comments/${c.id}/like`)); } catch (e) { toast(e.message, true); }
    });

    const slot = h('div');
    const close = () => slot.replaceChildren();
    const tools = h('div', { class: 'comment-tools' }, like);
    if (user) {
      tools.append(h('button', {
        class: 'link-btn', text: 'Responder', onclick: () => slot.replaceChildren(
          composer(`Responder a ${c.author?.name ?? 'este comentario'}`, 'Responder', async (t) => {
            await Api.post(`/api/comments/${c.id}/replies`, { text: t });
            await reload();
          }, '', close)),
      }));
    }
    if (user && user.id === c.userId) {
      tools.append(h('button', {
        class: 'link-btn', text: 'Editar', onclick: () => slot.replaceChildren(
          composer('Edita tu comentario', 'Guardar', async (t) => {
            await Api.patch(`/api/comments/${c.id}`, { text: t });
            await reload();
          }, c.text, close)),
      }));
    }
    if (!isReply && user && (user.role === 'admin' || user.id === video.userId)) {
      tools.append(h('button', {
        class: 'link-btn', text: c.pinned ? 'Desfijar' : 'Fijar', onclick: async () => {
          try {
            const r = await Api.post(`/api/comments/${c.id}/pin`);
            toast(r.pinned ? 'Comentario fijado' : 'Comentario desfijado');
            await reload();
          } catch (e) { toast(e.message, true); }
        },
      }));
    }
    if (user && (user.id === c.userId || user.role === 'admin' || user.id === video.userId)) {
      tools.append(h('button', {
        class: 'link-btn', text: 'Eliminar', onclick: async () => {
          if (!confirm('¿Eliminar este comentario?')) return;
          try { await Api.del(`/api/comments/${c.id}`); await reload(); } catch (e) { toast(e.message, true); }
        },
      }));
    }

    const name = c.author?.name ?? 'Usuario eliminado';
    const badge = BADGES[c.author?.badge];
    return h('div', { class: 'comment' + (c.pinned ? ' pinned' : '') },
      avatar(name),
      h('div', {},
        c.pinned ? h('div', { class: 'pinned-label' }, icon('pin'), `Fijado por ${video.author?.name ?? 'el equipo'}`) : null,
        h('div', { class: 'comment-head' },
          h('strong', { class: 'comment-author' + (badge ? ' ' + badge.cls : '') }, name,
            badge ? h('span', { class: 'verified', title: badge.label, 'aria-label': badge.label, role: 'img' }, icon('verified')) : null),
          badge ? h('span', { class: 'role-tag', text: badge.label }) : null,
          h('span', { text: fmtDate(c.createdAt) + (c.updatedAt !== c.createdAt ? ' (editado)' : '') })),
        h('p', { class: 'comment-text', text: c.text }),
        tools, slot,
        !isReply && c.replies?.length ? h('div', { class: 'replies' }, c.replies.map((r) => commentNode(r, video, reload, true))) : null));
  }

  // ---------- Subir / editar ----------
  function choices(name, options, selected, label) {
    return h('div', { class: 'choices', role: 'radiogroup', 'aria-label': label }, options.map((o) =>
      h('label', { class: 'choice' },
        h('input', { type: 'radio', name, value: String(o.value), checked: String(selected) === String(o.value), required: true }),
        h('span', {}, o.dot ? h('span', { class: 'dot', style: `background:${o.dot}` }) : null, o.label))));
  }

  function dropZone({ name, accept, required, title, hint, iconName, thumb, preview }) {
    // Sin "required" nativo: el input está oculto dentro de la zona, así que validamos a mano con mensajes claros.
    const input = h('input', { type: 'file', name, accept, 'aria-label': title, 'aria-required': String(!!required) });
    const zone = h('label', { class: 'drop' + (thumb ? ' thumb' : '') });
    const paintEmpty = () => zone.replaceChildren(input,
      h('div', { class: 'drop-empty' }, icon(iconName), h('strong', { text: title }), h('span', { class: 'hint', text: hint })));
    const paintFile = (file) => {
      zone.classList.add('filled');
      if (thumb) {
        zone.replaceChildren(input, h('img', { src: URL.createObjectURL(file), alt: 'Vista previa de la miniatura' }), h('span', { class: 'change', text: 'Cambiar' }));
      } else {
        zone.replaceChildren(input, h('div', { class: 'drop-empty' }, icon('film'),
          h('span', { class: 'file-name', text: file.name }),
          h('span', { class: 'hint', text: `${(file.size / 1024 / 1024).toFixed(1)} MB · toca para cambiarlo` })));
      }
    };
    if (preview) {
      zone.classList.add('filled');
      zone.replaceChildren(input, h('img', { src: preview, alt: 'Miniatura actual' }), h('span', { class: 'change', text: 'Cambiar' }));
    } else paintEmpty();
    input.addEventListener('change', () => (input.files[0] ? paintFile(input.files[0]) : paintEmpty()));
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.add('over')));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('over')));
    return { zone, input };
  }

  async function uploadView(editId) {
    if (!requireLogin()) return;
    if (!isRole('creator', 'admin')) {
      render(wrap(emptyState('Tu cuenta todavía no puede publicar',
        'Pide a un administrador que active la cuenta de tu equipo como Creador. Mientras tanto puedes ver y comentar los cortos.',
        h('a', { href: '#/cortos', class: 'btn', text: 'Ver los cortos' }))));
      return;
    }

    let video = null;
    if (editId) { loading(); video = await Api.get(`/api/videos/${editId}`); }

    const title = h('input', { class: 'input', name: 'title', required: true, minlength: 3, maxlength: 100, placeholder: 'Ej. El último examen' });
    const description = h('textarea', { class: 'input', name: 'description', maxlength: 2000, placeholder: 'De qué trata, en dos o tres líneas' });
    const teamSize = h('input', { type: 'number', name: 'teamSize', min: 1, max: MAX_TEAM, step: 1, required: true, inputmode: 'numeric', 'aria-label': 'Número de integrantes' });
    const members = h('div', { class: 'members' });
    const videoDrop = video ? null : dropZone({ name: 'video', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov', required: true, title: 'Elige el video', hint: 'MP4, WEBM o MOV de hasta 500 MB', iconName: 'upload' });
    const thumbDrop = dropZone({ name: 'thumbnail', accept: 'image/jpeg,image/png,image/webp', required: !video, title: 'Elige la miniatura', hint: 'Imagen horizontal JPG, PNG o WEBP de hasta 5 MB', iconName: 'image', thumb: true, preview: video?.thumbnailUrl });
    const bar = h('div');
    const progress = h('div', { class: 'progress', hidden: true }, bar);
    const error = h('p', { class: 'form-error', role: 'alert' });
    const submit = h('button', { class: 'btn', type: 'submit', text: video ? 'Guardar cambios' : 'Publicar corto' });

    teamSize.value = video ? video.teamSize : 1;
    if (video) { title.value = video.title; description.value = video.description; }

    // Un campo por integrante; conserva lo ya escrito al cambiar el número.
    const syncMembers = (initial) => {
      const n = Math.min(Math.max(parseInt(teamSize.value, 10) || 0, 0), MAX_TEAM);
      const current = initial || [...members.querySelectorAll('input')].map((i) => i.value);
      members.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const input = h('input', { class: 'input', required: true, minlength: 2, maxlength: 60, placeholder: `Integrante ${i + 1}`, 'aria-label': `Nombre del integrante ${i + 1}` });
        input.value = current[i] ?? '';
        const badge = h('span', { class: 'avatar sm', style: 'background:var(--surface-2);color:var(--muted)', text: String(i + 1) });
        return h('div', { class: 'member' }, badge, input);
      }));
    };
    const bump = (d) => {
      teamSize.value = Math.min(Math.max((parseInt(teamSize.value, 10) || 0) + d, 1), MAX_TEAM);
      syncMembers();
    };
    teamSize.addEventListener('input', () => syncMembers());
    syncMembers(video?.teamMembers);

    const section = (heading, sub, ...content) => h('section', { class: 'form-section' },
      h('h2', {}, heading, sub ? h('small', { text: sub }) : null), ...content);

    const form = h('form', { novalidate: false },
      section('Sobre el corto', null,
        h('label', { class: 'field' }, h('span', { class: 'label', text: 'Título' }), title),
        h('label', { class: 'field' }, h('span', { class: 'label', text: 'Descripción (opcional)' }), description)),
      section('Grupo', 'Así lo encontrarán en el catálogo.',
        h('div', { class: 'field' }, h('span', { class: 'label', text: 'Semestre' }),
          choices('semester', SEMESTERS.map((s) => ({ value: s, label: `${s}°` })), video?.semester, 'Semestre')),
        h('div', { class: 'field' }, h('span', { class: 'label', text: 'Especialidad' }),
          choices('specialty', SPECIALTIES.map((s) => ({ value: s.key, label: s.label, dot: s.color })), video?.specialty, 'Especialidad'))),
      section('Equipo', 'Cada integrante aparece con su nombre en la página del corto.',
        h('div', { class: 'field' }, h('span', { class: 'label', text: 'Número de integrantes' }),
          h('div', { class: 'counter' },
            h('button', { type: 'button', text: '−', 'aria-label': 'Quitar un integrante', onclick: () => bump(-1) }),
            teamSize,
            h('button', { type: 'button', text: '+', 'aria-label': 'Agregar un integrante', onclick: () => bump(1) }))),
        h('div', { class: 'field' }, h('span', { class: 'label', text: 'Nombres' }), members)),
      section('Archivos', video ? 'El video no se puede reemplazar; sí puedes cambiar la miniatura.' : 'La miniatura es la imagen que se ve antes de reproducir.',
        h('div', { class: 'files' }, videoDrop?.zone ?? null, thumbDrop.zone)),
      progress,
      error,
      h('div', { class: 'form-actions' },
        submit,
        h('a', { href: video ? `#/video/${video.id}` : '#/cortos', class: 'btn ghost', text: 'Cancelar' })),
    );

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      const sem = form.querySelector('input[name=semester]:checked')?.value;
      const esp = form.querySelector('input[name=specialty]:checked')?.value;
      const names = [...members.querySelectorAll('input')].map((i) => i.value.trim());
      const size = parseInt(teamSize.value, 10);
      const thumbFile = thumbDrop.input.files[0];
      const videoFile = videoDrop?.input.files[0];
      if (!sem || !esp) { error.textContent = 'Elige el semestre y la especialidad del grupo.'; return; }
      if (!size || names.length !== size || names.some((n) => n.length < 2)) { error.textContent = 'Escribe el nombre de cada integrante.'; return; }
      if (!video && !videoFile) { error.textContent = 'Elige el archivo de video.'; return; }
      if (!video && !thumbFile) { error.textContent = 'Elige una miniatura para el corto.'; return; }
      if (thumbFile && thumbFile.size > 5 * 1024 * 1024) { error.textContent = 'La miniatura pesa más de 5 MB.'; return; }
      if (videoFile && videoFile.size > 500 * 1024 * 1024) { error.textContent = 'El video pesa más de 500 MB.'; return; }

      const fd = new FormData();
      fd.append('title', title.value.trim());
      fd.append('description', description.value.trim());
      fd.append('semester', sem);
      fd.append('specialty', esp);
      fd.append('teamSize', String(size));
      fd.append('teamMembers', JSON.stringify(names));
      if (videoFile) fd.append('video', videoFile);
      if (thumbFile) fd.append('thumbnail', thumbFile);

      submit.disabled = true;
      progress.hidden = false;
      try {
        const saved = await Api.upload(video ? 'PATCH' : 'POST', video ? `/api/videos/${video.id}` : '/api/videos', fd,
          (p) => { bar.style.width = `${Math.round(p * 100)}%`; });
        if (saved.status === 'pending' && (!video || video.status !== 'pending')) {
          toast(video ? 'Cambios guardados. Tu corto volvió a revisión.' : 'Tu corto quedó en revisión. Aparecerá cuando un admin lo apruebe.');
          go('#/mis-cortos');
        } else {
          toast(video ? 'Cambios guardados' : 'Corto publicado');
          go(`#/video/${saved.id}`);
        }
      } catch (err) {
        error.textContent = err.message;
        submit.disabled = false;
        progress.hidden = true;
        bar.style.width = '0';
      }
    });

    render(wrap(h('div', { class: 'form-page' },
      h('div', { class: 'page-head' },
        h('h1', { class: 'title-lg', text: video ? 'Editar corto' : 'Publicar un corto' }),
        h('p', { class: 'muted', text: video ? video.title : 'Llena los cuatro apartados y listo.' })),
      form)));
  }

  function mineSummary(videos) {
    const by = (st) => videos.filter((v) => v.status === st).length;
    const parts = [plural(by('approved'), 'publicado', 'publicados')];
    if (by('pending')) parts.push(`${by('pending')} en revisión`);
    if (by('rejected')) parts.push(plural(by('rejected'), 'rechazado', 'rechazados'));
    return parts.join(', ');
  }

  async function mineView() {
    if (!requireLogin()) return;
    loading();
    const videos = await Api.get('/api/videos?mine=1');
    render(wrap(
      h('div', { class: 'page-head block-head', style: 'margin-bottom:0' },
        h('div', {}, h('h1', { class: 'title-lg', text: 'Mis cortos' }), h('p', { class: 'muted', text: mineSummary(videos) })),
        h('a', { href: '#/subir', class: 'btn' }, icon('upload'), 'Subir corto')),
      videos.length ? grid(videos) : emptyState('Aún no publicas ningún corto', 'Cuando subas el de tu equipo lo verás aquí.'),
      h('div', { style: 'height:3rem' }),
    ));
  }

  // ---------- Cuenta ----------
  function authView(mode) {
    const isRegister = mode === 'registro';
    const name = h('input', { class: 'input', name: 'name', required: true, minlength: 2, maxlength: 60, autocomplete: 'name' });
    const email = h('input', { class: 'input', type: 'email', name: 'email', required: true, autocomplete: 'email' });
    const password = h('input', { class: 'input', type: 'password', name: 'password', required: true, minlength: isRegister ? 8 : 1, autocomplete: isRegister ? 'new-password' : 'current-password' });
    const error = h('p', { class: 'form-error', role: 'alert' });
    const submit = h('button', { class: 'btn', type: 'submit', text: isRegister ? 'Crear cuenta' : 'Entrar' });

    const form = h('form', {},
      isRegister ? h('label', { class: 'field' }, h('span', { class: 'label', text: 'Nombre del equipo' }), name) : null,
      h('label', { class: 'field' }, h('span', { class: 'label', text: 'Correo' }), email),
      h('label', { class: 'field' }, h('span', { class: 'label', text: 'Contraseña' }), password,
        isRegister ? h('span', { class: 'hint', text: 'Mínimo 8 caracteres.' }) : null),
      error,
      submit,
      h('p', { class: 'switch' }, isRegister
        ? ['¿Ya tienes cuenta? ', h('a', { href: '#/entrar', text: 'Entra' })]
        : ['¿Primera vez aquí? ', h('a', { href: '#/registro', text: 'Crea una cuenta' })]),
    );
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      submit.disabled = true;
      try {
        const body = { email: email.value, password: password.value };
        if (isRegister) body.name = name.value;
        const { token, user } = await Api.post(`/api/auth/${isRegister ? 'register' : 'login'}`, body);
        Api.session.set(token, user);
        toast(`Hola, ${user.name}`);
        go(isRegister ? '#/cortos' : '#/');
      } catch (err) {
        error.textContent = err.message;
        submit.disabled = false;
      }
    });

    render(wrap(h('div', { class: 'auth' },
      h('h1', { class: 'title-lg', text: isRegister ? 'Crea tu cuenta' : 'Entra a Toma Uno' }),
      h('p', { class: 'muted', text: isRegister
        ? 'Podrás comentar y dar me gusta. Para publicar el corto de tu equipo, un administrador activará la cuenta.'
        : 'Con tu correo y contraseña.' }),
      form)));
  }

  // ---------- Administración ----------
  async function adminView() {
    if (!requireLogin()) return;
    if (!isRole('admin')) { errorView(new Error('Esta sección es solo para administradores.')); return; }
    loading();
    const [users, reports, groups, queue] = await Promise.all([
      Api.get('/api/users'), Api.get('/api/reports'), Api.get('/api/videos/groups'), Api.get('/api/videos/pending')]);
    refreshAdminDot();
    const refresh = () => adminView().catch(errorView);
    const act = (fn, msg) => async () => {
      try { await fn(); toast(msg); refresh(); } catch (e) { toast(e.message, true); }
    };

    const rows = users.map((u) => {
      const isMe = u.id === me().id;
      const role = h('select', { class: 'input', disabled: isMe, 'aria-label': `Rol de ${u.name}` },
        ['user', 'creator', 'admin'].map((r) => h('option', { value: r, selected: u.role === r, text: ROLE_LABEL[r] })));
      role.addEventListener('change', act(() => Api.patch(`/api/users/${u.id}`, { role: role.value }), 'Rol actualizado'));
      return h('tr', {},
        h('td', {}, h('div', { class: 'who' }, avatar(u.name, true),
          h('div', {}, h('strong', { text: u.name }), u.suspended ? h('span', { class: 'state', text: 'Suspendida' }) : null,
            h('div', { class: 'muted small', text: u.email })))),
        h('td', {}, role),
        h('td', { class: 'muted', text: fmtDate(u.createdAt) }),
        h('td', {}, isMe ? h('span', { class: 'muted small', text: 'Tu cuenta' }) : h('div', { class: 'row-actions' },
          h('button', { class: 'btn ghost sm', text: u.suspended ? 'Reactivar' : 'Suspender', onclick: act(() => Api.patch(`/api/users/${u.id}/suspend`), u.suspended ? 'Cuenta reactivada' : 'Cuenta suspendida') }),
          h('button', {
            class: 'btn danger sm', text: 'Eliminar', onclick: () => {
              if (confirm(`¿Eliminar la cuenta de ${u.name}? También se borran sus cortos y comentarios.`)) act(() => Api.del(`/api/users/${u.id}`), 'Cuenta eliminada')();
            },
          }))));
    });

    const reportList = reports.map(({ video, reports: list }) => h('div', { class: 'report' },
      h('img', { src: video.thumbnailUrl, alt: '' }),
      h('div', {},
        h('a', { href: `#/video/${video.id}`, class: 'title-sm', style: 'text-decoration:none', text: video.title }),
        h('div', { class: 'muted small', text: `${plural(list.length, 'reporte', 'reportes')}${video.hidden ? ', oculto' : ''}` }),
        h('ul', {}, list.map((r) => h('li', { text: `${r.user.name}: ${r.reason}` })))),
      h('div', { class: 'row-actions' },
        h('button', { class: 'btn ghost sm', text: 'Restaurar', onclick: act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'restore' }), 'Corto restaurado') }),
        h('button', {
          class: 'btn danger sm', text: 'Eliminar corto', onclick: () => {
            if (confirm('¿Eliminar este corto definitivamente?')) act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'delete' }), 'Corto eliminado')();
          },
        }))));

    const pending = users.filter((u) => u.role === 'user' && !u.suspended).length;

    const queueList = queue.map((video) => {
      const s = spec(video.specialty);
      return h('div', { class: 'report' },
        h('img', { src: video.thumbnailUrl, alt: '' }),
        h('div', {},
          h('a', { href: `#/video/${video.id}`, class: 'title-sm', style: 'text-decoration:none', text: video.title }),
          h('div', { class: 'muted small', text: [
            video.semester ? `${video.semester}° ${s?.label ?? ''}` : 'Sin grupo',
            `${video.author?.name ?? 'Equipo'}, ${plural(video.teamSize, 'integrante', 'integrantes')}`,
            `subido el ${fmtDate(video.updatedAt)}`].join(' · ') }),
          h('p', { class: 'small', style: 'margin:.35rem 0 0', text: video.teamMembers.join(', ') })),
        moderationActions(video, refresh));
    });

    const backupBtn = h('button', { class: 'btn secondary sm', type: 'button', onclick: async () => {
      backupBtn.disabled = true;
      try { await Api.download('/api/admin/backup'); toast('Respaldo descargado'); }
      catch (e) { toast(e.message, true); }
      backupBtn.disabled = false;
    } }, icon('download'), 'Descargar respaldo');

    render(wrap(
      h('div', { class: 'page-head' }, h('h1', { class: 'title-lg', text: 'Administrar' })),
      h('div', { class: 'stat-row' },
        h('div', { class: 'stat' }, h('strong', { text: String(groups.total) }), h('span', { text: 'cortos publicados' })),
        h('div', { class: 'stat' }, h('strong', { text: String(pending) }), h('span', { text: 'cuentas sin activar' })),
        h('div', { class: 'stat' }, h('strong', { text: String(queue.length) }), h('span', { text: 'cortos por aprobar' })),
        h('div', { class: 'stat' }, h('strong', { text: String(reports.length) }), h('span', { text: 'cortos con reportes' }))),
      h('h2', { class: 'title-md', style: 'margin-bottom:1rem' }, 'Por aprobar', queue.length ? h('span', { class: 'count-pill', text: String(queue.length) }) : null),
      queue.length ? h('div', { class: 'panel', style: 'margin-bottom:2.5rem' }, queueList)
        : h('p', { class: 'muted', style: 'margin:0 0 2.5rem', text: 'No hay cortos esperando aprobación.' }),
      h('h2', { class: 'title-md', style: 'margin-bottom:1rem' }, 'Reportes', reports.length ? h('span', { class: 'count-pill', text: String(reports.length) }) : null),
      reports.length ? h('div', { class: 'panel', style: 'margin-bottom:2.5rem' }, reportList)
        : h('p', { class: 'muted', style: 'margin:0 0 2.5rem', text: 'No hay reportes pendientes.' }),
      h('div', { class: 'block-head', style: 'margin-bottom:1rem' },
        h('h2', { class: 'title-md', text: 'Cuentas' }),
        h('p', { class: 'muted small', style: 'margin:0', text: 'Cambia el rol a Creador para que un equipo pueda publicar.' })),
      h('div', { class: 'panel table-wrap' }, h('table', {},
        h('thead', {}, h('tr', {}, ['Cuenta', 'Rol', 'Registro', ''].map((t) => h('th', { text: t })))),
        h('tbody', {}, rows))),
      h('div', { class: 'panel backup' },
        h('div', {},
          h('h2', { class: 'title-sm', text: 'Respaldo' }),
          h('p', { class: 'muted small', text: 'Descarga cuentas, cortos, comentarios y reportes en un archivo. Las contraseñas van cifradas. Los archivos de video y las miniaturas no se incluyen.' })),
        backupBtn),
      h('div', { style: 'height:3rem' }),
    ));
  }

  // ---------- Router ----------
  async function router() {
    const raw = (location.hash || '#/').slice(1);
    const [path, qs = ''] = raw.split('?');
    const [, route = '', param] = path.split('/');
    const query = new URLSearchParams(qs);
    renderNav(route);
    try {
      switch (route) {
        case '': return await homeView();
        case 'cortos': return await catalogView(query);
        case 'video': return await videoView(param);
        case 'subir': return await uploadView();
        case 'editar': return await uploadView(param);
        case 'mis-cortos': return await mineView();
        case 'entrar':
        case 'registro': return authView(route);
        case 'admin': return await adminView();
        default: return errorView(new Error('Esta página no existe.'));
      }
    } catch (err) {
      renderNav(route);
      errorView(err);
    }
  }

  window.addEventListener('hashchange', router);

  // Refresca los datos del usuario (su rol pudo cambiar) y arranca.
  (async () => {
    if (Api.session.token) {
      try { Api.session.set(null, await Api.get('/api/auth/me')); } catch { Api.session.clear(); }
    }
    router();
  })();
})();
