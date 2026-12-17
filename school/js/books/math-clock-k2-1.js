/* 🕒 看時鐘・大班上學期（數學）：學校正在教看時鐘、看手錶。
 * 由淺到深：整點 → 半點 → 15 分和 45 分 → 5 分鐘 → 數字錶，最後總複習。題目、教學、轉轉看在 js/clock.js。
 * 每一關：minutes＝這一關會出現的「分」，kinds＝題目的種類
 *   read：看時鐘選時間　find：聽時間選時鐘　digital：看數字錶選時鐘
 * 時間的念法照台灣的說法：兩點、三點半、三點十五分、三點五分。
 */
(function () {
  const H = ['', '一', '兩', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  const M = ['', '五', '十', '十五', '二十', '二十五', '三十', '三十五', '四十', '四十五', '五十', '五十五'];
  // 3:00 → 三點、3:30 → 三點半、3:15 → 三點十五分
  const say = (h, m) => (m === 0 ? `${H[h]}點` : m === 30 ? `${H[h]}點半` : `${H[h]}點${M[m / 5]}分`);

  // 老師會說的話（中文用老師的聲音錄好）
  const T = {
    short: '短短的針是時針，告訴我們幾點', long: '長長的針是分針，告訴我們幾分',
    hourRule: '長針指到十二，短針指到幾，就是幾點', halfRule: '長針指到六，就是半點',
    halfHour: '半點的時候，短針會走到兩個數字的中間', halfWhich: '短針剛走過哪個數字，就是幾點半',
    q15: '長針指到三，是十五分', q45: '長針指到九，是四十五分',
    fiveRule: '長針每走一個數字，就是五分鐘', countFive: '我們一起五分、五分地數',
    digital: '數字錶上面，冒號前面是幾點，後面是幾分', digital30: '冒號後面是三十，就是半點',
    whatTime: '現在幾點？', findClock: '哪一個時鐘是', whichClock: '哪一個時鐘和數字錶一樣？',
    longAt: '長針指到', shortAt: '短針指到', shortPast: '短針剛走過', so: '所以是', isMin: '是',
    dragHint: '拖拖看長長的針，時鐘會告訴你幾點', setTo: '把時鐘撥到', checkIt: '撥好了，按打勾',
    right: '對了！好棒！', notYet: '還差一點，我們來看看', look: '看，這樣才對',
    zero: '十二', nums: '一 二 三 四 五 六 七 八 九 十 十一 十二',
    wake: '早上七點，起床囉！', lunch: '中午十二點，吃午餐。', sleep: '晚上八點半，刷牙睡覺。',
    clockName: '看時鐘', dialName: '轉轉看',
  };
  // 指到第幾個數字：1～12 的念法（教學數 5 分時要念「五、十、十五…」）
  const NUMS = ['十二', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'];

  window.SHELF.addBook({
    id: 'math-clock-k2-1', subject: 'math', type: 'clock', grade: '大班', term: '上學期',
    title: '看時鐘', icon: '🕒', color: '#ffa94d', dark: '#d9480f', unitWord: '關',
    allName: '總複習', allNote: '全部的時間一起考',
    tiers: [
      { name: '🌱 認識時鐘', note: '整點、半點', from: 1, to: 2 },
      { name: '🌿 看分鐘', note: '15 分、45 分、5 分鐘', from: 3, to: 4 },
      { name: '⌚ 數字錶', note: '數字錶和時鐘配對', from: 5, to: 5 },
    ],
    units: [
      { id: 'hour', no: 1, name: '整點', color: '#ff922b', dark: '#d9480f', minutes: [0], kinds: ['read', 'find'], show: [3, 0] },
      { id: 'half', no: 2, name: '半點', color: '#fab005', dark: '#e67700', minutes: [30, 30, 0], kinds: ['read', 'find'], show: [3, 30] },
      { id: 'quarter', no: 3, name: '15 分和 45 分', color: '#51cf66', dark: '#2b8a3e', minutes: [15, 45, 15, 45, 30], kinds: ['read', 'find'], show: [3, 15] },
      { id: 'five', no: 4, name: '5 分鐘', color: '#22b8cf', dark: '#0c8599', minutes: [5, 10, 20, 25, 35, 40, 50, 55, 15, 45], kinds: ['read', 'find'], show: [3, 25] },
      { id: 'digital', no: 5, name: '數字錶', color: '#845ef7', dark: '#5f3dc4', minutes: [0, 30, 15, 45, 30], kinds: ['digital'], show: [3, 30] },
    ],
    clock: { H, M, NUMS, say, T },
    // 給 tools/phrases.js：一點～十二點、每 5 分鐘的念法，和老師的話
    phrases() {
      const out = [...Object.values(T).filter(t => !t.includes(' ')), ...NUMS];
      for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += 5) out.push(say(h, m));
      for (let m = 5; m < 60; m += 5) out.push(`${M[m / 5]}分`);
      return out;
    },
  });
})();
