/* 看時鐘（type: 'clock' 的書）：畫時鐘、出題、老師上課（指針會轉）、轉轉看（自己拖指針）和撥撥看（撥到題目的時間）。
 * 練習題、四個小遊戲、訂正時間都用 game.js 那一套。時間的念法和老師的話在 js/books/math-clock-k2-1.js。
 * 題目的答案寫成 'h:m'（例如 '3:30'）。
 */
(function () {
  const $ = id => document.getElementById(id);
  const ST = window.SHELF.T;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[rnd(0, a.length - 1)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const key = (h, m) => `${h}:${m}`;
  const parse = k => k.split(':').map(Number);
  const pad = m => String(m).padStart(2, '0');
  const wrapH = h => ((h - 1 + 12) % 12) + 1;   // 0 → 12、13 → 1

  /* ---------- 畫時鐘 ----------
   * o.hl：'hour' 或 'min' 讓那根針發亮；o.num：圈起某個數字；o.from：[h, m] 指針從那裡轉過來（動畫）；o.small：選項用的小時鐘 */
  const angles = (h, m) => [(h % 12) * 30 + m * 0.5, m * 6];
  function clockSVG(h, m, o = {}) {
    const [ha, ma] = angles(h, m);
    const [fh, fm] = o.from ? angles(...o.from) : [ha, ma];
    // 從前一個時間轉過來：分針一定往前轉（不會倒著轉一大圈）
    const fma = o.from && fm > ma ? fm - 360 : fm, fha = o.from && fh > ha ? fh - 360 : fh;
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const big = i % 5 === 0, a = i * 6 * Math.PI / 180, r1 = big ? 80 : 84, r2 = 89;
      return `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}" stroke="${big ? '#495057' : '#adb5bd'}" stroke-width="${big ? 3 : 1.5}" stroke-linecap="round"/>`;
    }).join('');
    const nums = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = n * 30 * Math.PI / 180, x = 100 + 66 * Math.sin(a), y = 100 - 66 * Math.cos(a);
      const on = o.num === n;
      return `${on ? `<circle cx="${x}" cy="${y}" r="14" fill="#ffd43b" class="ck-glow"/>` : ''}<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="${on ? 21 : 19}" font-weight="900" fill="${on ? '#d9480f' : '#343a40'}" font-family="Nunito, sans-serif">${n}</text>`;
    }).join('');
    const hand = (cls, a, f, len, w, color, hl) => `<g class="ck-hand ${cls}${hl ? ' hl' : ''}" style="--f:${f}deg;--t:${a}deg;transform:rotate(${a}deg)${o.from ? ';animation:ckTurn 1.4s ease-in-out both' : ''}">
      <line x1="100" y1="${100 + 12}" x2="100" y2="${100 - len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/></g>`;
    return `<svg class="ck${o.small ? ' small' : ''}${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 200 200"${o.id ? ` id="${o.id}"` : ''}>
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="${o.ring || '#ff922b'}" stroke-width="8"/>${ticks}${nums}
      ${hand('ck-h', ha, fha, 44, 9, '#e8590c', o.hl === 'hour')}${hand('ck-m', ma, fma, 72, 6, '#1971c2', o.hl === 'min')}
      <circle cx="100" cy="100" r="7" fill="#343a40"/></svg>`;
  }
  const digital = (h, m, cls = '') => `<span class="ck-dig${cls ? ' ' + cls : ''}"><span>${h}</span><i>:</i><span>${pad(m)}</span></span>`;
  // 3:30 → 3 點半（選項、畫面上的字，小朋友看得懂數字）
  const zhText = (h, m) => (m === 0 ? `${h} 點` : m === 30 ? `${h} 點半` : `${h} 點 ${m} 分`);

  /* ---------- 一本看時鐘的書 → 一個科目 ---------- */
  function clockBook(book) {
    const { say, NUMS, M, T } = book.clock;
    const UNITS = book.units;
    const unitOf = id => UNITS.find(u => u.id === id);
    const sayK = k => say(...parse(k));

    /* ---------- 出題 ---------- */
    let last = '';
    // 容易搞混的答案：差一個小時、半點看錯是哪一點、15／45 弄反、把長針看成幾點
    function others(h, m, u) {
      const set = new Set(), add = (hh, mm) => { if (mm >= 0 && mm < 60 && mm % 5 === 0) set.add(key(wrapH(hh), mm)); };
      add(h + 1, m); add(h - 1, m);
      if (m === 30) add(h + 1, 30);
      if (m !== 0 && m !== 30) add(h, 60 - m);
      add(m === 0 ? 12 : m / 5, (h % 12) * 5);   // 長短針看反
      if (m !== 0) add(h, 0); else add(h, 30);
      u.minutes.forEach(mm => add(h, mm));
      set.delete(key(h, m));
      const out = shuffle([...set]).slice(0, 3);
      while (out.length < 3) { const k = key(rnd(1, 12), pick(u.minutes)); if (k !== key(h, m) && !out.includes(k)) out.push(k); }
      return out;
    }
    function makeQuestion(id) {
      const u = id === 'all' ? pick(UNITS) : unitOf(id);
      let h, m;
      do { h = rnd(1, 12); m = pick(u.minutes); } while (key(h, m) === last);
      last = key(h, m);
      const ans = key(h, m), choices = shuffle([ans, ...others(h, m, u)]), kind = pick(u.kinds);
      if (kind === 'read') {
        return { kind, ans, h, m, choices, cls: 'ck-choices words', big: true, visual: clockSVG(h, m, { cls: 'q' }), text: T.whatTime, say: [T.whatTime] };
      }
      if (kind === 'digital') {
        return { kind, ans, h, m, choices, cls: 'ck-choices', visual: digital(h, m, 'q'), text: T.whichClock, say: [T.whichClock] };
      }
      return { kind, ans, h, m, choices, cls: 'ck-choices', visual: '', qhtml: `<span class="ck-ask">哪一個時鐘是 <b>${zhText(h, m)}</b>？</span>`, text: '', say: [T.findClock, say(h, m)] };
    }
    function label(c, q) {
      const [h, m] = parse(c);
      if (q.kind === 'read') return `<span class="ck-lbl"><b>${h}:${pad(m)}</b><small>${zhText(h, m)}</small></span>`;
      return clockSVG(h, m, { small: true });
    }

    /* ---------- 訂正：先看長針，再看短針，所以是幾點幾分 ---------- */
    function why(h, m) {
      const n = m === 0 ? 12 : m / 5;
      const minSay = m === 0 ? [T.longAt, '十二'] : m === 30 ? [T.halfRule] : [T.longAt, NUMS[n % 12], T.isMin, `${M[m / 5]}分`];
      const minTxt = m === 0 ? '長針指到 12 → 整點' : m === 30 ? '長針指到 6 → 半點' : `長針指到 ${n} → ${m} 分`;
      const hourSay = m === 0 ? [T.shortAt, NUMS[h % 12]] : [T.shortPast, NUMS[h % 12]];
      const hourTxt = m === 0 ? `短針指到 ${h} → ${h} 點` : `短針剛走過 ${h} → ${h} 點`;
      return [
        { html: clockSVG(h, m, { hl: 'min', num: n }), qhtml: `<span class="ck-say">${minTxt}</span>`, say: minSay },
        { html: clockSVG(h, m, { hl: 'hour', num: h }), qhtml: `<span class="ck-say">${hourTxt}</span>`, say: hourSay },
        { html: `<div class="ck-pair">${clockSVG(h, m)}${digital(h, m)}</div>`, qhtml: `<span class="ck-say big">${zhText(h, m)}</span>`, say: [T.so, say(h, m)], done: true },
      ];
    }
    function explainSteps(q) {
      const steps = why(q.h, q.m);
      if (q.kind === 'digital') steps.unshift({ html: digital(q.h, q.m, 'q'), qhtml: `<span class="ck-say">冒號前面是 ${q.h} 點，後面是 ${pad(q.m)} 分</span>`, say: [T.digital] });
      return steps;
    }

    /* ---------- 老師上課：指針會轉 ---------- */
    const step = (h, m, sayList, txt, o = {}) => ({ html: o.html || clockSVG(h, m, o), qhtml: `<span class="ck-say${o.big ? ' big' : ''}">${txt}</span>`, say: sayList, fast: o.fast });
    const turn = (from, h, m, extra = []) => step(h, m, [say(h, m), ...extra], `${zhText(h, m)}`, { from, big: true });
    function lessonSteps(id) {
      const s = [];
      if (id === 'hour' || id === 'all') {
        s.push(step(12, 0, [T.short], '短短的針：時針（幾點）', { hl: 'hour' }));
        s.push(step(12, 0, [T.long], '長長的針：分針（幾分）', { hl: 'min' }));
        s.push(step(3, 0, [T.hourRule], '長針指到 12，短針指到幾，就是幾點', { from: [12, 0], num: 3 }));
        s.push(turn([3, 0], 6, 0), turn([6, 0], 9, 0), turn([9, 0], 7, 0, [T.wake]));
      }
      if (id === 'half' || id === 'all') {
        s.push(step(3, 0, [say(3, 0)], '3 點', { big: true }));
        s.push(step(3, 30, [T.halfRule], '長針指到 6，就是半點', { from: [3, 0], hl: 'min', num: 6 }));
        s.push(step(3, 30, [T.halfHour], '短針走到 3 和 4 的中間', { hl: 'hour' }));
        s.push(step(3, 30, [T.halfWhich, say(3, 30)], '短針剛走過 3 → 3 點半', { hl: 'hour', num: 3 }));
        s.push(turn([3, 30], 6, 30), turn([6, 30], 8, 30, [T.sleep]));
      }
      if (id === 'quarter') {
        s.push(step(3, 15, [T.q15, say(3, 15)], '長針指到 3 → 15 分', { from: [3, 0], hl: 'min', num: 3 }));
        s.push(step(3, 45, [T.q45, say(3, 45)], '長針指到 9 → 45 分', { from: [3, 15], hl: 'min', num: 9 }));
        s.push(turn([3, 45], 5, 15), turn([5, 15], 10, 45));
      }
      if (id === 'five' || id === 'all') {
        s.push(step(3, 5, [T.fiveRule], '長針每走一個數字 = 5 分鐘', { from: [3, 0], hl: 'min', num: 1 }));
        s.push(step(3, 5, [T.countFive], '5、10、15、20…', { hl: 'min' }));
        // 長針一格一格走，一起數：五分、十分…五十五分（再走一格就是下一個整點）
        for (let k = 1; k <= 11; k++) s.push(step(3, k * 5, [`${M[k]}分`], `${k * 5} 分`, { from: [3, (k - 1) * 5], hl: 'min', num: k, fast: true, big: true }));
        s.push(turn([3, 55], 3, 25), turn([3, 25], 4, 40));
      }
      if (id === 'digital') {
        s.push(step(3, 30, [T.digital], '冒號前面是幾點，後面是幾分', { html: `<div class="ck-pair">${digital(3, 30)}</div>` }));
        s.push(step(3, 30, [T.digital30, say(3, 30)], '3:30 → 3 點半', { html: `<div class="ck-pair">${clockSVG(3, 30)}${digital(3, 30)}</div>`, big: true }));
        s.push(step(7, 0, [say(7, 0), T.wake], '7:00 → 7 點', { html: `<div class="ck-pair">${clockSVG(7, 0)}${digital(7, 0)}</div>`, big: true }));
        s.push(step(12, 0, [say(12, 0), T.lunch], '12:00 → 12 點', { html: `<div class="ck-pair">${clockSVG(12, 0)}${digital(12, 0)}</div>`, big: true }));
        s.push(step(8, 30, [say(8, 30), T.sleep], '8:30 → 8 點半', { html: `<div class="ck-pair">${clockSVG(8, 30)}${digital(8, 30)}</div>`, big: true }));
      }
      s[s.length - 1].done = true;
      return s;
    }

    /* ---------- 🕒 轉轉看：自己拖長針，短針跟著走，放開就念出時間；🎯 撥撥看：把時鐘撥到題目的時間 ---------- */
    function dialShow(lv) {
      const u = lv.id === 'all' ? null : unitOf(lv.id);
      const D = dial = { book, total: 3 * 60, goal: null, stars: 0, mins: u ? u.minutes : [0, 30, 15, 45, 5, 10, 20, 25, 35, 40, 50, 55] };
      $('mathMenu').innerHTML = `<div class="ck-dial">
        <div class="ck-goal" id="ckGoal">👆 ${T.dragHint}</div>
        <div class="ck-big" id="ckWrap">${clockSVG(3, 0, { id: 'ckSvg' })}</div>
        <div class="ck-read" id="ckRead"></div>
        <div class="ck-btns"><button class="pill big sb-go" data-ck="game">🎯 撥撥看</button><button class="pill big" data-ck="check" id="ckCheck" hidden>✔ 撥好了</button></div>
        <div class="ck-stars" id="ckStars"></div></div>`;
      dialDraw(false);
      setTimeout(() => dial === D && Voice.speak([T.dragHint]), 300);
    }
    function dialTime() { const h = Math.floor(dial.total / 60) % 12 || 12, m = dial.total % 60; return [h, m]; }
    function dialDraw(read) {
      const [h, m] = dialTime(), [ha, ma] = angles(h, m), svg = $('ckSvg');
      if (!svg) return;
      svg.querySelector('.ck-h').style.transform = `rotate(${ha}deg)`;
      svg.querySelector('.ck-m').style.transform = `rotate(${ma}deg)`;
      $('ckRead').innerHTML = `${digital(h, m)}<span class="ck-say">${zhText(h, m)}</span>`;
      if (read) Voice.speak([say(h, m)]);
    }
    function dialGoal() {
      const D = dial;
      let k;
      do { k = key(rnd(1, 12), pick(D.mins)); } while (k === D.goal);
      D.goal = k;
      const [h, m] = parse(k);
      $('ckGoal').innerHTML = `🎯 ${T.setTo} <b>${zhText(h, m)}</b>`;
      $('ckCheck').hidden = false;
      Voice.speak([T.setTo, say(h, m)]);
    }
    // 拖指針：看手指在時鐘的哪個角度，換成最近的 5 分鐘；越過 12 時，時針跟著進一格或退一格
    let dial = null, dragging = false;
    function dialMove(e) {
      const svg = $('ckSvg');
      if (!svg) return;
      const r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      const deg = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
      const nm = Math.round(deg / 30) * 5 % 60, cm = dial.total % 60;
      let d = nm - cm;
      if (d > 30) d -= 60;
      if (d < -30) d += 60;
      if (!d) return;
      dial.total = (dial.total + d + 720) % 720;
      Sound.play('click');
      dialDraw(false);
    }
    $('mathMenu').addEventListener('pointerdown', e => {
      if (!dial || !$('ckSvg') || !e.target.closest('#ckWrap')) return;
      dragging = true;
      e.preventDefault();
      try { e.target.closest('#ckWrap').setPointerCapture(e.pointerId); } catch (err) { }
      dialMove(e);
    });
    $('mathMenu').addEventListener('pointermove', e => { if (dragging) dialMove(e); });
    const end = () => { if (!dragging) return; dragging = false; dialDraw(true); };
    $('mathMenu').addEventListener('pointerup', end);
    $('mathMenu').addEventListener('pointercancel', end);
    $('mathMenu').addEventListener('click', e => {
      if (!dial || !$('ckSvg')) return;
      const b = e.target.closest('[data-ck]');
      if (!b) return;
      Sound.play('click');
      if (b.dataset.ck === 'game') return dialGoal();
      // 撥好了：對了送一顆星；不對就把指針轉到正確的位置給他看
      const [h, m] = dialTime(), [gh, gm] = parse(dial.goal);
      if (h === gh && m === gm) {
        Sound.play('twinkle');
        dial.stars++;
        $('ckStars').textContent = '⭐'.repeat(dial.stars % 10 || 10);
        $('ckWrap').classList.remove('yay'); void $('ckWrap').offsetWidth; $('ckWrap').classList.add('yay');
        if (dial.stars % 5 === 0 && window.Stickers) Stickers.pop(Stickers.give(`${book.title}・撥撥看`));
        return Voice.speak([T.right], () => setTimeout(() => dial && $('ckSvg') && dialGoal(), 400));
      }
      Sound.play('boing');
      Voice.speak([T.notYet], () => {
        if (!$('ckSvg')) return;
        $('ckWrap').classList.add('show');
        dial.total = (gh % 12) * 60 + gm;
        dialDraw(false);
        Voice.speak([T.look, say(gh, gm)], () => { if ($('ckWrap')) $('ckWrap').classList.remove('show'); });
      });
    });

    /* ---------- 登記成一個科目 ---------- */
    window.MathGame.register({
      id: book.id, route: 'b/' + book.id, home: '#/b/' + book.id, store: [book.id, book.id + '-game'], cardClass: 'sb-card',
      learnName: ST.review, quizName: ST.quiz, menuSay: ST.pick, afterLearn: ['dial', '🕒 下一步：轉轉看'],
      menu: [
        { title: '① 📖 上課', note: '老師教你看時鐘', items: ['learn'] },
        { title: '② 🕒 時鐘', note: '自己轉轉看、撥撥看', items: ['dial'] },
        { title: '③ 🎮 練習小遊戲', note: '看時鐘選答案', items: ['race', 'feed', 'tower', 'frog'] },
        { title: '④ ✏️ 小小考試', note: '考完有訂正', items: ['quiz'] },
      ],
      tiers: [...book.tiers.map((t, k) => ({ id: 't' + k, name: t.name, note: t.note })), { id: 'all', name: '🏆 ' + book.allName, note: book.allNote }],
      levels: [
        ...UNITS.map(u => ({
          id: u.id, tier: 't' + Math.max(0, book.tiers.findIndex(t => u.no >= t.from && u.no <= t.to)), name: `${u.no}・${u.name}`, say: u.name, color: u.color, dark: u.dark,
          showHTML: `<span class="sb-show ck-show">${clockSVG(...u.show, { small: true })}${u.id === 'digital' ? digital(...u.show) : ''}</span>`,
        })),
        { id: 'all', tier: 'all', name: book.allName, say: book.allName, color: book.color, dark: book.dark,
          showHTML: `<span class="sb-show ck-show">${clockSVG(10, 10, { small: true })}</span>` },
      ],
      pace: Object.fromEntries(['all', ...book.tiers.map((t, k) => 't' + k)].map(k => [k, 5000])),
      views: { dial: { name: T.dialName || '轉轉看', icon: '🕒', color: '#ffd8a8', dark: '#e8590c', show: dialShow, say: () => Voice.speak([T.dragHint]) } },
      makeQuestion, lessonSteps, explainSteps, label,
      fixSay: (m, q) => [ST.youPicked, sayK(m.chosen), ST.right, sayK(q.ans), ST.tryIt],
      answerSay: q => [ST.answerIs, sayK(q.ans)],
    });
  }

  window.SHELF.BOOKS.filter(b => b.type === 'clock').forEach(clockBook);
})();
