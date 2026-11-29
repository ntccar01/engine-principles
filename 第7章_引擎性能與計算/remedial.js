/* 第7章補課頁：登入班級＋座號後才能打勾；進度依學生分開存。
   開啟頁面（已登入）與每次打勾都上傳一筆「補課進度」Ch7-RP{n}（score＝完成步數／4），教師在「補課追蹤」頁查看。
   老師指定補課時，登入的學生會看到提醒。 */
window.setupRemedial = function (n) {
  const checks = [...document.querySelectorAll('.step input[type=checkbox]')], t0 = Date.now();
  const main = document.querySelector('main'), h1 = main.querySelector('h1');
  const bar = document.createElement('div'); bar.className = 'stuid'; bar.style.margin = '8px 0';
  const banner = document.createElement('div'); banner.className = 'note'; banner.hidden = true;
  const gate = document.createElement('div'); gate.className = 'card';
  (document.getElementById('rhead') || h1).after(bar, banner, gate);
  const key = s => `ch7review${n}_${s.cls}_${s.seat}`;
  let who = null, sendTimer = null;

  function load() {
    who = Student.get(); let saved = [];
    if (who) { try { saved = JSON.parse(localStorage.getItem(key(who)) || '[]'); } catch (e) { } }
    checks.forEach((c, i) => { c.checked = !!(who && saved[i]); c.disabled = !who; });
    gate.hidden = !!who;
    if (!who) Student.form(gate, () => { load(); send('登入'); }, { title: '補課前先登入：班級＋座號（老師會看到你的補課進度）' });
    update(false); showAssign();
  }
  function update(save = true) {
    const done = checks.filter(c => c.checked).length;
    document.getElementById('progress').style.width = done / 4 * 100 + '%';
    document.getElementById('progressText').textContent = who ? `${Student.label(who)}：已完成 ${done} / 4 步` : '登入後才能記錄進度';
    if (save && who) { try { localStorage.setItem(key(who), JSON.stringify(checks.map(c => c.checked))); } catch (e) { } }
    return done;
  }
  function send(ev) {
    if (!who || !window.Score) return;
    const done = checks.filter(c => c.checked).length;
    Score.submit({ lesson: 'Ch7-RP' + n, title: `補課進度第${n}節（${ev}）`, cls: who.cls, grp: who.grp, seat: who.seat, score: done, total: 4, pct: Math.round(done / 4 * 100),
      sec: Math.round((Date.now() - t0) / 1000), detail: checks.map((c, i) => ({ id: '步驟' + (i + 1), round: '步驟' + (i + 1), got: c.checked ? 1 : 0, of: 1 })), at: new Date().toISOString() }, { noLocal: true });
  }
  function showAssign() {
    banner.hidden = true; if (!who || !window.Score || !Score.getAssign) return;
    Score.getAssign(who.cls).then(a => {
      const mine = (a[n] || []).includes(who.seat);
      if (mine) { banner.hidden = false; banner.innerHTML = `<b>📌 老師指定你完成這份補課</b><p>請照下面 4 個步驟做完，每做完一步就打勾，老師會看到你的進度。</p>`; }
    });
  }
  checks.forEach(c => c.addEventListener('change', () => { update(); clearTimeout(sendTimer); sendTimer = setTimeout(() => send('打勾'), 1200); }));
  Student.badge(bar); Student.onChange(() => load());
  load(); if (who) send('開啟');

  /* 補課影片：links.js 的 video{n} 可放單支網址、陣列，或多集「▶ 標題|網址 ; ▶ 標題|網址」（與第1～6章相同） */
  const L = window.LINKS || {}, box = document.getElementById('video'), raw = L['video' + n], pend = document.getElementById('pend');
  const items = Array.isArray(raw) ? raw : raw ? String(raw).split(/\s*;\s*/) : [];
  const eps = items.map(x => { let t = '', u = ''; if (typeof x === 'object') { t = x.title || ''; u = x.url || ''; } else { const p = x.split('|'); u = p.length > 1 ? p.slice(1).join('|') : p[0]; t = p.length > 1 ? p[0].replace(/^\s*▶\s*/, '').trim() : ''; } const m = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|shorts\/)([\w-]{11})/); return m ? { t, id: m[1] } : null; }).filter(Boolean);
  if (eps.length) {
    if (pend) pend.remove();
    const play = i => { box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + eps[i].id + '?rel=0" title="本節補課影片" allowfullscreen allow="encrypted-media"></iframe>'; document.querySelectorAll('.vtab').forEach((b, j) => b.classList.toggle('on', j === i)); };
    if (eps.length > 1) {
      const nt = document.createElement('p'); nt.className = 'vnote'; nt.textContent = '本節補課影片共 ' + eps.length + ' 集，請依序看完（點下方按鈕切換）。';
      const tb = document.createElement('div'); tb.className = 'vtabs';
      eps.forEach((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'vtab'; b.textContent = e.t || ('第 ' + (i + 1) + ' 集'); b.onclick = () => play(i); tb.append(b); });
      box.before(nt, tb);
    }
    play(0);
  } else box.textContent = '補課影片製作中（待補）——請先打開下方「重點講義」閱讀，再做第 2、3 步';
};
