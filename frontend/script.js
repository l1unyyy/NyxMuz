(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- ДАННЫЕ (чтобы играл реальный звук, добавь треку src: 'audio/file.mp3') ---------- */
const T = [
  { id: 'getting-even', title: 'Getting Even', artist: 'White Lies', album: 'Big TV', dur: 252, art: 'art-one', cover: 'image/cover.jpg' },
  { id: 'blinding-lights', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', dur: 200, art: 'art-two' },
  { id: 'midnight-city', title: 'Midnight City', artist: 'M83', album: "Hurry Up, We're Dreaming", dur: 243, art: 'art-three' },
  { id: 'intro', title: 'Intro', artist: 'The xx', album: 'xx', dur: 127, art: 'art-four' },
  { id: 'nightcall', title: 'Nightcall', artist: 'Kavinsky', album: 'OutRun', dur: 258, art: 'art-five' }
];
const A = [
  { name: 'White Lies', genre: 'Alternative Rock', art: 'artist-one' }, { name: 'The Weeknd', genre: 'R&B / Pop', art: 'artist-two' },
  { name: 'M83', genre: 'Electronic', art: 'artist-three' }, { name: 'The xx', genre: 'Indie', art: 'artist-four' },
  { name: 'Kavinsky', genre: 'Synthwave', art: 'artist-five' }
];
const byId = Object.fromEntries(T.map(t => [t.id, t])), byTitle = Object.fromEntries(T.map(t => [t.title, t]));
const S = { likes: new Set(JSON.parse(store('nm_likes') || '[]')), name: store('nm_name') || 'L1unyyy', auto: store('nm_auto') !== '0', hist: [], q: '' };
const saveLikes = () => store('nm_likes', JSON.stringify([...S.likes]));
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2000); };

/* ---------- ПЛЕЕР ---------- */
const P = { q: T.map(t => t.id), i: 0, playing: false, time: 0, shuffle: false, repeat: 0, vol: .7, muted: false, last: 0, back: [] };
const audio = new Audio(); audio.volume = P.vol;
const cur = () => byId[P.q[P.i]];
const dur = () => (cur().src && audio.duration) || cur().dur;
const btn = l => $(`.player [aria-label="${l}"]`);
const bars = $$('.player__bar'), times = $$('.player__time');
const PLAY = 'M8 5v14l11-7z', PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';

function load(i, play) {
  P.i = i; P.time = 0; const t = cur();
  if (t.src) { audio.src = t.src; } else audio.removeAttribute('src');
  if (!S.hist.includes(t.id)) S.hist.unshift(t.id); S.hist = S.hist.slice(0, 10);
  play ? start() : (P.playing = false, ui());
}
function start() { const t = cur(); if (t.src) audio.play().catch(() => {}); P.last = performance.now(); P.playing = true; ui(); }
function stop() { audio.pause(); P.playing = false; ui(); }
function seek(s) { P.time = s; if (cur().src) audio.currentTime = s; bar(); }
function next(auto) {
  const n = P.q.length; P.back.push(P.i); let i;
  if (P.shuffle && n > 1) { do i = Math.floor(Math.random() * n); while (i === P.i); }
  else { i = P.i + 1; if (i >= n) { if (auto && P.repeat === 0) return load(0, false); i = 0; } }
  load(i, true);
}
function prev() { if (P.time > 3) return seek(0); load(P.back.length ? P.back.pop() : (P.i - 1 + P.q.length) % P.q.length, true); }
function ended() { if (P.repeat === 2) { seek(0); start(); } else if (!S.auto) { load(P.i, false); } else next(true); }
function playList(ids, i) { P.q = ids; P.back = []; load(i, true); }
audio.addEventListener('ended', ended);
setInterval(() => {
  if (!P.playing) return;
  if (cur().src) P.time = audio.currentTime;
  else { const n = performance.now(); P.time += (n - P.last) / 1000; P.last = n; if (P.time >= cur().dur) return ended(); }
  bar();
}, 250);

