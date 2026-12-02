// Toma Uno — SPA con rutas por hash. Todo el contenido de usuarios se inserta con textContent.
(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const MAX_TEAM = 20;
  const SEMESTERS = [1, 2, 3, 4, 5, 6];
  const SPECIALTIES = [
    { key: 'ejecutivo-bilingue', label: 'Ejecutivo Bilingüe' },
    { key: 'computacion', label: 'Computación' },
  ];
  const ROLE_LABEL = { admin: 'Admin', creator: 'Creador', user: 'Usuario' };

  // ---------- Íconos (SVG fijos, sin datos de usuario) ----------
  const ICONS = {
    play: '<path d="M6 4l14 8-14 8z" fill="currentColor"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    heartFill: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
    comment: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    arrow: '<path d="M5 12h14m-6-6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/>',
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
    app.replaceChildren(...nodes.flat().filter(Boolean));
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
  const pad = (n) => String(n).padStart(2, '0');
  const specLabel = (key) => SPECIALTIES.find((s) => s.key === key)?.label ?? 'Sin especialidad';
  const groupLabel = (v) => (v.semester ? `${v.semester}° semestre · ${specLabel(v.specialty)}` : 'Sin grupo asignado');
  const groupHref = (sem, esp) => {
    const q = new URLSearchParams();
    if (sem) q.set('sem', sem);
    if (esp) q.set('esp', esp);
    const s = q.toString();
    return `#/cortos${s ? `?${s}` : ''}`;
  };

  /** Tira de metadatos estilo claqueta: "3° SEM · COMPUTACIÓN · 4 INTEGRANTES". */
  function slate(parts, opts = {}) {
    const el = h('span', { class: 'slate' });
    if (opts.rec) el.append(h('span', { class: 'rec-dot' }));
    parts.filter(Boolean).forEach((p, i) => {
      if (i) el.append(h('span', { class: 'sep', text: '·' }));
      el.append(p);
    });
    return el;
  }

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
    const link = (href, label, key) => h('a', { href, class: route === key ? 'current' : null, text: label });
    const items = [link('#/cortos', 'Cortos', 'cortos')];
    if (user) {
      if (isRole('creator', 'admin')) {
        items.push(link('#/mis-cortos', 'Mis cortos', 'mis-cortos'));
        items.push(link('#/subir', 'Subir corto', 'subir'));
      }
      if (isRole('admin')) items.push(link('#/admin', 'Admin', 'admin'));
      items.push(h('span', { class: 'who', text: `${user.name} · ${ROLE_LABEL[user.role]}` }));
      items.push(h('button', { class: 'navlink', onclick: logout, text: 'Salir' }));
    } else {
      items.push(link('#/entrar', 'Entrar', 'entrar'));
      items.push(h('a', { href: '#/registro', class: 'btn small', text: 'Crear cuenta' }));
    }
    nav.replaceChildren(...items);
  }

  async function logout() {
    try { await Api.post('/api/auth/logout'); } catch {}
    Api.session.clear();
    toast('Sesión cerrada');
    go('#/');
    router();
  }

  // ---------- Componentes ----------
  function videoCard(v) {
    return h('a', { href: `#/video/${v.id}`, class: 'card' },
      h('div', { class: 'card-thumb' },
        h('img', { src: v.thumbnailUrl, alt: '', loading: 'lazy' }),
        h('div', { class: 'play' }, h('span', {}, icon('play'))),
        v.hidden ? h('span', { class: 'card-flag', text: 'Oculto' }) : null,
      ),
      h('div', { class: 'card-body' },
        slate([v.semester ? `${v.semester}°` : 'Sin grupo', v.specialty ? specLabel(v.specialty) : null, `${v.teamSize} int.`]),
        h('h3', { class: 'card-title', text: v.title }),
        h('div', { class: 'card-meta' },
          h('span', {}, icon('heart'), String(v.likes)),
          h('span', {}, icon('comment'), String(v.commentsCount)),
          h('span', { text: fmtDate(v.createdAt) }),
        ),
      ),
    );
  }

  const grid = (videos) => h('div', { class: 'grid' }, videos.map(videoCard));

  function loading() {
    render(wrap(h('div', { class: 'loading' }, h('span', { class: 'slate', text: 'Cargando' }))));
  }

  function errorView(err) {
    render(wrap(h('div', { class: 'empty' },
      h('h1', { class: 'h2', text: 'Corte.' }),
      h('p', { text: err.message || 'Algo salió mal.' }),
      h('a', { href: '#/', class: 'btn', text: 'Volver al inicio' }))));
  }

  // ---------- Inicio (landing) ----------
  async function homeView() {
    loading();
    const [videos, groups] = await Promise.all([Api.get('/api/videos'), Api.get('/api/videos/groups')]);
    const today = new Date();
    const date = `${pad(today.getDate())}.${pad(today.getMonth() + 1)}.${String(today.getFullYear()).slice(2)}`;

    const clapper = h('div', { class: 'clapper', 'aria-hidden': 'true' },
      h('div', { class: 'clapper-top' }),
      h('div', { class: 'clapper-body' },
        h('div', { class: 'clapper-row' },
          h('div', { class: 'clapper-cell wide' }, h('span', { class: 'k', text: 'Producción' }), h('span', { class: 'v', text: 'Toma Uno' }))),
        h('div', { class: 'clapper-row' },
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Semestres' }), h('span', { class: 'v', text: '1° – 6°' })),
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Especialidades' }), h('span', { class: 'v', text: '2' })),
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Cortos' }), h('span', { class: 'v', text: pad(groups.total) }))),
        h('div', { class: 'clapper-row' },
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Escena' }), h('span', { class: 'v', text: 'Prepa' })),
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Toma' }), h('span', { class: 'v', text: '01' })),
          h('div', { class: 'clapper-cell' }, h('span', { class: 'k', text: 'Fecha' }), h('span', { class: 'v', text: date }))),
      ),
    );

    const uploadHref = me() ? '#/subir' : '#/registro';

    const hero = h('section', { class: 'hero' }, wrap(h('div', { class: 'hero-grid' },
      h('div', {},
        slate(['Cortometrajes de la prepa'], { rec: true }),
        h('h1', { class: 'display' }, 'Cada grupo filma.', h('br'), h('em', { text: 'Aquí se estrena.' })),
        h('p', { class: 'lead', text: 'Toma Uno reúne los cortometrajes que hacen los equipos de cada semestre y especialidad, para que toda la prepa pueda verlos, comentarlos y recordarlos.' }),
        h('div', { class: 'hero-actions' },
          h('a', { href: '#/cortos', class: 'btn primary' }, 'Ver los cortos', icon('arrow')),
          h('a', { href: uploadHref, class: 'btn', text: 'Subir el corto de tu equipo' })),
      ),
      clapper,
    )));

    const purpose = h('section', { class: 'section' }, wrap(
      h('div', { class: 'section-head' }, h('div', {}, slate(['Por qué existe']), h('h2', { class: 'h2', text: 'Un cine para la prepa' }))),
      h('div', { class: 'cols' },
        h('div', { class: 'col' }, h('span', { class: 'slate', text: '01' }), h('h3', { class: 'h3', text: 'Mostrar el trabajo de cada equipo' }),
          h('p', { text: 'Un corto lleva guion, rodaje y edición. Merece algo mejor que quedarse en una memoria USB.' })),
        h('div', { class: 'col' }, h('span', { class: 'slate', text: '02' }), h('h3', { class: 'h3', text: 'Ver lo que hacen otros grupos' }),
          h('p', { text: 'Los cortos se ordenan por semestre y especialidad, para que conozcas lo que crean en Ejecutivo Bilingüe y en Computación.' })),
        h('div', { class: 'col' }, h('span', { class: 'slate', text: '03' }), h('h3', { class: 'h3', text: 'Dejar un archivo de cada generación' }),
          h('p', { text: 'Cada corto guarda quiénes lo hicieron y cuántos eran en el equipo, para que el crédito sea de todos.' })),
      ),
    ));

    const how = h('section', { class: 'section' }, wrap(
      h('div', { class: 'section-head' }, h('div', {}, slate(['Cómo funciona']), h('h2', { class: 'h2', text: 'Tres tomas y listo' }))),
      h('div', { class: 'cols' },
        h('div', { class: 'col' }, h('span', { class: 'slate', text: 'Toma 01' }), h('h3', { class: 'h3', text: 'Crea la cuenta de tu equipo' }),
          h('p', { text: 'Con un correo y una contraseña. Con cualquier cuenta ya puedes dar like y comentar.' })),
        h('div', { class: 'col' }, h('span', { class: 'slate', text: 'Toma 02' }), h('h3', { class: 'h3', text: 'Pide que la activen' }),
          h('p', { text: 'Un administrador convierte la cuenta en Creador. Así solo los equipos reales pueden publicar.' })),
        h('div', { class: 'col' }, h('span', { class: 'slate', text: 'Toma 03' }), h('h3', { class: 'h3', text: 'Sube tu corto' }),
          h('p', { text: 'Elige semestre y especialidad, escribe cuántos son y sus nombres, agrega el video y su miniatura.' })),
      ),
    ));

    const latest = videos.slice(0, 4);
    const premieres = h('section', { class: 'section' }, wrap(
      h('div', { class: 'section-head' },
        h('div', {}, slate(['Últimos estrenos']), h('h2', { class: 'h2', text: 'Recién subidos' })),
        videos.length ? h('a', { href: '#/cortos', class: 'btn small' }, 'Ver todos', icon('arrow')) : null),
      latest.length ? grid(latest)
        : h('p', { class: 'muted', text: 'Todavía no hay cortos publicados. El primero puede ser el de tu equipo.' }),
    ));

    const count = (sem, esp) => groups.counts.find((c) => c.semester === sem && c.specialty === esp)?.count ?? 0;
    const map = h('div', { class: 'groupmap' },
      h('div', { class: 'gm-head', text: 'Semestre' }),
      SPECIALTIES.map((s) => h('div', { class: 'gm-head', text: s.label })),
      SEMESTERS.map((sem) => [
        h('div', { class: 'gm-sem', text: `${sem}°` }),
        SPECIALTIES.map((s) => {
          const n = count(sem, s.key);
          return h('a', { href: groupHref(sem, s.key), class: 'gm-cell', 'aria-label': `${sem}° semestre, ${s.label}: ${plural(n, 'corto', 'cortos')}` },
            h('span', { class: 'gm-count' + (n ? ' has' : ''), text: n ? plural(n, 'corto', 'cortos') : '—' }),
            h('span', { class: 'gm-arrow' }, icon('arrow')));
        }),
      ]),
    );
    const groupsSection = h('section', { class: 'section' }, wrap(
      h('div', { class: 'section-head' }, h('div', {}, slate(['Grupos']), h('h2', { class: 'h2', text: 'Encuentra el corto de tu grupo' }))),
      map,
    ));

    render(hero, purpose, how, premieres, groupsSection);
  }

  // ---------- Catálogo ----------
  async function catalogView(query) {
    loading();
    const sem = Number(query.get('sem')) || null;
    const esp = SPECIALTIES.some((s) => s.key === query.get('esp')) ? query.get('esp') : null;
    const params = new URLSearchParams();
    if (sem) params.set('semester', sem);
    if (esp) params.set('specialty', esp);
    const videos = await Api.get(`/api/videos?${params}`);

    const chip = (label, href, on) => h('a', { href, class: 'chip' + (on ? ' on' : ''), text: label });
    const filters = h('div', { class: 'filters' },
      h('div', { class: 'filter-row' }, h('span', { class: 'slate', text: 'Semestre' }),
        h('div', { class: 'chips' }, chip('Todos', groupHref(null, esp), !sem), SEMESTERS.map((s) => chip(`${s}°`, groupHref(s, esp), sem === s)))),
      h('div', { class: 'filter-row' }, h('span', { class: 'slate', text: 'Especialidad' }),
        h('div', { class: 'chips' }, chip('Todas', groupHref(sem, null), !esp), SPECIALTIES.map((s) => chip(s.label, groupHref(sem, s.key), esp === s.key)))),
    );
    const search = h('input', { type: 'search', class: 'search', placeholder: 'Buscar por título o integrante', 'aria-label': 'Buscar cortos' });
    const results = h('div');

    // Sin filtros: un bloque por grupo (semestre × especialidad) que tenga cortos.
    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const list = videos.filter((v) => !q || [v.title, v.description, ...v.teamMembers].some((s) => s.toLowerCase().includes(q)));
      if (!list.length) {
        results.replaceChildren(h('div', { class: 'empty' },
          h('h2', { class: 'h2', text: q ? 'Sin resultados.' : 'Aún no hay cortos aquí.' }),
          h('p', { text: q ? 'Prueba con otro título o nombre.' : 'Cuando un equipo de este grupo suba su corto, aparecerá en esta sección.' })));
        return;
      }
      if (sem && esp) { results.replaceChildren(grid(list)); return; }
      const blocks = [];
      for (const s of SEMESTERS) {
        for (const sp of SPECIALTIES) {
          const items = list.filter((v) => v.semester === s && v.specialty === sp.key);
          if (!items.length) continue;
          blocks.push(h('section', { class: 'group-block' },
            h('div', { class: 'group-title' },
              h('h2', { class: 'h2' }, h('a', { href: groupHref(s, sp.key), text: `${s}° · ${sp.label}` })),
              slate([plural(items.length, 'corto', 'cortos')])),
            grid(items)));
        }
      }
      const orphan = list.filter((v) => !v.semester);
      if (orphan.length) {
        blocks.push(h('section', { class: 'group-block' },
          h('div', { class: 'group-title' }, h('h2', { class: 'h2', text: 'Sin grupo asignado' }), slate(['Edítalos para asignarles grupo'])),
          grid(orphan)));
      }
      results.replaceChildren(...blocks);
    };
    search.addEventListener('input', paint);
    paint();

    const title = sem || esp
      ? [sem ? `${sem}° semestre` : null, esp ? specLabel(esp) : null].filter(Boolean).join(' · ')
      : 'Todos los cortos';

    render(wrap(
      h('div', { class: 'page-head' },
        slate(['Catálogo', plural(videos.length, 'corto', 'cortos')]),
        h('h1', { class: 'h1', text: title })),
      filters,
      h('div', { style: 'margin-bottom:2rem' }, search),
      results,
    ));
  }

  // ---------- Página de video ----------
  async function videoView(id) {
    loading();
    const [video, comments] = await Promise.all([Api.get(`/api/videos/${id}`), Api.get(`/api/videos/${id}/comments`)]);
    const user = me();
    const canManage = user && (user.role === 'admin' || user.id === video.userId);

    const likeBtn = h('button', { class: 'textbtn', 'aria-label': 'Me gusta' });
    const paintLike = (s) => {
      likeBtn.replaceChildren(icon(s.liked ? 'heartFill' : 'heart'), plural(s.likes, 'me gusta', 'me gusta'));
      likeBtn.classList.toggle('on', s.liked);
    };
    paintLike(video);
    likeBtn.addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { paintLike(await Api.post(`/api/videos/${id}/like`)); } catch (e) { toast(e.message, true); }
    });

    const reportSlot = h('div');
    const actions = h('div', { class: 'watch-actions' }, likeBtn,
      h('span', { class: 'textbtn', style: 'cursor:default' }, icon('comment'), plural(video.commentsCount, 'comentario', 'comentarios')),
      h('span', { class: 'spacer' }));
    if (user && user.id !== video.userId) {
      actions.append(h('button', {
        class: 'textbtn', onclick: () => {
          const reason = h('input', { class: 'input', placeholder: '¿Por qué es inapropiado?', maxlength: 300 });
          const form = h('form', { class: 'inline-form' }, reason,
            h('div', { class: 'row' },
              h('button', { class: 'btn small danger', type: 'submit', text: 'Enviar reporte' }),
              h('button', { class: 'btn small', type: 'button', text: 'Cancelar', onclick: () => reportSlot.replaceChildren() })));
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const r = await Api.post(`/api/videos/${id}/report`, { reason: reason.value });
              reportSlot.replaceChildren();
              toast(r.hidden ? 'Reporte enviado. El corto quedó oculto hasta que un admin lo revise.' : 'Reporte enviado. Gracias.');
            } catch (err) { toast(err.message, true); }
          });
          reportSlot.replaceChildren(form);
          reason.focus();
        },
      }, icon('flag'), 'Reportar'));
    }
    if (canManage) {
      actions.append(
        h('a', { href: `#/editar/${id}`, class: 'textbtn', style: 'text-decoration:none' }, icon('edit'), 'Editar'),
        h('button', {
          class: 'textbtn', onclick: async () => {
            if (!confirm('¿Eliminar este corto? No se puede deshacer.')) return;
            try { await Api.del(`/api/videos/${id}`); toast('Corto eliminado'); go('#/cortos'); } catch (e) { toast(e.message, true); }
          },
        }, icon('trash'), 'Eliminar'),
      );
    }

    const commentsBox = h('div');
    const reload = async () => paintComments(await Api.get(`/api/videos/${id}/comments`));
    const paintComments = (list) => commentsBox.replaceChildren(...(list.length
      ? list.map((c) => commentNode(c, video, reload))
      : [h('p', { class: 'muted small', text: 'Nadie ha comentado todavía.' })]));
    paintComments(comments);

    const commentForm = user
      ? commentInput('Escribe un comentario', 'Comentar', async (text) => {
          await Api.post(`/api/videos/${id}/comments`, { text });
          await reload();
        })
      : h('p', { class: 'muted small' }, h('a', { href: '#/entrar', text: 'Entra' }), ' o ', h('a', { href: '#/registro', text: 'crea una cuenta' }), ' para comentar y dar me gusta.');

    render(wrap(
      h('a', { href: video.semester ? groupHref(video.semester, video.specialty) : '#/cortos', class: 'back' }, icon('back'), video.semester ? groupLabel(video) : 'Todos los cortos'),
      h('video', { class: 'player', src: video.videoUrl, poster: video.thumbnailUrl, controls: true, preload: 'metadata', playsinline: true }),
      video.hidden ? h('div', { class: 'notice', text: 'Este corto está oculto por reportes. Solo lo ven su equipo y los administradores.' }) : null,
      h('div', { class: 'watch' },
        h('div', {},
          slate([video.semester ? `${video.semester}° semestre` : 'Sin grupo', video.specialty ? specLabel(video.specialty) : null, fmtDate(video.createdAt)], { rec: true }),
          h('h1', { class: 'h1', text: video.title }),
          h('p', { class: 'muted small', style: 'margin-top:.6rem', text: `Publicado por ${video.author?.name ?? 'un equipo'}` }),
          actions,
          reportSlot,
          video.description ? h('p', { class: 'description', text: video.description }) : null,
          h('div', { class: 'comments-head' }, h('h2', { class: 'h2', text: 'Comentarios' })),
          commentForm,
          commentsBox,
        ),
        h('aside', {},
          h('div', { class: 'team' },
            slate(['Equipo']),
            h('div', { class: 'team-count' }, h('span', { class: 'n', text: String(video.teamSize) }), h('span', { class: 'muted', text: video.teamSize === 1 ? 'integrante' : 'integrantes' })),
            h('ol', {}, video.teamMembers.map((m) => h('li', { text: m }))),
            video.semester ? h('p', { class: 'team-group small' }, 'Grupo: ', h('a', { href: groupHref(video.semester, video.specialty), text: groupLabel(video) })) : null,
          ),
        ),
      ),
    ));
  }

  function commentInput(placeholder, label, onSubmit, initial = '', onCancel) {
    const textarea = h('textarea', { class: 'input', placeholder, maxlength: 1000, required: true, rows: 2 });
    textarea.value = initial;
    const btn = h('button', { class: 'btn small', type: 'submit', text: label });
    const form = h('form', { class: 'inline-form' }, textarea,
      h('div', { class: 'row' }, btn, onCancel ? h('button', { class: 'btn small', type: 'button', text: 'Cancelar', onclick: onCancel }) : null));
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

  function commentNode(c, video, reload, isReply = false) {
    const user = me();
    const like = h('button', { class: 'textbtn' });
    const paintLike = (s) => { like.replaceChildren(icon(s.liked ? 'heartFill' : 'heart'), String(s.likes)); like.classList.toggle('on', s.liked); };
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
        class: 'textbtn', text: 'Responder', onclick: () => slot.replaceChildren(
          commentInput(`Responder a ${c.author?.name ?? 'usuario'}`, 'Responder', async (t) => {
            await Api.post(`/api/comments/${c.id}/replies`, { text: t });
            await reload();
          }, '', close)),
      }));
    }
    if (user && user.id === c.userId) {
      tools.append(h('button', {
        class: 'textbtn', text: 'Editar', onclick: () => slot.replaceChildren(
          commentInput('Editar comentario', 'Guardar', async (t) => {
            await Api.patch(`/api/comments/${c.id}`, { text: t });
            await reload();
          }, c.text, close)),
      }));
    }
    if (user && (user.id === c.userId || user.role === 'admin' || user.id === video.userId)) {
      tools.append(h('button', {
        class: 'textbtn', text: 'Eliminar', onclick: async () => {
          if (!confirm('¿Eliminar este comentario?')) return;
          try { await Api.del(`/api/comments/${c.id}`); await reload(); } catch (e) { toast(e.message, true); }
        },
      }));
    }

    return h('div', { class: 'comment' },
      h('div', { class: 'comment-head' },
        h('span', { class: 'comment-author', text: c.author?.name ?? 'Usuario eliminado' }),
        h('span', { class: 'slate', text: fmtDate(c.createdAt) + (c.updatedAt !== c.createdAt ? ' · editado' : '') })),
      h('p', { class: 'comment-text', text: c.text }),
      tools, slot,
      !isReply && c.replies?.length ? h('div', { class: 'replies' }, c.replies.map((r) => commentNode(r, video, reload, true))) : null,
    );
  }

  // ---------- Subir / editar ----------
  function segmented(name, options, selected) {
    return h('div', { class: 'segmented', role: 'radiogroup' }, options.map((o) =>
      h('label', {},
        h('input', { type: 'radio', name, value: String(o.value), checked: String(selected) === String(o.value), required: true }),
        h('span', { text: o.label }))));
  }

  async function uploadView(editId) {
    if (!requireLogin()) return;
    if (!isRole('creator', 'admin')) {
      render(wrap(h('div', { class: 'empty' },
        slate(['Toma 02 pendiente'], { rec: true }),
        h('h1', { class: 'h1', style: 'margin:.75rem 0', text: 'Tu cuenta aún no puede subir cortos.' }),
        h('p', { text: 'Pide a un administrador que active la cuenta de tu equipo como Creador. Mientras tanto puedes ver y comentar los cortos.' }),
        h('a', { href: '#/cortos', class: 'btn', text: 'Ver los cortos' }))));
      return;
    }

    let video = null;
    if (editId) { loading(); video = await Api.get(`/api/videos/${editId}`); }

    const title = h('input', { class: 'input', name: 'title', required: true, minlength: 3, maxlength: 100, placeholder: 'El último examen' });
    const description = h('textarea', { class: 'input', name: 'description', maxlength: 2000, placeholder: 'De qué trata, en dos o tres líneas (opcional)' });
    const semesterPicker = segmented('semester', SEMESTERS.map((s) => ({ value: s, label: `${s}°` })), video?.semester);
    const specialtyPicker = segmented('specialty', SPECIALTIES.map((s) => ({ value: s.key, label: s.label })), video?.specialty);
    const teamSize = h('input', { type: 'number', name: 'teamSize', min: 1, max: MAX_TEAM, step: 1, required: true, inputmode: 'numeric', 'aria-label': 'Número de integrantes' });
    const members = h('div', { class: 'members' });
    const videoFile = h('input', { class: 'input', type: 'file', name: 'video', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov', required: !video });
    const thumbFile = h('input', { class: 'input', type: 'file', name: 'thumbnail', accept: 'image/jpeg,image/png,image/webp', required: !video });
    const preview = h('img', { class: 'thumb-preview', alt: 'Vista previa de la miniatura', hidden: true });
    const bar = h('div');
    const progress = h('div', { class: 'progress', hidden: true }, bar);
    const error = h('p', { class: 'form-error', role: 'alert' });
    const submit = h('button', { class: 'btn primary', type: 'submit', text: video ? 'Guardar cambios' : 'Publicar corto' });

    teamSize.value = video ? video.teamSize : 1;
    if (video) {
      title.value = video.title;
      description.value = video.description;
      preview.src = video.thumbnailUrl;
      preview.hidden = false;
    }

    // Un campo de nombre por integrante; conserva lo ya escrito al cambiar el número.
    const syncMembers = (initial) => {
      const n = Math.min(Math.max(parseInt(teamSize.value, 10) || 0, 0), MAX_TEAM);
      const current = initial || [...members.querySelectorAll('input')].map((i) => i.value);
      members.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const input = h('input', { class: 'input', required: true, minlength: 2, maxlength: 60, placeholder: `Nombre completo`, 'aria-label': `Integrante ${i + 1}` });
        input.value = current[i] ?? '';
        return h('div', { class: 'member' }, h('span', { text: pad(i + 1) }), input);
      }));
    };
    const bump = (d) => {
      teamSize.value = Math.min(Math.max((parseInt(teamSize.value, 10) || 0) + d, 1), MAX_TEAM);
      syncMembers();
    };
    teamSize.addEventListener('input', () => syncMembers());
    syncMembers(video?.teamMembers);

    thumbFile.addEventListener('change', () => {
      const f = thumbFile.files[0];
      if (f) { preview.src = URL.createObjectURL(f); preview.hidden = false; }
    });

    const step = (n, label, ...fields) => h('section', { class: 'step' },
      h('div', { class: 'step-label' }, h('span', { class: 'slate', text: `Paso ${pad(n)}` }), h('h2', { class: 'h3', text: label })),
      h('div', { class: 'step-fields' }, ...fields));
    const field = (label, hint, control) => h('div', { class: 'field' },
      h('span', { text: label }), hint ? h('span', { class: 'hint', text: hint }) : null, control);

    const form = h('form', {},
      step(1, 'El corto',
        h('label', { class: 'field' }, h('span', { text: 'Título' }), title),
        h('label', { class: 'field' }, h('span', { text: 'Descripción' }), description)),
      step(2, 'El grupo',
        field('Semestre', null, semesterPicker),
        field('Especialidad', null, specialtyPicker)),
      step(3, 'El equipo',
        field('Número de integrantes', `Cuántas personas hicieron el corto (1 a ${MAX_TEAM}).`,
          h('div', { class: 'stepper' },
            h('button', { type: 'button', text: '−', 'aria-label': 'Quitar integrante', onclick: () => bump(-1) }),
            teamSize,
            h('button', { type: 'button', text: '+', 'aria-label': 'Agregar integrante', onclick: () => bump(1) }))),
        field('Nombres de los integrantes', null, members)),
      step(4, 'Los archivos',
        video ? null : h('label', { class: 'field' }, h('span', { text: 'Video' }), h('span', { class: 'hint', text: 'MP4, WEBM o MOV. Máximo 500 MB.' }), videoFile),
        h('label', { class: 'field' }, h('span', { text: video ? 'Cambiar miniatura (opcional)' : 'Miniatura' }),
          h('span', { class: 'hint', text: 'La imagen que verán antes de reproducir. JPG, PNG o WEBP, máximo 5 MB, de preferencia horizontal (1280 × 720).' }), thumbFile),
        preview),
      h('div', { class: 'form-actions' }, submit, h('a', { href: video ? `#/video/${video.id}` : '#/cortos', class: 'textbtn', text: 'Cancelar' })),
      progress,
      error,
    );

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      const sem = form.querySelector('input[name=semester]:checked')?.value;
      const esp = form.querySelector('input[name=specialty]:checked')?.value;
      const names = [...members.querySelectorAll('input')].map((i) => i.value.trim());
      const size = parseInt(teamSize.value, 10);
      if (!sem || !esp) { error.textContent = 'Elige el semestre y la especialidad del grupo.'; return; }
      if (!size || names.length !== size) { error.textContent = 'Indica cuántos integrantes son y el nombre de cada uno.'; return; }
      if (thumbFile.files[0] && thumbFile.files[0].size > 5 * 1024 * 1024) { error.textContent = 'La miniatura pesa más de 5 MB.'; return; }
      if (videoFile.files[0] && videoFile.files[0].size > 500 * 1024 * 1024) { error.textContent = 'El video pesa más de 500 MB.'; return; }

      const fd = new FormData();
      fd.append('title', title.value.trim());
      fd.append('description', description.value.trim());
      fd.append('semester', sem);
      fd.append('specialty', esp);
      fd.append('teamSize', String(size));
      fd.append('teamMembers', JSON.stringify(names));
      if (!video) fd.append('video', videoFile.files[0]);
      if (thumbFile.files[0]) fd.append('thumbnail', thumbFile.files[0]);

      submit.disabled = true;
      progress.hidden = false;
      try {
        const saved = await Api.upload(video ? 'PATCH' : 'POST', video ? `/api/videos/${video.id}` : '/api/videos', fd,
          (p) => { bar.style.width = `${Math.round(p * 100)}%`; });
        toast(video ? 'Cambios guardados' : 'Corto publicado');
        go(`#/video/${saved.id}`);
      } catch (err) {
        error.textContent = err.message;
        submit.disabled = false;
        progress.hidden = true;
        bar.style.width = '0';
      }
    });

    render(wrap(h('div', { class: 'form-page' },
      h('div', { class: 'page-head' },
        slate([video ? 'Editar' : 'Nuevo corto'], { rec: true }),
        h('h1', { class: 'h1', text: video ? video.title : 'Sube el corto de tu equipo' })),
      form)));
  }

  async function mineView() {
    if (!requireLogin()) return;
    loading();
    const videos = await Api.get('/api/videos?mine=1');
    render(wrap(
      h('div', { class: 'page-head section-head' },
        h('div', {}, slate([plural(videos.length, 'corto', 'cortos')]), h('h1', { class: 'h1', text: 'Mis cortos' })),
        h('a', { href: '#/subir', class: 'btn primary', text: 'Subir corto' })),
      videos.length ? grid(videos) : h('div', { class: 'empty' }, h('p', { text: 'Todavía no has subido ningún corto.' })),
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
    const submit = h('button', { class: 'btn primary', type: 'submit', text: isRegister ? 'Crear cuenta' : 'Entrar' });

    const form = h('form', {},
      isRegister ? h('label', { class: 'field' }, h('span', { text: 'Nombre del equipo o tu nombre' }), name) : null,
      h('label', { class: 'field' }, h('span', { text: 'Correo' }), email),
      h('label', { class: 'field' }, h('span', { text: 'Contraseña' }), isRegister ? h('span', { class: 'hint', text: 'Mínimo 8 caracteres.' }) : null, password),
      error,
      submit,
      h('p', { class: 'switch' }, isRegister
        ? ['¿Ya tienes cuenta? ', h('a', { href: '#/entrar', text: 'Entra' })]
        : ['¿Primera vez? ', h('a', { href: '#/registro', text: 'Crea una cuenta' })]),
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
      slate([isRegister ? 'Toma 01' : 'Bienvenido de vuelta'], { rec: true }),
      h('h1', { class: 'h1', style: 'margin-top:.75rem', text: isRegister ? 'Crea tu cuenta' : 'Entrar' }),
      isRegister ? h('p', { class: 'muted', style: 'margin-top:.75rem', text: 'Con tu cuenta puedes comentar y dar me gusta. Para subir el corto de tu equipo, un admin la activará como Creador.' }) : null,
      form)));
  }

  // ---------- Administración ----------
  async function adminView() {
    if (!requireLogin()) return;
    if (!isRole('admin')) { errorView(new Error('Esta sección es solo para administradores.')); return; }
    loading();
    const [users, reports] = await Promise.all([Api.get('/api/users'), Api.get('/api/reports')]);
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
        h('td', {}, h('strong', { text: u.name }), u.suspended ? h('span', { class: 'tag off', text: 'Suspendida' }) : null),
        h('td', { class: 'muted', text: u.email }),
        h('td', {}, role),
        h('td', { class: 'muted', text: fmtDate(u.createdAt) }),
        h('td', {}, isMe ? h('span', { class: 'slate', text: 'Tú' }) : h('div', { style: 'display:flex;gap:.4rem' },
          h('button', { class: 'btn small', text: u.suspended ? 'Reactivar' : 'Suspender', onclick: act(() => Api.patch(`/api/users/${u.id}/suspend`), u.suspended ? 'Cuenta reactivada' : 'Cuenta suspendida') }),
          h('button', {
            class: 'btn small danger', text: 'Eliminar', onclick: () => {
              if (confirm(`¿Eliminar la cuenta de ${u.name}? También se borrarán sus cortos y comentarios.`)) act(() => Api.del(`/api/users/${u.id}`), 'Cuenta eliminada')();
            },
          }))),
      );
    });

    const reportList = reports.map(({ video, reports: list }) => h('div', { class: 'report' },
      h('div', { class: 'report-head' },
        h('div', {},
          slate([video.semester ? `${video.semester}° · ${specLabel(video.specialty)}` : 'Sin grupo', plural(list.length, 'reporte', 'reportes'), video.hidden ? 'Oculto' : null], { rec: video.hidden }),
          h('div', {}, h('a', { href: `#/video/${video.id}`, class: 'h3', text: video.title }))),
        h('div', { style: 'display:flex;gap:.4rem' },
          h('button', { class: 'btn small', text: 'Restaurar', onclick: act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'restore' }), 'Corto restaurado') }),
          h('button', {
            class: 'btn small danger', text: 'Eliminar corto', onclick: () => {
              if (confirm('¿Eliminar este corto definitivamente?')) act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'delete' }), 'Corto eliminado')();
            },
          }))),
      h('ul', {}, list.map((r) => h('li', { text: `${r.user.name}: ${r.reason}` }))),
    ));

    const pendingCreators = users.filter((u) => u.role === 'user' && !u.suspended).length;

    render(wrap(
      h('div', { class: 'page-head' }, slate(['Administración'], { rec: true }), h('h1', { class: 'h1', text: 'Panel de control' })),
      h('section', { class: 'section', style: 'padding-top:1rem' },
        h('div', { class: 'section-head' }, h('div', {}, slate(['Moderación']), h('h2', { class: 'h2', text: `Reportes pendientes (${reports.length})` }))),
        reports.length ? reportList : h('p', { class: 'muted', text: 'No hay reportes pendientes.' })),
      h('section', { class: 'section' },
        h('div', { class: 'section-head' },
          h('div', {}, slate(['Cuentas', `${pendingCreators} sin activar`]), h('h2', { class: 'h2', text: `Usuarios (${users.length})` })),
          h('p', { class: 'muted small', style: 'max-width:26rem;margin:0', text: 'Cambia el rol a Creador para que la cuenta de un equipo pueda subir su corto.' })),
        h('div', { class: 'table-wrap' }, h('table', {},
          h('thead', {}, h('tr', {}, ['Nombre', 'Correo', 'Rol', 'Registro', ''].map((t) => h('th', { text: t })))),
          h('tbody', {}, rows)))),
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

  // Refresca datos del usuario (rol o suspensión pudieron cambiar) y arranca.
  (async () => {
    if (Api.session.token) {
      try { Api.session.set(null, await Api.get('/api/auth/me')); } catch { Api.session.clear(); }
    }
    router();
  })();
})();
