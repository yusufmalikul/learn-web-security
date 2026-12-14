const $ = (s) => document.querySelector(s);
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
  return e;
};
const LABELS = { lab: 'Lab', read: 'Baca', real: 'Target nyata', review: 'Review', setup: 'Setup' };

let cur, st, active = Number(localStorage.getItem('week')) || 1;

async function api(path, body) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  return r.json();
}

function toast(msg, bad) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toast.id);
  toast.id = setTimeout(() => (t.className = 'toast'), 1800);
}

async function act(path, id, label) {
  const before = st.points;
  st = await api(path, { id });
  const d = st.points - before;
  if (label && d) toast(d > 0 ? `+${d} poin 🎉` : `${d} poin`, d < 0);
  render();
}

const weekItems = (w) => w.days.flatMap((d) => d.items);
const pct = (w) => { const it = weekItems(w); return it.length ? Math.round((it.filter((i) => st.done[i.id]).length / it.length) * 100) : 0; };

function renderHero() {
  $('#points').textContent = st.points;
  $('#lvlNum').textContent = st.level.index;
  $('#lvlName').textContent = st.level.name;
  const n = st.level.next;
  $('#lvlBar').style.width = (n ? ((st.points - st.level.min) / (n.min - st.level.min)) * 100 : 100) + '%';
  $('#lvlNext').textContent = n ? `${n.min - st.points} poin lagi ke ${n.name}` : 'Level maksimal 🏆';
  $('#streak').textContent = st.streak;
  const all = cur.weeks.flatMap(weekItems);
  $('#total').textContent = `${all.filter((i) => st.done[i.id]).length}/${all.length}`;
}

function renderNav() {
  const nav = $('#weeks');
  nav.replaceChildren(...cur.weeks.map((w) => {
    const p = pct(w);
    return h('button', { class: 'wk' + (w.n === active ? ' on' : ''), onclick: () => { active = w.n; localStorage.setItem('week', w.n); render(); scrollTo(0, 0); } },
      h('div', { class: 'ring' + (p === 100 ? ' full' : ''), style: `--p:${p}` }, h('span', {}, p === 100 ? '✓' : p + '%')),
      h('div', {}, h('b', {}, `Minggu ${w.n}`), h('small', {}, w.title)));
  }));
}

function itemRow(it, w) {
  const done = !!st.done[it.id];
  return h('div', { class: 'item' + (done ? ' done' : '') },
    h('button', { class: 'chk', 'aria-label': 'Tandai selesai', 'aria-pressed': done, onclick: () => act('/api/toggle', it.id, true) }),
    h('div', { class: 'txt' }, it.u ? h('a', { href: it.u, target: '_blank', rel: 'noopener' }, it.t, ' ↗') : h('span', { class: 't' }, it.t)),
    it.type === 'lab' && h('button', { class: 'peek' + (st.peeked.includes(it.id) ? ' on' : ''), title: 'Tandai kalau kamu buka solusi. Nanti masuk daftar ulang di Minggu 6.', onclick: () => act('/api/peek', it.id) }, st.peeked.includes(it.id) ? '👀 solusi dibuka' : '👀'),
    h('span', { class: 'tag ' + it.type }, LABELS[it.type]),
    h('span', { class: 'pts' }, `+${it.points}`));
}

function renderWeek() {
  const w = cur.weeks.find((x) => x.n === active);
  const items = weekItems(w), done = items.filter((i) => st.done[i.id]).length;
  const view = $('#view');
  view.replaceChildren(...[
    h('h1', {}, `Minggu ${w.n} — ${w.title}`),
    h('p', { class: 'sub' }, `${done}/${items.length} selesai · bonus minggu +${cur.points.week} poin, bonus hari +${cur.points.day}`),
    w.note && h('div', { class: 'note' }, '⚠️ ' + w.note),
    w.links && h('div', { class: 'links' }, h('b', {}, 'Wordlist lab:'), w.links.map((l) => h('a', { href: l.u, target: '_blank', rel: 'noopener' }, l.t + ' ↗'))),
    w.days.map((d) => {
      if (d.off) return h('div', { class: 'day' }, h('div', { class: 'dh' }, h('b', {}, d.label), h('span', { class: 'badge' }, 'off')), h('div', { class: 'off' }, '😴 Istirahat. Otak butuh waktu untuk menyimpan.'));
      const dn = d.items.filter((i) => st.done[i.id]).length, full = dn === d.items.length;
      const peeked = d.reviewList ? cur.weeks.flatMap(weekItems).filter((i) => st.peeked.includes(i.id)) : null;
      return h('div', { class: 'day' + (full ? ' done' : '') },
        h('div', { class: 'dh' }, h('b', {}, d.label), h('span', { class: 'badge' }, full ? `✓ lengkap +${cur.points.day}` : `${dn}/${d.items.length}`)),
        d.items.map((it) => itemRow(it, w)),
        peeked && h('div', { class: 'rlist' }, h('b', {}, `Daftar ulang (${peeked.length} lab):`),
          peeked.length ? h('ul', {}, peeked.map((i) => h('li', {}, h('a', { href: i.u, target: '_blank', rel: 'noopener' }, i.t)))) : h('div', { class: 'muted' }, 'Belum ada. Tandai 👀 di lab yang kamu buka solusinya.')));
    }),
  ].flat().filter(Boolean));
}

function render() { renderHero(); renderNav(); renderWeek(); }

[cur, st] = await Promise.all([api('/api/curriculum'), api('/api/state')]);
render();