function bar() { bars[0].style.setProperty('--value', Math.min(100, P.time / dur() * 100) + '%'); times[0].textContent = fmt(P.time); times[1].textContent = fmt(dur()); }
function ui() {
  const t = cur();
  $('.player__title').textContent = t.title; $('.player__artist').textContent = t.artist;
  const c = $('.player__cover'); c.className = 'player__cover ' + (t.cover ? '' : t.art); c.style.backgroundImage = t.cover ? `url(${t.cover})` : '';
  const p = btn('Пауза') || btn('Играть'); p.setAttribute('aria-label', P.playing ? 'Пауза' : 'Играть');
  $('svg path', p).setAttribute('d', P.playing ? PAUSE : PLAY);
  btn('Перемешать').classList.toggle('is-active', P.shuffle);
  const r = btn('Повтор'); r.classList.toggle('is-active', P.repeat > 0); r.dataset.repeat = P.repeat;
  bars[1].style.setProperty('--value', (P.muted ? 0 : P.vol * 100) + '%');
  $$('.track-row').forEach(r => r.classList.toggle('playing', r.dataset.id === t.id));
  likes(); bar(); queue();
}
function likes() {
  $$('.track-row').forEach(r => { const on = S.likes.has(r.dataset.id), b = $('.track-add', r); b.textContent = on ? '♥' : '＋'; b.classList.toggle('liked', on); });
  btn('Нравится').classList.toggle('is-active', S.likes.has(cur().id));
}
function like(id) { S.likes.has(id) ? S.likes.delete(id) : S.likes.add(id); saveLikes(); likes(); if (page === 'favorites') render(); }
function queue() {
  $('#queuePanel').innerHTML = P.q.map((id, i) => `<button class="${i === P.i ? 'cur' : ''}" data-q="${i}"><span>${String(i + 1).padStart(2, '0')}</span><span>${esc(byId[id].title)} — ${esc(byId[id].artist)}</span></button>`).join('');
}
function bindBar(el, cb) {
  const f = e => { const r = el.getBoundingClientRect(); cb(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); f(e); el.onpointermove = f; });
  el.addEventListener('pointerup', () => el.onpointermove = null);
}
bindBar(bars[0], k => seek(k * dur()));
bindBar(bars[1], k => { P.vol = k; P.muted = false; audio.volume = k; ui(); });
btn('Пауза').addEventListener('click', () => P.playing ? stop() : start());
btn('Вперёд').onclick = () => next(false); btn('Назад').onclick = prev;
btn('Перемешать').onclick = () => { P.shuffle = !P.shuffle; ui(); };
btn('Повтор').onclick = () => { P.repeat = (P.repeat + 1) % 3; ui(); };
btn('Нравится').onclick = () => like(cur().id);
btn('Громкость').onclick = () => { P.muted = !P.muted; audio.muted = P.muted; ui(); };
btn('Очередь').onclick = e => { e.stopPropagation(); closeMenus(); const q = $('#queuePanel'); q.hidden = !q.hidden; };

/* ---------- СТРАНИЦЫ ---------- */
const row = (t, i) => `<div class="track-row" data-id="${t.id}"><span class="track-index">${String(i + 1).padStart(2, '0')}</span><div class="track-mini-cover ${t.art}"></div><div class="track-info"><h3>${esc(t.title)}</h3><p>${esc(t.artist)}</p></div><span class="track-album">${esc(t.album)}</span><span class="track-duration">${fmt(t.dur)}</span><button class="track-add" aria-label="В избранное">＋</button></div>`;
const list = ts => ts.length ? `<div class="track-list">${ts.map(row).join('')}</div>` : '';
const head = (t, s) => `<h1 class="page-title">${t}</h1><p class="page-sub">${s}</p>`;
const card = (art, cap, h, p, attr) => `<article class="media-card" ${attr}><div class="album-art ${art}"><span class="art-caption">${cap}</span></div><h3>${h}</h3><p>${p}</p></article>`;
const artistCard = a => `<article class="artist-card"><div class="artist-avatar ${a.art}">${a.name[0]}</div><h3>${esc(a.name)}</h3><p>${a.genre}</p></article>`;
const titles = { home: 'Главная', search: 'Поиск', library: 'Библиотека', music: 'Музыка', favorites: 'Избранное', radio: 'Радио', settings: 'Настройки', profile: 'Профиль', artist: 'Исполнитель' };
let page = 'home', arg = '';

