// SPA sencilla con rutas por hash. Todo el contenido del usuario se inserta con textContent.
(() => {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const MAX_TEAM = 20;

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
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function render(...nodes) {
    app.replaceChildren(...nodes.flat().filter(Boolean));
    window.scrollTo(0, 0);
  }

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
  const teamLabel = (n) => `Equipo de ${plural(n, 'integrante', 'integrantes')}`;

  const me = () => Api.session.user;
  const isRole = (...roles) => !!me() && roles.includes(me().role);
  const ROLE_LABEL = { admin: 'Admin', creator: 'Creador', user: 'Usuario' };

  function go(hash) { location.hash = hash; }

  function requireLogin() {
    if (me()) return true;
    toast('Inicia sesión para continuar');
    go('#/login');
    return false;
  }

  // ---------- Navegación ----------
  function renderNav() {
    const user = me();
    const items = [h('a', { href: '#/', class: 'btn link' }, 'Inicio')];
    if (user) {
      if (isRole('creator', 'admin')) {
        items.push(h('a', { href: '#/mine', class: 'btn link' }, 'Mis videos'));
        items.push(h('a', { href: '#/upload', class: 'btn primary' }, '＋ Subir corto'));
      }
      if (isRole('admin')) items.push(h('a', { href: '#/admin', class: 'btn link' }, 'Panel admin'));
      items.push(h('span', { class: 'user-chip', text: `${user.name} · ${ROLE_LABEL[user.role]}` }));
      items.push(h('button', { class: 'btn small', onclick: logout }, 'Salir'));
    } else {
      items.push(h('a', { href: '#/login', class: 'btn' }, 'Iniciar sesión'));
      items.push(h('a', { href: '#/register', class: 'btn primary' }, 'Crear cuenta'));
    }
    nav.replaceChildren(...items);
  }

  async function logout() {
    try { await Api.post('/api/auth/logout'); } catch {}
    Api.session.clear();
    renderNav();
    toast('Sesión cerrada');
    go('#/');
  }

  // ---------- Componentes ----------
  function videoCard(v) {
    return h('a', { href: `#/video/${v.id}`, class: 'card' },
      h('div', { class: 'thumb' },
        h('img', { src: v.thumbnailUrl, alt: `Miniatura de ${v.title}`, loading: 'lazy' }),
        h('span', { class: 'badge', text: `👥 ${plural(v.teamSize, 'integrante', 'integrantes')}` }),
        v.hidden ? h('span', { class: 'badge warn', text: 'Oculto' }) : null,
      ),
      h('div', { class: 'card-body' },
        h('p', { class: 'card-title', text: v.title }),
        h('div', { class: 'meta', text: `${v.author?.name ?? 'Equipo'} · ${fmtDate(v.createdAt)}` }),
        h('div', { class: 'meta', text: `❤ ${v.likes} · 💬 ${v.commentsCount}` }),
      ),
    );
  }

  function loading() { render(h('p', { class: 'empty', text: 'Cargando…' })); }

  function errorView(err) {
    render(h('div', { class: 'empty' },
      h('p', { text: err.message || 'Algo salió mal' }),
      h('a', { href: '#/', class: 'btn' }, 'Volver al inicio')));
  }

  // ---------- Vistas ----------
  async function homeView() {
    loading();
    const videos = await Api.get('/api/videos');
    const grid = h('div', { class: 'grid' });
    const search = h('input', { type: 'search', class: 'search', placeholder: 'Buscar por título, equipo o integrante…' });

    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const list = videos.filter((v) => !q ||
        [v.title, v.description, v.author?.name ?? '', ...v.teamMembers].some((s) => s.toLowerCase().includes(q)));
      grid.replaceChildren(...(list.length ? list.map(videoCard) : [h('p', { class: 'empty', text: 'No hay cortometrajes todavía.' })]));
    };
    search.addEventListener('input', paint);
    paint();

    render(
      h('div', { class: 'toolbar' }, h('h1', { text: 'Cortometrajes' }), search),
      grid,
    );
  }

  async function videoView(id) {
    loading();
    const [video, comments] = await Promise.all([
      Api.get(`/api/videos/${id}`),
      Api.get(`/api/videos/${id}/comments`),
    ]);
    const user = me();
    const canManage = user && (user.role === 'admin' || user.id === video.userId);

    const likeBtn = h('button', { class: 'btn' + (video.liked ? ' active' : '') });
    const paintLike = (s) => {
      likeBtn.textContent = `${s.liked ? '❤' : '♡'} ${s.likes}`;
      likeBtn.classList.toggle('active', s.liked);
    };
    paintLike(video);
    likeBtn.addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { paintLike(await Api.post(`/api/videos/${id}/like`)); } catch (e) { toast(e.message, true); }
    });

    const actions = h('div', { class: 'actions' }, likeBtn);
    if (user && user.id !== video.userId) {
      actions.append(h('button', {
        class: 'btn', onclick: async () => {
          const reason = prompt('¿Por qué este video es inapropiado?');
          if (!reason) return;
          try {
            const r = await Api.post(`/api/videos/${id}/report`, { reason });
            toast(r.hidden ? 'Reporte enviado. El video quedó oculto hasta revisión.' : 'Reporte enviado. Gracias.');
          } catch (e) { toast(e.message, true); }
        },
      }, '⚑ Reportar'));
    }
    if (canManage) {
      actions.append(
        h('a', { href: `#/edit/${id}`, class: 'btn' }, '✎ Editar'),
        h('button', {
          class: 'btn danger', onclick: async () => {
            if (!confirm('¿Eliminar este video? No se puede deshacer.')) return;
            try { await Api.del(`/api/videos/${id}`); toast('Video eliminado'); go('#/'); } catch (e) { toast(e.message, true); }
          },
        }, '🗑 Eliminar'),
      );
    }

    const commentsBox = h('div');
    const paintComments = (list) => {
      commentsBox.replaceChildren(...(list.length
        ? list.map((c) => commentNode(c, video, reload))
        : [h('p', { class: 'meta', text: 'Sé el primero en comentar.' })]));
    };
    const reload = async () => paintComments(await Api.get(`/api/videos/${id}/comments`));
    paintComments(comments);

    const commentForm = user
      ? commentInput('Escribe un comentario…', async (text) => {
          await Api.post(`/api/videos/${id}/comments`, { text });
          await reload();
        })
      : h('p', { class: 'meta' }, h('a', { href: '#/login' }, 'Inicia sesión'), ' para comentar y dar like.');

    render(
      video.hidden ? h('div', { class: 'notice', text: 'Este video está oculto por reportes y solo lo ven su dueño y los administradores.' }) : null,
      h('div', { class: 'video-layout' },
        h('div', {},
          h('video', { class: 'player', src: video.videoUrl, poster: video.thumbnailUrl, controls: true, preload: 'metadata', playsinline: true }),
          h('h1', { text: video.title, style: 'margin-top:1rem' }),
          h('div', { class: 'meta', text: `Subido por ${video.author?.name ?? 'Equipo'} · ${fmtDate(video.createdAt)}` }),
          actions,
          video.description ? h('div', { class: 'panel' }, h('p', { class: 'description', text: video.description })) : null,
          h('h2', { text: `Comentarios (${video.commentsCount})` }),
          commentForm,
          h('div', { class: 'panel' }, commentsBox),
        ),
        h('aside', {},
          h('div', { class: 'panel' },
            h('div', { class: 'team-count', text: `👥 ${teamLabel(video.teamSize)}` }),
            h('ol', { class: 'team-list' }, video.teamMembers.map((m) => h('li', { text: m }))),
          ),
        ),
      ),
    );
  }

  function commentInput(placeholder, onSubmit, initial = '') {
    const textarea = h('textarea', { placeholder, maxlength: 1000, required: true });
    textarea.value = initial;
    const btn = h('button', { class: 'btn primary small', type: 'submit' }, 'Publicar');
    const form = h('form', { class: 'form', style: 'margin-bottom:1rem' }, textarea, h('div', {}, btn));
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
    const box = h('div', { class: 'comment' });
    const text = h('p', { class: 'text', text: c.text });
    const like = h('button', { class: 'btn link small' });
    const paintLike = (s) => { like.textContent = `${s.liked ? '❤' : '♡'} ${s.likes}`; };
    paintLike(c);
    like.addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { paintLike(await Api.post(`/api/comments/${c.id}/like`)); } catch (e) { toast(e.message, true); }
    });

    const tools = h('div', { class: 'actions', style: 'margin:0' }, like);
    const slot = h('div');

    if (user) {
      tools.append(h('button', {
        class: 'btn link small', onclick: () => {
          slot.replaceChildren(commentInput(`Responder a ${c.author?.name ?? 'usuario'}…`, async (t) => {
            await Api.post(`/api/comments/${c.id}/replies`, { text: t });
            await reload();
          }));
        },
      }, 'Responder'));
    }
    if (user && user.id === c.userId) {
      tools.append(h('button', {
        class: 'btn link small', onclick: () => {
          slot.replaceChildren(commentInput('Editar comentario', async (t) => {
            await Api.patch(`/api/comments/${c.id}`, { text: t });
            await reload();
          }, c.text));
        },
      }, 'Editar'));
    }
    if (user && (user.id === c.userId || user.role === 'admin' || user.id === video.userId)) {
      tools.append(h('button', {
        class: 'btn link small', onclick: async () => {
          if (!confirm('¿Eliminar este comentario?')) return;
          try { await Api.del(`/api/comments/${c.id}`); await reload(); } catch (e) { toast(e.message, true); }
        },
      }, 'Eliminar'));
    }

    box.append(
      h('div', {}, h('span', { class: 'author', text: c.author?.name ?? 'Usuario eliminado' }),
        h('span', { class: 'meta', text: ` · ${fmtDate(c.createdAt)}${c.updatedAt !== c.createdAt ? ' (editado)' : ''}` })),
      text, tools, slot,
    );
    if (!isReply && c.replies?.length) {
      box.append(h('div', { class: 'replies' }, c.replies.map((r) => commentNode(r, video, reload, true))));
    }
    return box;
  }

  // ---- Formulario de subir / editar ----
  async function uploadView(editId) {
    if (!requireLogin()) return;
    if (!isRole('creator', 'admin')) {
      render(h('div', { class: 'empty' },
        h('p', { text: 'Tu cuenta aún no puede subir videos.' }),
        h('p', { class: 'meta', text: 'Pide a un administrador que le asigne el rol de "Creador" a la cuenta de tu equipo.' })));
      return;
    }

    let video = null;
    if (editId) {
      loading();
      video = await Api.get(`/api/videos/${editId}`);
    }

    const title = h('input', { name: 'title', required: true, minlength: 3, maxlength: 100, placeholder: 'Ej. El último examen' });
    const description = h('textarea', { name: 'description', maxlength: 2000, placeholder: 'Sinopsis del cortometraje (opcional)' });
    const teamSize = h('input', { type: 'number', name: 'teamSize', min: 1, max: MAX_TEAM, step: 1, required: true, placeholder: 'Ej. 4' });
    const members = h('div', { class: 'members' });
    const videoFile = h('input', { type: 'file', name: 'video', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov', required: !video });
    const thumbFile = h('input', { type: 'file', name: 'thumbnail', accept: 'image/jpeg,image/png,image/webp', required: !video });
    const preview = h('img', { class: 'thumb-preview', alt: 'Vista previa de la miniatura', hidden: true });
    const bar = h('div');
    const progress = h('div', { class: 'progress', hidden: true }, bar);
    const error = h('p', { class: 'error' });
    const submit = h('button', { class: 'btn primary', type: 'submit' }, video ? 'Guardar cambios' : 'Publicar cortometraje');

    if (video) {
      title.value = video.title;
      description.value = video.description;
      teamSize.value = video.teamSize;
      preview.src = video.thumbnailUrl;
      preview.hidden = false;
    }

    // Genera un campo de nombre por cada integrante, conservando lo ya escrito.
    const syncMembers = (initial) => {
      const n = Math.min(Math.max(parseInt(teamSize.value, 10) || 0, 0), MAX_TEAM);
      const current = initial || [...members.querySelectorAll('input')].map((i) => i.value);
      members.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const input = h('input', { required: true, minlength: 2, maxlength: 60, placeholder: `Nombre del integrante ${i + 1}` });
        input.value = current[i] ?? '';
        return h('div', { class: 'member-row' }, h('span', { text: `${i + 1}.` }), input);
      }));
    };
    teamSize.addEventListener('input', () => syncMembers());
    syncMembers(video?.teamMembers);

    thumbFile.addEventListener('change', () => {
      const f = thumbFile.files[0];
      if (f) { preview.src = URL.createObjectURL(f); preview.hidden = false; }
    });

    const form = h('form', { class: 'form' },
      h('label', {}, 'Título', title),
      h('label', {}, 'Descripción', description),
      h('label', {}, 'Número de integrantes del equipo',
        h('span', { class: 'hint', text: `Cuántas personas participaron en el corto (1 a ${MAX_TEAM}).` }),
        teamSize),
      h('div', { class: 'form' }, h('strong', { text: 'Nombres de los integrantes' }), members),
      video ? null : h('label', {}, 'Archivo de video', h('span', { class: 'hint', text: 'MP4, WEBM o MOV · máximo 500 MB.' }), videoFile),
      h('label', {}, video ? 'Cambiar miniatura (opcional)' : 'Miniatura',
        h('span', { class: 'hint', text: 'Imagen JPG, PNG o WEBP de máximo 5 MB. Se recomienda 16:9 (ej. 1280×720).' }),
        thumbFile),
      preview,
      progress,
      error,
      h('div', {}, submit),
    );

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      const names = [...members.querySelectorAll('input')].map((i) => i.value.trim());
      const size = parseInt(teamSize.value, 10);
      if (!size || names.length !== size) { error.textContent = 'Indica el número de integrantes y el nombre de cada uno.'; return; }
      if (thumbFile.files[0] && thumbFile.files[0].size > 5 * 1024 * 1024) { error.textContent = 'La miniatura pesa más de 5 MB.'; return; }
      if (videoFile.files[0] && videoFile.files[0].size > 500 * 1024 * 1024) { error.textContent = 'El video pesa más de 500 MB.'; return; }

      const fd = new FormData();
      fd.append('title', title.value.trim());
      fd.append('description', description.value.trim());
      fd.append('teamSize', String(size));
      fd.append('teamMembers', JSON.stringify(names));
      if (!video) fd.append('video', videoFile.files[0]);
      if (thumbFile.files[0]) fd.append('thumbnail', thumbFile.files[0]);

      submit.disabled = true;
      progress.hidden = false;
      try {
        const saved = await Api.upload(video ? 'PATCH' : 'POST', video ? `/api/videos/${video.id}` : '/api/videos', fd,
          (p) => { bar.style.width = `${Math.round(p * 100)}%`; });
        toast(video ? 'Cambios guardados' : '¡Cortometraje publicado!');
        go(`#/video/${saved.id}`);
      } catch (err) {
        error.textContent = err.message;
        submit.disabled = false;
        progress.hidden = true;
        bar.style.width = '0';
      }
    });

    render(h('h1', { text: video ? 'Editar cortometraje' : 'Subir cortometraje' }), form);
  }

  async function mineView() {
    if (!requireLogin()) return;
    loading();
    const videos = await Api.get('/api/videos?mine=1');
    render(
      h('div', { class: 'toolbar' }, h('h1', { text: 'Mis videos' }), h('a', { href: '#/upload', class: 'btn primary' }, '＋ Subir corto')),
      videos.length ? h('div', { class: 'grid' }, videos.map(videoCard)) : h('p', { class: 'empty', text: 'Aún no has subido cortometrajes.' }),
    );
  }

  // ---- Autenticación ----
  function authView(mode) {
    const isRegister = mode === 'register';
    const name = h('input', { name: 'name', required: true, minlength: 2, maxlength: 60, autocomplete: 'name' });
    const email = h('input', { type: 'email', name: 'email', required: true, autocomplete: 'email' });
    const password = h('input', { type: 'password', name: 'password', required: true, minlength: isRegister ? 8 : 1, autocomplete: isRegister ? 'new-password' : 'current-password' });
    const error = h('p', { class: 'error' });
    const submit = h('button', { class: 'btn primary', type: 'submit' }, isRegister ? 'Crear cuenta' : 'Entrar');

    const form = h('form', { class: 'form narrow' },
      h('h1', { text: isRegister ? 'Crear cuenta' : 'Iniciar sesión' }),
      isRegister ? h('label', {}, 'Nombre (o nombre del equipo)', name) : null,
      h('label', {}, 'Correo', email),
      h('label', {}, 'Contraseña', isRegister ? h('span', { class: 'hint', text: 'Mínimo 8 caracteres.' }) : null, password),
      error,
      submit,
      h('p', { class: 'meta' }, isRegister
        ? ['¿Ya tienes cuenta? ', h('a', { href: '#/login' }, 'Inicia sesión')]
        : ['¿No tienes cuenta? ', h('a', { href: '#/register' }, 'Regístrate')]),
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
        renderNav();
        toast(`¡Hola, ${user.name}!`);
        go('#/');
      } catch (err) {
        error.textContent = err.message;
        submit.disabled = false;
      }
    });
    render(form);
  }

  // ---- Panel de administración ----
  async function adminView() {
    if (!requireLogin()) return;
    if (!isRole('admin')) { errorView(new Error('Solo administradores')); return; }
    loading();
    const [users, reports] = await Promise.all([Api.get('/api/users'), Api.get('/api/reports')]);
    const refresh = () => adminView().catch(errorView);

    const act = (fn, msg) => async () => {
      try { await fn(); toast(msg); refresh(); } catch (e) { toast(e.message, true); }
    };

    const userRows = users.map((u) => {
      const isMe = u.id === me().id;
      const role = h('select', { disabled: isMe },
        ['user', 'creator', 'admin'].map((r) => h('option', { value: r, selected: u.role === r }, ROLE_LABEL[r])));
      role.addEventListener('change', act(() => Api.patch(`/api/users/${u.id}`, { role: role.value }), 'Rol actualizado'));
      return h('tr', {},
        h('td', {}, h('strong', { text: u.name }), u.suspended ? h('span', { class: 'tag suspended', text: ' Suspendido', style: 'margin-left:.4rem' }) : null),
        h('td', { text: u.email }),
        h('td', {}, role),
        h('td', { text: fmtDate(u.createdAt) }),
        h('td', {}, isMe ? h('span', { class: 'meta', text: 'Tú' }) : h('div', { class: 'actions', style: 'margin:0' },
          h('button', { class: 'btn small', onclick: act(() => Api.patch(`/api/users/${u.id}/suspend`), u.suspended ? 'Cuenta reactivada' : 'Cuenta suspendida') },
            u.suspended ? 'Reactivar' : 'Suspender'),
          h('button', {
            class: 'btn small danger', onclick: () => {
              if (confirm(`¿Eliminar la cuenta de ${u.name}? También se borrarán sus videos y comentarios.`))
                act(() => Api.del(`/api/users/${u.id}`), 'Cuenta eliminada')();
            },
          }, 'Eliminar'))),
      );
    });

    const reportBlocks = reports.map(({ video, reports: list }) => h('div', { class: 'panel' },
      h('div', { class: 'toolbar', style: 'margin-bottom:.5rem' },
        h('div', {}, h('a', { href: `#/video/${video.id}` }, h('strong', { text: video.title })),
          h('span', { class: 'meta', text: ` · ${plural(list.length, 'reporte', 'reportes')}${video.hidden ? ' · OCULTO' : ''}` })),
        h('div', { class: 'actions', style: 'margin:0' },
          h('button', { class: 'btn small', onclick: act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'restore' }), 'Video restaurado') }, 'Restaurar / descartar'),
          h('button', {
            class: 'btn small danger', onclick: () => {
              if (confirm('¿Eliminar este video definitivamente?'))
                act(() => Api.post(`/api/reports/videos/${video.id}/resolve`, { action: 'delete' }), 'Video eliminado')();
            },
          }, 'Eliminar video')),
      ),
      h('ul', {}, list.map((r) => h('li', { text: `${r.user.name}: ${r.reason}` }))),
    ));

    render(
      h('h1', { text: 'Panel de administración' }),
      h('h2', { text: `Reportes pendientes (${reports.length})` }),
      reports.length ? reportBlocks : h('p', { class: 'meta', text: 'No hay reportes pendientes.' }),
      h('h2', { text: `Usuarios (${users.length})` }),
      h('p', { class: 'meta', text: 'Asigna el rol "Creador" a las cuentas de los equipos para que puedan subir sus cortometrajes.' }),
      h('div', { class: 'panel table-wrap' }, h('table', {},
        h('thead', {}, h('tr', {}, ['Nombre', 'Correo', 'Rol', 'Registro', 'Acciones'].map((t) => h('th', { text: t })))),
        h('tbody', {}, userRows))),
    );
  }

  // ---------- Router ----------
  async function router() {
    const [, route = '', param] = (location.hash || '#/').slice(1).split('/');
    renderNav();
    try {
      switch (route) {
        case '': return await homeView();
        case 'video': return await videoView(param);
        case 'upload': return await uploadView();
        case 'edit': return await uploadView(param);
        case 'mine': return await mineView();
        case 'login': return authView('login');
        case 'register': return authView('register');
        case 'admin': return await adminView();
        default: return errorView(new Error('Página no encontrada'));
      }
    } catch (err) {
      if (!Api.session.token) renderNav();
      errorView(err);
    }
  }

  window.addEventListener('hashchange', router);

  // Refresca los datos del usuario (rol/suspensión pudieron cambiar) y arranca.
  (async () => {
    if (Api.session.token) {
      try { Api.session.set(null, await Api.get('/api/auth/me')); } catch { Api.session.clear(); }
    }
    router();
  })();
})();