const R = {
  search() {
    const q = S.q.trim().toLowerCase(), ts = T.filter(t => (t.title + t.artist + t.album).toLowerCase().includes(q)), as = A.filter(a => a.name.toLowerCase().includes(q));
    return head('Поиск', q ? `Результаты по запросу «${esc(S.q)}»` : 'Начни вводить название трека или исполнителя') +
      (q && !ts.length && !as.length ? '<div class="empty">Ничего не найдено</div>' : '') +
      (q && as.length ? `<div class="artists-grid" style="margin-bottom:28px">${as.map(artistCard).join('')}</div>` : '') + (q ? list(ts) : list(T));
  },
  library() {
    const h = S.hist.map(id => byId[id]);
    return head('Библиотека', 'Твоя музыка в одном месте') +
      `<div class="media-grid" style="margin-bottom:34px">${card('art-two', 'ИЗБРАННОЕ', 'Избранное', S.likes.size + ' треков', 'data-go="favorites"')}${card('art-three', 'ВСЕ<br>ТРЕКИ', 'Все треки', T.length + ' треков', 'data-go="music"')}${card('art-five', 'NYX<br>RADIO', 'Радио', 'Станции', 'data-go="radio"')}</div>` +
      `<h2 style="font-size:21px">Недавно прослушано</h2>` + (h.length ? list(h) : '<div class="empty">Пока пусто — включи любой трек</div>');
  },
  music() { return head('Музыка', 'Все треки и исполнители') + list(T) + `<div class="section-heading" style="margin-top:38px"><h2>Исполнители</h2></div><div class="artists-grid">${A.map(artistCard).join('')}</div>`; },
  favorites() { const ts = [...S.likes].map(id => byId[id]).filter(Boolean); return head('Избранное', ts.length + ' треков') + (ts.length ? list(ts) : '<div class="empty">Нажми ＋ у трека, чтобы добавить его сюда</div>'); },
  radio() {
    return head('Радио', 'Выбери станцию — музыка заиграет сразу') + `<div class="media-grid">${card('art-one', 'ВСЁ<br>ПОДРЯД', 'Всё подряд', 'Случайный порядок', 'data-radio="all"')}${card('art-two', 'МОЁ<br>ЛЮБИМОЕ', 'Любимое', 'Из избранного', 'data-radio="likes"')}${card('art-five', 'НОЧНОЙ<br>ДРАЙВ', 'Ночной драйв', 'Synthwave & electro', 'data-radio="night"')}</div>`;
  },
  settings() {
    return head('Настройки', 'Сохраняются в браузере') + `<div class="row-set"><span>Автоматически включать следующий трек</span><input type="checkbox" id="setAuto" ${S.auto ? 'checked' : ''}></div><div class="row-set"><span>Очистить избранное</span><button class="btn" id="clearLikes">Очистить</button></div><div class="row-set"><span>Очистить историю прослушивания</span><button class="btn" id="clearHist">Очистить</button></div>`;
  },
  profile() {
    return `<div class="profile-big"><span class="profile-avatar">${esc(S.name[0] || 'L').toUpperCase()}</span><div><h1 class="page-title">${esc(S.name)}</h1><p class="page-sub" style="margin:0">Nyx Muz</p></div></div><div class="stats"><div class="stat"><b>${S.likes.size}</b><span>в избранном</span></div><div class="stat"><b>${S.hist.length}</b><span>недавно слушал</span></div><div class="stat"><b>${T.length}</b><span>треков в каталоге</span></div></div><button class="btn primary" id="renameBtn2">Сменить имя</button>`;
  },
  artist() {
    const a = A.find(x => x.name === arg); if (!a) return '<div class="empty">Исполнитель не найден</div>';
    return `<div class="artist-head"><div class="artist-avatar ${a.art}">${a.name[0]}</div><div><h1 class="page-title">${esc(a.name)}</h1><p class="page-sub">${a.genre}</p><button class="btn primary" data-playartist="${esc(a.name)}">▶ Слушать</button></div></div>` + list(T.filter(t => t.artist === a.name));
  }
};

function render() { if (R[page]) $('#page-' + page).innerHTML = R[page](); decorate(); }
function decorate() { $$('.track-row').forEach(r => { if (!r.dataset.id) r.dataset.id = (byTitle[$('h3', r).textContent] || {}).id; }); ui(); }
function route() {
  const [p, a] = (location.hash.slice(2) || 'home').split('/'); page = titles[p] ? p : 'home'; arg = decodeURIComponent(a || '');
  $$('.page').forEach(s => s.hidden = s.id !== 'page-' + page);
  render(); $('#view').scrollTop = 0; closeMenus();
  const nav = { artist: 'music', profile: '' }[page] ?? page;
  $$('.sidebar [data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === nav));
  const c = page === 'artist' ? [['Artists', '#/music'], [arg, '']] : page === 'home' ? [['Nyx Muz', '#/home']] : [['Nyx Muz', '#/home'], [titles[page], '']];
  $('.topbar__navigation').innerHTML = c.map((x, i) => (i ? '<span class="nav-divider">›</span>' : '') + `<button class="nav-button" data-hash="${x[1]}">${esc(x[0])}</button>`).join('');
}
const go = p => location.hash = '#/' + p;
window.addEventListener('hashchange', route);

/* ---------- ШАПКА, МЕНЮ, ПРОФИЛЬ ---------- */
const nameMap = { 'Главная': 'home', 'Поиск': 'search', 'Библиотека': 'library', 'Музыка': 'music', 'Избранное': 'favorites', 'Радио': 'radio', 'Настройки': 'settings' };
$$('.sidebar button').forEach(b => { const p = nameMap[b.getAttribute('aria-label')]; if (p) { b.dataset.page = p; b.title = b.getAttribute('aria-label'); b.addEventListener('click', () => go(p)); } });
const input = $('.topbar__search input'), clear = $('.search-extra');
$('.topbar__search').addEventListener('submit', e => e.preventDefault());
input.addEventListener('input', () => { S.q = input.value; clear.classList.toggle('show', !!S.q); page === 'search' ? render() : go('search'); });
clear.textContent = '✕'; clear.onclick = () => { input.value = S.q = ''; clear.classList.remove('show'); input.focus(); if (page === 'search') render(); };
function closeMenus() { $$('.menu').forEach(m => m.hidden = true); $('#queuePanel').hidden = true; }
function setName(n) { if (!n || !n.trim()) return; S.name = n.trim().slice(0, 20); store('nm_name', S.name); $('.profile-name').textContent = S.name; $('.profile-avatar').textContent = S.name[0].toUpperCase(); if (page === 'profile') render(); }
function rename() { closeMenus(); setName(prompt('Как тебя называть?', S.name)); }
setName(S.name);
$('#renameBtn').onclick = rename;
$('.action-button[aria-label="Приложения"]').onclick = () => toast('Скоро будет 🙂');
$('.action-button[aria-label="Музыка"]').onclick = () => { P.q = T.map(t => t.id); load(Math.floor(Math.random() * T.length), true); };

/* ---------- КЛИКИ ---------- */
document.addEventListener('click', e => {
  const t = e.target, m = t.closest('[data-menu]');
  if (m) { const el = $('#' + m.dataset.menu), was = el.hidden; closeMenus(); el.hidden = !was; return; }
  if (!t.closest('.menu') && !t.closest('.queue')) closeMenus();
  const q = t.closest('[data-q]'); if (q) return load(+q.dataset.q, true);
  const add = t.closest('.track-add'); if (add) return like(add.closest('.track-row').dataset.id);
  const r = t.closest('.track-row'); if (r) { const ids = $$('.track-row', r.parentElement).map(x => x.dataset.id); return playList(ids, ids.indexOf(r.dataset.id)); }
  const rad = t.closest('[data-radio]');
  if (rad) { const k = rad.dataset.radio; let ids = k === 'likes' ? [...S.likes] : k === 'night' ? ['nightcall', 'midnight-city', 'blinding-lights'] : T.map(x => x.id); if (!ids.length) return toast('В избранном пока пусто'); ids = [...ids].sort(() => Math.random() - .5); return playList(ids, 0); }
  const d = t.closest('[data-go]'); if (d) return go(d.dataset.go);
  const h = t.closest('[data-hash]'); if (h && h.dataset.hash) return location.hash = h.dataset.hash;
  const pa = t.closest('[data-playartist]'); if (pa) { const ids = T.filter(x => x.artist === pa.dataset.playartist).map(x => x.id); return playList(ids, 0); }
  const mc = t.closest('.media-card[data-id]') || (t.closest('.media-card') && !t.closest('.media-card').dataset.go && (byTitle[$('h3', t.closest('.media-card')).textContent] ? t.closest('.media-card') : null));
  if (mc) { const tr = byTitle[$('h3', mc).textContent]; return playList(T.map(x => x.id), T.indexOf(tr)); }
  const ac = t.closest('.artist-card'); if (ac) return go('artist/' + encodeURIComponent($('h3', ac).textContent));
  if (t.closest('.hero-play')) { P.shuffle = true; return playList(T.map(x => x.id), Math.floor(Math.random() * T.length)); }
  if (t.closest('.hero-secondary')) return go('library');
  if (t.closest('.section-more')) return go('music');
  if (t.closest('#renameBtn2')) return rename();
  if (t.closest('#clearLikes')) { S.likes.clear(); saveLikes(); likes(); return toast('Избранное очищено'); }
  if (t.closest('#clearHist')) { S.hist = [P.q[P.i]]; return toast('История очищена'); }
  if (t.closest('.sidebar__logo')) return go('home');
});
document.addEventListener('change', e => { if (e.target.id === 'setAuto') { S.auto = e.target.checked; store('nm_auto', S.auto ? '1' : '0'); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenus();
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); P.playing ? stop() : start(); }
  if (e.key === 'ArrowRight') seek(Math.min(dur(), P.time + 5));
  if (e.key === 'ArrowLeft') seek(Math.max(0, P.time - 5));
  if (e.key.toLowerCase() === 'm') btn('Громкость').click();
});

/* ---------- СТАРТ ---------- */
$$('.track-row').forEach(r => { const t = byTitle[$('h3', r).textContent]; if (t) { r.dataset.id = t.id; $('.track-duration', r).textContent = fmt(t.dur); } });
load(0, false); route();
})();
