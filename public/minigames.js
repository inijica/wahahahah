/* ================= 小游戏系统：叠石归元（内功）/ 踏云落渊（轻功）/ 铁山横冲（外功）/ 对影试招（招式） ================= */
/* 加载顺序：位于 skillcards.js 后、game.js 前；运行期访问 player / storyFlags / TRAINING_ACTIVITY / getSkillDifficulty 等全局符号 */

/* 叠石归元：11×16 异形奇石棋盘（宽 352px） */
const MG_TETRIS_COLS = 11;
const MG_TETRIS_ROWS = 16;
const MG_TETRIS_CELL = 32;
const MG_TETRIS_W = MG_TETRIS_COLS * MG_TETRIS_CELL; // 352
const MG_TETRIS_H = MG_TETRIS_ROWS * MG_TETRIS_CELL; // 512

/* 踏云落渊 / 铁山横冲 / 对影试招 统一宽画布 450×520 */
const MG_BASE_SCORE_MULT = 1.15;             // 4 个小游戏基础积分统一提升 15%
const MG_SHAFT_W = 450;
const MG_SHAFT_H = 572; // 延长 10%（520 → 572）以降低坠渊与压顶难度
const MG_SHAFT_CEILING_H = 26;
const MG_SHAFT_BASE_SCROLL_PX = 42;
const MG_SHAFT_BASE_JUMP_VY = -360 * Math.sqrt(1.35); // 基础跳跃高度 +35%
const MG_SHAFT_QI_INTERVAL = 3.5;
const MG_SHAFT_QI_SCORE_BASE = 5 * MG_BASE_SCORE_MULT;
const MG_SHAFT_ARROW_BASE_INTERVAL = 5.0;
const MG_SHAFT_ARROW_BASE_CROSS_SEC = 3.0;
const MG_SHAFT_ARROW_DEBUFF_SEC = 2.0;
const MG_SHAFT_ARROW_SLOW_MULT = 0.65;        // 移速降低 35%
const MG_SHAFT_ARROW_JUMP_HEIGHT_MULT = 0.65; // 跳跃能力降低 35%
const MG_SHAFT_PLAYER_W = 22 * 0.8;           // 人物瘦身 20%（17.6）
const MG_SHAFT_PLAYER_H = 26;

/* 铁山横冲（外功：蓄力撞阵，一穿多破桩 / 借石弹射 / 钟鸣震场 / 金刚霸体） */
const MG_WF_W = 450;
const MG_WF_H = 520;
const MG_WF_ARENA_L = 16;
const MG_WF_ARENA_R = MG_WF_W - 16;
const MG_WF_ARENA_T = 58;
const MG_WF_ARENA_B = MG_WF_H - 16;
const MG_WF_PLAYER_R = 14;
const MG_WF_MIN_SPEED = 460;
const MG_WF_MAX_SPEED = 920;
const MG_WF_CHARGE_TIME = 0.56;
const MG_WF_READY_SPEED = 120;
const MG_WF_BRAKE_SPEED = 220;
const MG_WF_LOW_CHARGE_CUTOFF = 0.45;   // 中高蓄力分界线（>= 0.45 保持原有冲撞强度不变）
const MG_WF_EMPTY_DASH_PENALTY = 5;     // 空撞未中扣除 5% 护体气力
const MG_WF_VAJRA_DUR = 5.0;
const MG_WF_VAJRA_SCORE_MULT = 1.25;    // 金刚霸体积分加成 25%（×1.25）
const MG_WF_BELL_RADIUS = 116 * 0.7; // 古铜钟音浪半径减少 30%（81.2）
const MG_WF_SCORE_MULT = 0.25 * MG_BASE_SCORE_MULT; // 基础积分倍率（原 0.25 提升 15%）
const MG_WF_QI_GAIN_MULT = 0.25 * 1.15 * 0.8; // 金刚劲获取倍率（降低 20% → 0.23）
const MG_WF_HEAL_MULT = 0.65 * 1.25;    // 护体气力恢复倍率（0.8125）
const MG_WF_SPIKE_BASE_INTERVAL = 6.0;  // 铁蒺藜基础每 6 秒随机生成 1 个（不自动补齐、无数量上限）
const MG_WF_SPIKE_RATE_PER_SEC = 0.025; // 每秒提升 2.5% 生成速度
const MG_WF_SPIKE_MAX_RATE = 2.5;       // 生成速度上限 250%
const MG_WF_TARGETS = {
  wood:  { name: '木人桩', r: 17, hp: 1, score: 1.4 * 0.95 * 0.80, hitScore: 0,                 qi: 13, heal: 2.3, color: '#9c7144' },
  stone: { name: '青石锁', r: 21, hp: 2, score: 3.4 * 0.90 * 0.80, hitScore: 0.5 * 0.90 * 0.80, qi: 22, heal: 4.2, color: '#6b7e78' },
  bell:  { name: '古铜钟', r: 20, hp: 1, score: 2.6,               hitScore: 0,                 qi: 26, heal: 4.6, color: '#cfa34b' },
  iron:  { name: '玄铁碑', r: 24, hp: 3, score: 7.0 * 0.80 * 0.80, hitScore: 0.8 * 0.80 * 0.80, qi: 36, heal: 7.5, color: '#455057' },
  spike: { name: '铁蒺藜', r: 16, hp: 1, score: 5.0 * 0.80 * 0.70, hitScore: 0,                 qi: 18, heal: 6.0, color: '#a83c32' }
};

/* 对影试招（招式：1v1 躲红区抓破绽，不能回血，连势不封顶，攻速上限每秒最多 3 刀） */
const MG_INK_W = 450;
const MG_INK_H = 520;
const MG_INK_MAX_FOCUS = 4;
const MG_DUEL_ARENA_PAD = 20;
const MG_DUEL_ARENA_TOP = 64;
const MG_DUEL_PLAYER_R = 13;
const MG_DUEL_BOSS_R = 22;
const MG_DUEL_PLAYER_SPEED = 205;
const MG_DUEL_ATTACK_CD = 1 / 3;          // 攻速上限：每秒最多 3 刀
const MG_DUEL_ATTACK_RANGE = 76;          // 近身自动出招半径
const MG_DUEL_DASH_DIST = 112;
const MG_DUEL_DASH_DUR = 0.16;
const MG_DUEL_DASH_IFRAMES = 0.16;        // 闪避无敌帧（完整覆盖 0.16s 冲刺位移，避免按出闪避掉血）
const MG_DUEL_INSIGHT_WINDOW = 0.15;      // 识破触发窗口 0.15 秒
const MG_DUEL_CHAIN_INSIGHT_WINDOW = 0.10; // 连按闪避时，第二次闪避识破窗口收紧至 0.10 秒
const MG_DUEL_DASH_CHAIN_WINDOW = 0.75;   // 0.75 秒内连续闪避视作连按闪避
const MG_DUEL_DASH_CD = 1.15 / 1.25;      // 闪避恢复速度加快 25%（每层约 0.92 秒）
const MG_DUEL_DASH_MAX_CHARGES = 2;       // 闪避上限 2 次
const MG_DUEL_INSIGHT_DUR = 2.0;          // 极限闪避「识破」持续 2 秒
const MG_DUEL_INSIGHT_MULT = 1.5;         // 「识破」期间积分获取 +50%
const MG_DUEL_STAGGER_DUR = 2.0;          // 「门户大开」硬直持续 2 秒
const MG_DUEL_BASE_POSTURE = 100;         // 初始架势条上限（每次破防递增，绝不回血）

/* 叠石归元六脉灵色（碧玉 / 鎏金 / 朱砂 / 靛蓝 / 玄墨 / 素白，纯随机发色以增加同脉共振难度） */
const MG_STONE_ELEMENTS = {
  jade:     { color: '#176b66', border: '#0b3d3a', glow: '#7cf2e6' },
  gold:     { color: '#dfb24f', border: '#7d5c16', glow: '#fff0b8' },
  crimson:  { color: '#cc5849', border: '#6e2319', glow: '#ffb3a7' },
  indigo:   { color: '#466fa8', border: '#20395c', glow: '#a8cbff' },
  obsidian: { color: '#202529', border: '#090c0e', glow: '#8a96a3' },
  white:    { color: '#f4f7f5', border: '#6b8279', glow: '#ffffff' }
};
const MG_ELEM_KEYS = Object.keys(MG_STONE_ELEMENTS);
const MG_MIXED_RATE = 0.30;
/* 精选双色混拼雅配（太极黑白 / 金镶玉 / 朱雀赤金 / 青花瓷韵 / 墨染丹砂 / 冰玉连璧 / 玄金重曜 / 沧溟翠渊 / 霜华点绛） */
const MG_MIXED_PAIRS = [
  ['obsidian', 'white'],
  ['jade', 'gold'],
  ['crimson', 'gold'],
  ['indigo', 'white'],
  ['obsidian', 'crimson'],
  ['jade', 'white'],
  ['obsidian', 'gold'],
  ['indigo', 'jade'],
  ['crimson', 'white']
];
const MG_MIXED_PATTERNS = {
  B2:  [[0, 1]],
  B3I: [[0, 1, 0], [0, 0, 1]],
  B3L: [[0, 1, 0], [1, 0, 0]],
  B4I: [[0, 1, 1, 0], [0, 0, 1, 1]],
  B4O: [[0, 1, 1, 0], [0, 0, 1, 1], [0, 1, 0, 1]],
  B4L: [[1, 0, 0, 0], [0, 0, 1, 1]],
  B4J: [[1, 0, 0, 0], [1, 1, 0, 0]],
  B4T: [[1, 0, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1]]
};

/* 叠石归元奇石形状（2/3/4格混合，含山字形四格奇石） */
const MG_STONE_SHAPES = {
  B2:  { cells: [[0,0],[1,0]], size: 2 },
  B3I: { cells: [[0,1],[1,1],[2,1]], size: 3 },
  B3L: { cells: [[0,0],[0,1],[1,1]], size: 2 },
  B4I: { cells: [[0,1],[1,1],[2,1],[3,1]], size: 4 },
  B4O: { cells: [[0,0],[1,0],[0,1],[1,1]], size: 2 },
  B4L: { cells: [[0,0],[0,1],[1,1],[2,1]], size: 3 },
  B4J: { cells: [[2,0],[0,1],[1,1],[2,1]], size: 3 },
  B4T: { cells: [[1,0],[0,1],[1,1],[2,1]], size: 3 }
};
const MG_PIECE_KEYS = Object.keys(MG_STONE_SHAPES);

const minigame = {
  activeGame: 'tetris', // 'tetris' | 'shaft' | 'waterfall' | 'inkslash'
  state: 'TITLE_MENU',  // 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER'
  soundEnabled: false,  // 默认关闭音效
  rafId: 0,
  lastFrameAt: 0,
  elapsedSec: 0,
  score: 0,
  difficulty: 1.0,
  baseSpeed: 2.0,
  targetSkillId: '',
  targetSkillName: '',
  targetSkillCat: '内功',
  expPerSecSnapshot: 0,
  keys: { left: false, right: false, up: false, down: false, charge: false },
  tetris: null,
  shaft: null,
  waterfall: null,
  inkslash: null,
  audioCtx: null,
  bound: false
};

/* ---------- 轻量 Web Audio 合成音效 ---------- */
function mgPlayTone(freq, duration = 0.07, type = 'triangle', gainVal = 0.06, slideTo = null) {
  if (!minigame.soundEnabled) return;
  if (typeof window === 'undefined') return;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  try {
    if (!minigame.audioCtx) minigame.audioCtx = new AudioCtor();
    const ctx = minigame.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo && slideTo > 0) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (e) {}
}

/* ---------- 对应修炼武功与难度/经验查询 ---------- */
function mgGetCategoryForGame(gameKey = minigame.activeGame) {
  if (gameKey === 'shaft') return '轻功';
  if (gameKey === 'waterfall') return '外功';
  if (gameKey === 'inkslash') return '招式';
  return '内功';
}

function mgGetGameDisplayName(gameKey = minigame.activeGame) {
  if (gameKey === 'shaft') return '踏云落渊';
  if (gameKey === 'waterfall') return '铁山横冲';
  if (gameKey === 'inkslash') return '对影试招';
  return '叠石归元';
}

function mgGetSelectedSkill(gameKey = minigame.activeGame) {
  if (typeof player === 'undefined' || !player) return null;
  const cat = mgGetCategoryForGame(gameKey);
  const selId = (player.trainingSelections || {})[cat];
  if (!selId) return null;
  const skills = Array.isArray(player.skills) ? player.skills : [];
  return skills.find(s => s && s.id === selId && (typeof skillMatchesCategory !== 'function' || skillMatchesCategory(s, cat))) || null;
}

function mgGetSkillDifficulty(skill) {
  if (!skill) return 1.0;
  if (typeof getSkillDifficulty === 'function') {
    const d = Number(getSkillDifficulty(skill));
    if (Number.isFinite(d) && d > 0) return d;
  }
  return 1.0;
}

function mgGetBaseSpeed(gameKey, difficulty) {
  const d = Number.isFinite(Number(difficulty)) && Number(difficulty) > 0 ? Number(difficulty) : 1.0;
  if (gameKey === 'tetris') return (1 + d / 1.5) * 0.8; // 叠石归元：下坠速度 = (基础系数 1 + 武功难度系数 / 1.5) × 0.8
  if (gameKey === 'waterfall') return 0.9 + d * 0.5;    // 铁山横冲：基础强度 = 0.9 + 难度系数 × 50%
  return 1 + d * 0.5;                                   // 踏云落渊 / 对影试招：基础速度 = 1 + 难度系数 × 50%
}

function mgGetSkillExpPerSec(skill, cat) {
  if (!skill || typeof getSkillTrainingExpPerMinute !== 'function') return 0;
  let inter = 25;
  const inCapital = typeof storyFlags !== 'undefined' && !!storyFlags.arrivedCapital;
  const curAct = typeof TRAINING_ACTIVITY !== 'undefined' && player ? TRAINING_ACTIVITY[player.trainingActivity] : null;
  if (curAct && curAct.cat === cat) {
    inter = Number(player.trainingInteractionEfficiency) || curAct.interactionEfficiency || 25;
  } else if (typeof TRAINING_ACTIVITY !== 'undefined') {
    if (cat === '内功') {
      inter = inCapital ? TRAINING_ACTIVITY.capitalInternal.interactionEfficiency : TRAINING_ACTIVITY.internal.interactionEfficiency;
    } else if (cat === '轻功') {
      inter = inCapital ? TRAINING_ACTIVITY.waterPlum.interactionEfficiency : TRAINING_ACTIVITY.plum.interactionEfficiency;
    } else if (cat === '外功') {
      inter = inCapital ? TRAINING_ACTIVITY.stoneLock.interactionEfficiency : TRAINING_ACTIVITY.external.interactionEfficiency;
    } else if (cat === '招式') {
      inter = inCapital ? TRAINING_ACTIVITY.sparPractice.interactionEfficiency : TRAINING_ACTIVITY.dummy.interactionEfficiency;
    }
  }
  const perMin = getSkillTrainingExpPerMinute(skill, inter, player ? player.trainingOtherBonus : 1);
  return Math.max(0, perMin / 60);
}

function mgGetScoreRate(elapsedSec = minigame.elapsedSec) {
  const t = Math.max(0, Number(elapsedSec) || 0);
  const baseRate = 0.10;
  const r10 = baseRate * 0.65; // 10倍后降低 35%
  const r25 = baseRate * 0.30; // 25倍后再降 35%（原速 30%）
  const r50 = baseRate * 0.10; // 50倍后原速 10%
  const t10 = 9 / baseRate;                    // 90s 到达 10x
  const t25 = t10 + 15 / r10;                  // ~320.77s 到达 25x
  const t50 = t25 + 25 / r25;                  // ~1154.10s 到达 50x
  if (t <= t10) return 1 + baseRate * t;
  if (t <= t25) return 10 + r10 * (t - t10);
  if (t <= t50) return 25 + r25 * (t - t25);
  return 50 + r50 * (t - t50);
}

function mgGetLineClearCombo(lines) {
  const n = Math.max(1, Math.floor(Number(lines) || 1));
  return Math.pow(1.5, n - 1);
}

function mgGetTetrisFlowMult(streak) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return 1 + Math.max(0, s - 1) * 0.30;
}

function mgCalcLineClearScore(lines, elapsedSec = minigame.elapsedSec) {
  const n = Math.max(0, Math.floor(Number(lines) || 0));
  if (n <= 0) return 0;
  return n * 10 * MG_BASE_SCORE_MULT * mgGetScoreRate(elapsedSec) * mgGetLineClearCombo(n);
}

function mgGetInkStreakMult(streak) {
  /* 连势不封顶：每叠 1 连额外 +10% 积分 */
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return 1 + Math.max(0, s - 1) * 0.10;
}

function mgGetSpeedTimeMult(elapsedSec = minigame.elapsedSec, gameKey = minigame.activeGame) {
  const perSec = gameKey === 'waterfall' ? 0.02 : (gameKey === 'inkslash' ? 0.012 : 0.015);
  return 1 + perSec * Math.max(0, Number(elapsedSec) || 0);
}

function mgGetEffectiveSpeed(elapsedSec = minigame.elapsedSec) {
  return minigame.baseSpeed * mgGetSpeedTimeMult(elapsedSec, minigame.activeGame);
}

function mgRefreshSkillContext() {
  const cat = mgGetCategoryForGame(minigame.activeGame);
  const skill = mgGetSelectedSkill(minigame.activeGame);
  const diff = mgGetSkillDifficulty(skill);
  const baseSpd = mgGetBaseSpeed(minigame.activeGame, diff);
  minigame.targetSkillCat = cat;
  minigame.targetSkillId = skill ? skill.id : '';
  minigame.targetSkillName = skill ? `${skill.name}（${skill.level}重）` : '';
  minigame.difficulty = diff;
  minigame.baseSpeed = baseSpd;
  minigame.expPerSecSnapshot = mgGetSkillExpPerSec(skill, cat);
}

/* ============================================================================
   1. 叠石归元（内功）
   ============================================================================ */
function mgShuffleList(arr) {
  const bag = arr.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = bag[i];
    bag[i] = bag[j];
    bag[j] = t;
  }
  return bag;
}

function mgShuffleBag() {
  return mgShuffleList(MG_PIECE_KEYS);
}

function mgPullPieceKey(ts) {
  if (!ts.bag.length) ts.bag = mgShuffleBag();
  return ts.bag.pop();
}

function mgPullElemKey() {
  return MG_ELEM_KEYS[Math.floor(Math.random() * MG_ELEM_KEYS.length)];
}

function mgBuildMixedCellElems(key, cellCount) {
  const basePair = MG_MIXED_PAIRS[Math.floor(Math.random() * MG_MIXED_PAIRS.length)];
  const pair = Math.random() < 0.5 ? basePair : [basePair[1], basePair[0]];
  const list = MG_MIXED_PATTERNS[key];
  if (list && list.length) {
    const pat = list[Math.floor(Math.random() * list.length)];
    if (pat.length === cellCount) {
      return pat.map(idx => pair[idx]);
    }
  }
  const res = [];
  for (let i = 0; i < cellCount; i++) res.push(pair[i % 2]);
  return res;
}

function mgPullNextSpec(ts) {
  const key = mgPullPieceKey(ts);
  const def = MG_STONE_SHAPES[key];
  const cellCount = def ? def.cells.length : 4;
  const mixed = Math.random() < MG_MIXED_RATE;
  let elem = mgPullElemKey();
  let cellElems;
  if (mixed) {
    cellElems = mgBuildMixedCellElems(key, cellCount);
    elem = cellElems[0];
  } else {
    cellElems = new Array(cellCount).fill(elem);
  }
  ts.crackedCounter = (ts.crackedCounter || 0) - 1;
  let cracked = false;
  if (ts.crackedCounter <= 0) {
    cracked = true;
    ts.crackedCounter = 4 + (Math.random() < 0.5 ? 1 : 0);
  }
  return { key, elem, cellElems, mixed, cracked };
}

function mgCreatePiece(spec) {
  const key = typeof spec === 'string' ? spec : spec.key;
  const elem = (spec && spec.elem && MG_STONE_ELEMENTS[spec.elem]) ? spec.elem : 'jade';
  const cracked = !!(spec && spec.cracked);
  const def = MG_STONE_SHAPES[key];
  const pal = MG_STONE_ELEMENTS[elem];
  const cellElems = (spec && Array.isArray(spec.cellElems) && spec.cellElems.length === def.cells.length)
    ? spec.cellElems.slice()
    : def.cells.map(() => elem);
  let minY = 9;
  def.cells.forEach(([, y]) => { if (y < minY) minY = y; });
  return {
    key,
    elem,
    cellElems,
    mixed: !!(spec && spec.mixed),
    cracked,
    color: pal.color,
    border: pal.border,
    size: def.size,
    cells: def.cells.map(([x, y]) => [x, y]),
    x: Math.floor((MG_TETRIS_COLS - def.size) / 2),
    y: -minY
  };
}

function mgInitTetris() {
  const board = [];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    board.push(new Array(MG_TETRIS_COLS).fill(null));
  }
  const ts = {
    board,
    bag: mgShuffleBag(),
    crackedCounter: 3,
    current: null,
    nextSpec: null,
    dropAccum: 0,
    lockTimer: 0,
    lockMoves: 0,
    moveHoldTimer: 0,
    moveHoldDir: 0,
    linesCleared: 0,
    flowStreak: 0,
    resonanceCount: 0,
    bursts: [],
    flashTimer: 0,
    popupText: '',
    popupTimer: 0
  };
  ts.nextSpec = mgPullNextSpec(ts);
  minigame.tetris = ts;
  mgSpawnTetrisPiece();
}

function mgTetrisCollides(board, cells, px, py) {
  for (let i = 0; i < cells.length; i++) {
    const cx = px + cells[i][0];
    const cy = py + cells[i][1];
    if (cx < 0 || cx >= MG_TETRIS_COLS || cy >= MG_TETRIS_ROWS) return true;
    if (cy >= 0 && board[cy][cx]) return true;
  }
  return false;
}

function mgSpawnTetrisPiece() {
  const ts = minigame.tetris;
  if (!ts) return false;
  const spec = ts.nextSpec || mgPullNextSpec(ts);
  ts.nextSpec = mgPullNextSpec(ts);
  const piece = mgCreatePiece(spec);
  ts.current = piece;
  ts.dropAccum = 0;
  ts.lockTimer = 0;
  ts.lockMoves = 0;
  mgRenderNextCanvas();
  if (mgTetrisCollides(ts.board, piece.cells, piece.x, piece.y)) {
    return false;
  }
  return true;
}

function mgTetrisMove(dx, dy) {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return false;
  const p = ts.current;
  if (!mgTetrisCollides(ts.board, p.cells, p.x + dx, p.y + dy)) {
    p.x += dx;
    p.y += dy;
    if (dx !== 0 && ts.lockTimer > 0 && ts.lockMoves < 8) {
      ts.lockTimer = 0;
      ts.lockMoves++;
    }
    if (dx !== 0) mgPlayTone(260, 0.035, 'triangle', 0.03);
    return true;
  }
  return false;
}

function mgTetrisRotate() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return false;
  const p = ts.current;
  const rotated = p.cells.map(([x, y]) => [p.size - 1 - y, x]);
  const kicks = [0, -1, 1, -2, 2];
  for (let i = 0; i < kicks.length; i++) {
    const kx = kicks[i];
    if (!mgTetrisCollides(ts.board, rotated, p.x + kx, p.y)) {
      p.cells = rotated;
      p.x += kx;
      if (ts.lockTimer > 0 && ts.lockMoves < 8) {
        ts.lockTimer = 0;
        ts.lockMoves++;
      }
      mgPlayTone(360, 0.045, 'sine', 0.04, 440);
      return true;
    }
    if (!mgTetrisCollides(ts.board, rotated, p.x + kx, p.y - 1)) {
      p.cells = rotated;
      p.x += kx;
      p.y -= 1;
      if (ts.lockTimer > 0 && ts.lockMoves < 8) {
        ts.lockTimer = 0;
        ts.lockMoves++;
      }
      mgPlayTone(360, 0.045, 'sine', 0.04, 440);
      return true;
    }
  }
  return false;
}

function mgTetrisFindResonance(board) {
  const visited = [];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) visited.push(new Array(MG_TETRIS_COLS).fill(false));
  const toClear = [];
  let groups = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = board[r][c];
      if (!cell || !cell.elem || visited[r][c]) continue;
      const elem = cell.elem;
      const queue = [[r, c]];
      const comp = [];
      visited[r][c] = true;
      while (queue.length) {
        const [cr, cc] = queue.pop();
        comp.push([cr, cc]);
        for (let d = 0; d < 4; d++) {
          const nr = cr + dirs[d][0];
          const nc = cc + dirs[d][1];
          if (nr >= 0 && nr < MG_TETRIS_ROWS && nc >= 0 && nc < MG_TETRIS_COLS && !visited[nr][nc]) {
            const nb = board[nr][nc];
            if (nb && nb.elem === elem) {
              visited[nr][nc] = true;
              queue.push([nr, nc]);
            }
          }
        }
      }
      if (comp.length >= 16) {
        groups++;
        for (let i = 0; i < comp.length; i++) toClear.push(comp[i]);
      }
    }
  }
  return { cells: toClear, groups };
}

function mgTetrisCrumbleSand(ts, placedSet, triggeredByClear) {
  const board = ts.board;
  let moved = 0;
  for (let r = MG_TETRIS_ROWS - 2; r >= 0; r--) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = board[r][c];
      if (!cell || !cell.cracked) continue;
      const pressedFromAbove = placedSet && r > 0 && placedSet.has(`${r - 1},${c}`);
      const isJustPlaced = placedSet && placedSet.has(`${r},${c}`);
      if (!triggeredByClear && (!pressedFromAbove || isJustPlaced)) continue;
      if (board[r + 1][c] !== null) continue;
      let nr = r;
      while (nr + 1 < MG_TETRIS_ROWS && board[nr + 1][c] === null) nr++;
      if (nr > r) {
        board[nr][c] = {
          elem: cell.elem,
          color: cell.color,
          border: cell.border,
          cracked: false,
          sand: true
        };
        board[r][c] = null;
        ts.bursts.push({ c, r: nr, color: '#e5d4a8', life: 0.34, maxLife: 0.34, kind: 'sand' });
        moved++;
      }
    }
  }
  return moved;
}

function mgTetrisLockAndClear() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  const p = ts.current;
  let overflowTop = false;
  const placedSet = new Set();
  for (let i = 0; i < p.cells.length; i++) {
    const cx = p.x + p.cells[i][0];
    const cy = p.y + p.cells[i][1];
    if (cy < 0) {
      overflowTop = true;
    } else if (cy < MG_TETRIS_ROWS && cx >= 0 && cx < MG_TETRIS_COLS) {
      const cellElem = (p.cellElems && p.cellElems[i] && MG_STONE_ELEMENTS[p.cellElems[i]]) ? p.cellElems[i] : p.elem;
      const cellPal = MG_STONE_ELEMENTS[cellElem] || MG_STONE_ELEMENTS.jade;
      ts.board[cy][cx] = {
        elem: cellElem,
        color: cellPal.color,
        border: cellPal.border,
        cracked: !!p.cracked,
        sand: false
      };
      placedSet.add(`${cy},${cx}`);
    }
  }
  if (overflowTop) {
    mgTriggerGameOver('奇石触顶');
    return;
  }

  let totalLines = 0;
  let totalResCells = 0;
  let totalResGroups = 0;
  let totalSandMoved = 0;

  for (let step = 0; step < 6; step++) {
    let stepLines = 0;
    for (let r = MG_TETRIS_ROWS - 1; r >= 0; r--) {
      if (ts.board[r].every(cell => cell !== null)) {
        ts.board.splice(r, 1);
        ts.board.unshift(new Array(MG_TETRIS_COLS).fill(null));
        stepLines++;
        r++;
      }
    }
    totalLines += stepLines;

    const res = mgTetrisFindResonance(ts.board);
    if (res.cells.length > 0) {
      for (let i = 0; i < res.cells.length; i++) {
        const [rr, rc] = res.cells[i];
        const cell = ts.board[rr][rc];
        const glow = (cell && cell.elem && MG_STONE_ELEMENTS[cell.elem]) ? MG_STONE_ELEMENTS[cell.elem].glow : '#f0d89d';
        ts.bursts.push({ c: rc, r: rr, color: glow, life: 0.42, maxLife: 0.42, kind: 'res' });
        ts.board[rr][rc] = null;
      }
      totalResCells += res.cells.length;
      totalResGroups += res.groups;
    }

    const hadClearThisStep = stepLines > 0 || res.cells.length > 0;
    const sandMoved = mgTetrisCrumbleSand(ts, step === 0 ? placedSet : null, hadClearThisStep);
    totalSandMoved += sandMoved;
    if (sandMoved === 0) break;
  }

  if (totalLines > 0 || totalResCells > 0) {
    ts.linesCleared += totalLines;
    ts.resonanceCount += totalResGroups;
    ts.flowStreak++;
    const flowMult = mgGetTetrisFlowMult(ts.flowStreak);
    const lineScore = totalLines > 0 ? mgCalcLineClearScore(totalLines, minigame.elapsedSec) * flowMult : 0;
    const resScore = totalResCells > 0 ? totalResCells * 1.5 * MG_BASE_SCORE_MULT * mgGetScoreRate(minigame.elapsedSec) * flowMult : 0;
    const gained = lineScore + resScore;
    minigame.score += gained;
    ts.flashTimer = 0.22;

    const parts = [];
    if (ts.flowStreak >= 2) parts.push(`行云流水 ${ts.flowStreak} 连`);
    if (totalLines > 0) parts.push(totalLines > 1 ? `连消 ${totalLines} 行` : '消 1 行');
    if (totalResCells > 0) parts.push(`同脉共振 ${totalResCells} 格`);
    if (totalSandMoved > 0 && parts.length < 3) parts.push('碎沙补缺');
    ts.popupText = `${parts.join(' · ')}  +${gained.toFixed(1)} 分`;
    ts.popupTimer = 1.35;
    mgPlayTone(480 + Math.min(6, totalLines + totalResGroups + ts.flowStreak) * 70, 0.14, 'sine', 0.07, 720 + totalLines * 80);
  } else {
    ts.flowStreak = 0;
    if (totalSandMoved > 0) {
      ts.popupText = `碎沙填坑 ${totalSandMoved} 格`;
      ts.popupTimer = 0.85;
      mgPlayTone(290, 0.08, 'triangle', 0.04, 210);
    } else {
      mgPlayTone(170, 0.05, 'triangle', 0.04);
    }
  }
  if (!mgSpawnTetrisPiece()) {
    mgTriggerGameOver('奇石堆积触顶');
  }
}

function mgTetrisHardDrop() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  const p = ts.current;
  while (!mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1)) {
    p.y += 1;
  }
  mgTetrisLockAndClear();
}

function mgGetTetrisElapsedScale() {
  if (!minigame.keys.down) return 1;
  const effSpeed = mgGetEffectiveSpeed();
  if (!(effSpeed > 0)) return 4;
  return Math.max(effSpeed * 4, 14) / effSpeed;
}

function mgUpdateTetris(dt) {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  if (ts.flashTimer > 0) ts.flashTimer = Math.max(0, ts.flashTimer - dt);
  if (ts.popupTimer > 0) ts.popupTimer = Math.max(0, ts.popupTimer - dt);
  if (ts.bursts && ts.bursts.length) {
    for (let i = ts.bursts.length - 1; i >= 0; i--) {
      ts.bursts[i].life -= dt;
      if (ts.bursts[i].life <= 0) ts.bursts.splice(i, 1);
    }
  }

  const dir = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  if (dir !== 0) {
    if (ts.moveHoldDir !== dir) {
      ts.moveHoldDir = dir;
      ts.moveHoldTimer = 0.16;
    } else {
      ts.moveHoldTimer -= dt;
      if (ts.moveHoldTimer <= 0) {
        mgTetrisMove(dir, 0);
        ts.moveHoldTimer = 0.055;
      }
    }
  } else {
    ts.moveHoldDir = 0;
    ts.moveHoldTimer = 0;
  }

  const effSpeed = mgGetEffectiveSpeed();
  const dropSpeed = minigame.keys.down ? Math.max(effSpeed * 4, 14) : effSpeed;
  const p = ts.current;
  const onGround = mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1);

  if (onGround) {
    ts.lockTimer += dt;
    if (ts.lockTimer >= (minigame.keys.down ? 0.08 : 0.28)) {
      mgTetrisLockAndClear();
    }
  } else {
    ts.lockTimer = 0;
    ts.dropAccum += dropSpeed * dt;
    while (ts.dropAccum >= 1) {
      ts.dropAccum -= 1;
      if (!mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1)) {
        p.y += 1;
      } else {
        ts.dropAccum = 0;
        break;
      }
    }
  }
}

/* ============================================================================
   2. 踏云落渊（轻功）
   ============================================================================ */
function mgGetShaftWidthMult(elapsedSec = minigame.elapsedSec) {
  return Math.max(0.30, 1 - 0.0035 * Math.max(0, Number(elapsedSec) || 0));
}

function mgGetShaftArrowRate(elapsedSec = minigame.elapsedSec) {
  /* 每秒加快 1%，最高提速 100%（即最高 2.0 倍，100 秒达上限） */
  return Math.min(2.0, 1 + 0.01 * Math.max(0, Number(elapsedSec) || 0));
}

function mgGetShaftArrowCount(elapsedSec = minigame.elapsedSec) {
  /* 提速至 +100%（100 秒）后，每 35 秒额外多发射 1 支箭矢 */
  const t = Math.max(0, Number(elapsedSec) || 0);
  if (t < 100) return 1;
  return 1 + Math.floor((t - 100) / 35);
}

function mgMakeShaftPlatform(y, forceSolid = false, prevX = null, fixedBounds = null, rowId = 0) {
  const widthMult = forceSolid ? 1.0 : mgGetShaftWidthMult(minigame.elapsedSec);
  const rawW = forceSolid ? 148 : (96 + Math.random() * 38) * widthMult;
  let w = Math.max(24, Math.round(rawW));
  let x;
  if (fixedBounds) {
    w = Math.max(24, Math.min(w, fixedBounds.maxX - fixedBounds.minX));
    const lo = fixedBounds.minX;
    const hi = Math.max(lo, fixedBounds.maxX - w);
    x = Math.round(lo + Math.random() * (hi - lo));
  } else if (forceSolid && prevX == null) {
    x = Math.round((MG_SHAFT_W - w) / 2);
  } else {
    const minX = 16;
    const maxX = MG_SHAFT_W - w - 16;
    if (prevX != null) {
      const span = 195;
      const lo = Math.max(minX, prevX - span);
      const hi = Math.min(maxX, prevX + span);
      x = Math.round(lo + Math.random() * Math.max(12, hi - lo));
    } else {
      x = Math.round(minX + Math.random() * (maxX - minX));
    }
  }
  let type = 'solid';
  if (!forceSolid) {
    const r = Math.random();
    if (r < 0.16) type = 'fragile';
    else if (r < 0.25) type = 'left';
    else if (r < 0.34) type = 'right';
    else if (r < 0.46) type = 'spring';
  }
  return {
    x,
    y,
    w,
    h: 14,
    type,
    rowId,
    touched: false,
    crumbleTimer: 0.38,
    broken: false,
    counted: false
  };
}

function mgSpawnShaftRow(y, prevX, rowId) {
  const p1 = mgMakeShaftPlatform(y, false, prevX, null, rowId);
  const row = [p1];
  /* 20% 概率同层额外生成第 2 个台子（避免与主台重叠） */
  if (Math.random() < 0.20) {
    const margin = 16;
    const gap = 26;
    const leftAvail = p1.x - gap - margin;
    const rightStart = p1.x + p1.w + gap;
    const rightAvail = (MG_SHAFT_W - margin) - rightStart;
    const minSecondW = Math.max(26, Math.round(48 * mgGetShaftWidthMult(minigame.elapsedSec)));
    const sides = [];
    if (leftAvail >= minSecondW) sides.push({ minX: margin, maxX: p1.x - gap });
    if (rightAvail >= minSecondW) sides.push({ minX: rightStart, maxX: MG_SHAFT_W - margin });
    if (sides.length > 0) {
      const chosen = sides.length === 2 ? sides[Math.random() < 0.5 ? 0 : 1] : sides[0];
      const p2 = mgMakeShaftPlatform(y, false, null, chosen, rowId);
      row.push(p2);
    }
  }
  return row;
}

function mgInitShaft() {
  const spacing = 74;
  const platforms = [];
  let nextRowId = 1;
  const startPlat = mgMakeShaftPlatform(225, true, null, null, nextRowId++);
  startPlat.counted = true;
  platforms.push(startPlat);
  let lastX = startPlat.x;
  for (let y = 225 + spacing; y <= MG_SHAFT_H + spacing; y += spacing) {
    const row = mgSpawnShaftRow(y, lastX, nextRowId++);
    row.forEach(pl => platforms.push(pl));
    lastX = row[0].x;
  }
  minigame.shaft = {
    spacing,
    platforms,
    nextRowId,
    floorCount: 1,
    mistPhase: 0,
    qiOrbs: [],
    qiTimer: MG_SHAFT_QI_INTERVAL,
    arrows: [],
    arrowTimer: MG_SHAFT_ARROW_BASE_INTERVAL,
    particles: [],
    popups: [],
    hitFlash: 0,
    bleedDripTimer: 0,
    player: {
      x: startPlat.x + startPlat.w / 2 - MG_SHAFT_PLAYER_W / 2,
      y: startPlat.y - MG_SHAFT_PLAYER_H,
      w: MG_SHAFT_PLAYER_W,
      h: MG_SHAFT_PLAYER_H,
      vx: 0,
      vy: 0,
      facing: 1,
      groundedPlat: startPlat,
      coyoteTimer: 0.09,
      springCoyoteTimer: 0,
      jumpBuffer: 0,
      arrowDebuffTimer: 0,
      knockbackVx: 0,
      knockbackTimer: 0
    }
  };
}

function mgShaftSpawnQiOrb(sh) {
  const r = 12;
  const x = 30 + Math.random() * (MG_SHAFT_W - 60);
  const y = MG_SHAFT_CEILING_H + 46 + Math.random() * (MG_SHAFT_H - MG_SHAFT_CEILING_H - 92);
  const ang = Math.random() * Math.PI * 2;
  const spd = 28 + Math.random() * 24;
  sh.qiOrbs.push({
    x,
    y,
    vx: Math.cos(ang) * spd,
    vy: Math.sin(ang) * spd,
    r,
    age: 0,
    life: 10.5,
    phase: Math.random() * Math.PI * 2
  });
}

function mgShaftSegmentIntersectsRect(x1, y1, x2, y2, rx1, ry1, rx2, ry2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const checks = [[-dx, x1 - rx1], [dx, rx2 - x1], [-dy, y1 - ry1], [dy, ry2 - y1]];
  for (let i = 0; i < 4; i++) {
    const p = checks[i][0];
    const q = checks[i][1];
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function mgShaftSpawnArrow(sh, elapsedSec = minigame.elapsedSec) {
  const rate = mgGetShaftArrowRate(elapsedSec);
  const count = mgGetShaftArrowCount(elapsedSec);
  const warnDur = Math.max(0.26, 0.52 / Math.sqrt(rate));
  const usedHorizY = [];

  for (let k = 0; k < count; k++) {
    const isDiagonal = Math.random() < 0.42;
    let sx, sy, ex, ey, dx, dy;
    if (isDiagonal) {
      /* 从左下角或右下角对角发射 */
      const fromLeft = k > 0 && count >= 2 ? (k % 2 === 0) : (Math.random() < 0.5);
      sx = fromLeft ? 0 : MG_SHAFT_W;
      sy = Math.round(MG_SHAFT_H - 12 - Math.random() * 34);
      ex = fromLeft ? MG_SHAFT_W : 0;
      ey = Math.round(MG_SHAFT_CEILING_H + 14 + Math.random() * 96);
      const vx = ex - sx;
      const vy = ey - sy;
      const len = Math.hypot(vx, vy) || 1;
      dx = vx / len;
      dy = vy / len;
    } else {
      const dir = Math.random() < 0.5 ? 1 : -1;
      let y = Math.round(MG_SHAFT_CEILING_H + 34 + Math.random() * (MG_SHAFT_H - MG_SHAFT_CEILING_H - 68));
      for (let tries = 0; tries < 8 && usedHorizY.some(prevY => Math.abs(prevY - y) < 42); tries++) {
        y = Math.round(MG_SHAFT_CEILING_H + 34 + Math.random() * (MG_SHAFT_H - MG_SHAFT_CEILING_H - 68));
      }
      usedHorizY.push(y);
      sx = dir === 1 ? 0 : MG_SHAFT_W;
      sy = y;
      ex = dir === 1 ? MG_SHAFT_W : 0;
      ey = y;
      dx = dir;
      dy = 0;
    }
    const speed = (MG_SHAFT_W / MG_SHAFT_ARROW_BASE_CROSS_SEC) * rate * (isDiagonal ? 1.15 : 1.0);
    sh.arrows.push({
      state: 'warn',
      isDiagonal,
      sx,
      sy,
      ex,
      ey,
      x: sx,
      y: sy,
      dx,
      dy,
      dir: dx >= 0 ? 1 : -1,
      len: 34,
      speed,
      warnTimer: warnDur,
      maxWarn: warnDur,
      hit: false
    });
  }
  sh.arrowTimer = MG_SHAFT_ARROW_BASE_INTERVAL / rate;
}

function mgShaftEmitBlood(sh, x, y, arrowDxOrDir, arrowDy = 0) {
  const colors = ['#991b1b', '#dc2626', '#ef4444', '#b91c1c', '#7f1d1d'];
  const flightAng = Math.atan2(arrowDy || 0, arrowDxOrDir || 1);
  for (let i = 0; i < 22; i++) {
    const spread = (Math.random() - 0.5) * 1.45;
    const angle = i < 16 ? (flightAng + spread) : (Math.random() * Math.PI * 2);
    const spd = (75 + Math.random() * 195) * (i < 16 ? 1.0 : 0.55);
    const maxLife = 0.45 + Math.random() * 0.48;
    sh.particles.push({
      kind: 'blood',
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 40,
      r: 2.0 + Math.random() * 2.8,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length]
    });
  }
}

function mgShaftEmitQiBurst(sh, x, y) {
  const colors = ['#6ee7b7', '#a7f3d0', '#fde68a', '#34d399'];
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.35;
    const spd = 45 + Math.random() * 105;
    const maxLife = 0.35 + Math.random() * 0.30;
    sh.particles.push({
      kind: 'qi',
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 15,
      r: 2.0 + Math.random() * 2.2,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length]
    });
  }
}

function mgShaftPerformJump(p, fromSpring = false) {
  const isSpringJump = fromSpring || ((p.springCoyoteTimer || 0) > 0);
  p.groundedPlat = null;
  p.coyoteTimer = 0;
  p.springCoyoteTimer = 0;
  p.jumpBuffer = 0;
  const jumpMult = p.arrowDebuffTimer > 0 ? Math.sqrt(MG_SHAFT_ARROW_JUMP_HEIGHT_MULT) : 1.0;
  const springMult = isSpringJump ? 1.15 : 1.0;
  p.vy = MG_SHAFT_BASE_JUMP_VY * jumpMult * springMult;
  mgPlayTone(
    p.arrowDebuffTimer > 0 ? 310 : (isSpringJump ? 520 : 390),
    0.07,
    'sine',
    0.045,
    p.arrowDebuffTimer > 0 ? 410 : (isSpringJump ? 720 : 540)
  );
}

function mgShaftJump() {
  const sh = minigame.shaft;
  if (!sh || !sh.player) return;
  const p = sh.player;
  if (p.groundedPlat || p.coyoteTimer > 0 || p.springCoyoteTimer > 0) {
    mgShaftPerformJump(p, p.springCoyoteTimer > 0);
  } else {
    p.jumpBuffer = 0.12;
  }
}

function mgUpdateShaft(dt) {
  const sh = minigame.shaft;
  if (!sh) return;
  const p = sh.player;
  const effSpeed = mgGetEffectiveSpeed();
  const scrollPx = MG_SHAFT_BASE_SCROLL_PX * effSpeed;
  if (p.arrowDebuffTimer > 0) {
    p.arrowDebuffTimer = Math.max(0, p.arrowDebuffTimer - dt);
    sh.bleedDripTimer -= dt;
    if (sh.bleedDripTimer <= 0) {
      sh.bleedDripTimer = 0.14;
      sh.particles.push({
        kind: 'blood',
        x: p.x + p.w * (0.25 + Math.random() * 0.5),
        y: p.y + p.h * (0.4 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 28,
        vy: -12 + Math.random() * 25,
        r: 1.8 + Math.random() * 1.4,
        life: 0.42,
        maxLife: 0.42,
        color: '#dc2626'
      });
    }
  }
  if (sh.hitFlash > 0) sh.hitFlash = Math.max(0, sh.hitFlash - dt);

  const moveMult = p.arrowDebuffTimer > 0 ? MG_SHAFT_ARROW_SLOW_MULT : 1.0;
  const movePx = Math.max(290, scrollPx * 2.5) * moveMult;
  sh.mistPhase = (sh.mistPhase + dt * 48) % 360;
  if (p.jumpBuffer > 0) p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  if (p.springCoyoteTimer > 0) p.springCoyoteTimer = Math.max(0, p.springCoyoteTimer - dt);

  for (let i = 0; i < sh.platforms.length; i++) {
    const plat = sh.platforms[i];
    plat.y -= scrollPx * dt;
    if (plat.type === 'fragile' && plat.touched && !plat.broken) {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        plat.broken = true;
        if (p.groundedPlat === plat) p.groundedPlat = null;
        mgPlayTone(190, 0.08, 'sawtooth', 0.035, 110);
      }
    }
  }

  const dir = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  let windVx = 0;
  if (p.groundedPlat && !p.groundedPlat.broken) {
    if (p.groundedPlat.type === 'left') windVx = -75;
    if (p.groundedPlat.type === 'right') windVx = 75;
  }
  let kbVx = 0;
  if (p.knockbackTimer > 0) {
    kbVx = p.knockbackVx || 0;
    p.knockbackTimer = Math.max(0, p.knockbackTimer - dt);
    p.knockbackVx *= Math.exp(-7 * dt);
    if (p.knockbackTimer <= 0) p.knockbackVx = 0;
  }
  p.vx = dir * movePx + windVx + kbVx;
  if (dir !== 0) p.facing = dir;
  p.x += p.vx * dt;
  if (p.x < 4) p.x = 4;
  if (p.x + p.w > MG_SHAFT_W - 4) p.x = MG_SHAFT_W - 4 - p.w;

  const prevBottom = p.y + p.h;
  if (p.groundedPlat) {
    const gp = p.groundedPlat;
    const stillOver = !gp.broken && (p.x + p.w - 3 > gp.x) && (p.x + 3 < gp.x + gp.w);
    if (stillOver) {
      p.y = gp.y - p.h;
      p.vy = 0;
      p.coyoteTimer = 0.09;
      if (p.jumpBuffer > 0) mgShaftPerformJump(p);
    } else {
      p.groundedPlat = null;
    }
  } else if (p.coyoteTimer > 0) {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (!p.groundedPlat) {
    const gravity = minigame.keys.down ? 1700 : 1180;
    const maxFall = minigame.keys.down ? 650 : 490;
    p.vy = Math.min(maxFall, p.vy + gravity * dt);
    p.y += p.vy * dt;
    const newBottom = p.y + p.h;

    if (p.vy >= 0) {
      for (let i = 0; i < sh.platforms.length; i++) {
        const plat = sh.platforms[i];
        if (plat.broken) continue;
        const withinX = (p.x + p.w - 3 > plat.x) && (p.x + 3 < plat.x + plat.w);
        if (withinX && prevBottom <= plat.y + 8 && newBottom >= plat.y) {
          p.y = plat.y - p.h;
          if (!plat.counted) {
            plat.counted = true;
            for (let j = 0; j < sh.platforms.length; j++) {
              if (sh.platforms[j].rowId === plat.rowId) sh.platforms[j].counted = true;
            }
            sh.floorCount++;
          }
          if (plat.type === 'spring') {
            if (p.jumpBuffer > 0) {
              mgShaftPerformJump(p, true);
            } else {
              p.vy = -380;
              p.groundedPlat = null;
              p.coyoteTimer = 0.16;
              p.springCoyoteTimer = 0.16;
              mgPlayTone(460, 0.08, 'sine', 0.05, 640);
            }
          } else {
            p.vy = 0;
            p.groundedPlat = plat;
            p.coyoteTimer = 0.09;
            p.springCoyoteTimer = 0;
            if (!plat.touched) {
              plat.touched = true;
              mgPlayTone(plat.type === 'fragile' ? 290 : 340, 0.045, 'triangle', 0.04);
            }
            if (p.jumpBuffer > 0) mgShaftPerformJump(p);
          }
          break;
        }
      }
    }
  }

  /* 灵气团：每 3.5 秒随机位置生成，触碰吸收 +10×时间倍率 积分 */
  sh.qiTimer -= dt;
  if (sh.qiTimer <= 0) {
    sh.qiTimer += MG_SHAFT_QI_INTERVAL;
    mgShaftSpawnQiOrb(sh);
  }
  for (let i = sh.qiOrbs.length - 1; i >= 0; i--) {
    const orb = sh.qiOrbs[i];
    orb.age += dt;
    orb.phase += dt * 3.2;
    orb.x += (orb.vx || 0) * dt;
    orb.y += (orb.vy || 0) * dt;
    const minX = orb.r + 4;
    const maxX = MG_SHAFT_W - orb.r - 4;
    const minY = MG_SHAFT_CEILING_H + orb.r + 4;
    const maxY = MG_SHAFT_H - orb.r - 4;
    if (orb.x <= minX) {
      orb.x = Math.min(maxX, minX + (minX - orb.x));
      orb.vx = Math.abs(orb.vx || 0);
    } else if (orb.x >= maxX) {
      orb.x = Math.max(minX, maxX - (orb.x - maxX));
      orb.vx = -Math.abs(orb.vx || 0);
    }
    if (orb.y <= minY) {
      orb.y = Math.min(maxY, minY + (minY - orb.y));
      orb.vy = Math.abs(orb.vy || 0);
    } else if (orb.y >= maxY) {
      orb.y = Math.max(minY, maxY - (orb.y - maxY));
      orb.vy = -Math.abs(orb.vy || 0);
    }
    if (orb.age >= orb.life) {
      sh.qiOrbs.splice(i, 1);
      continue;
    }
    const nearX = Math.max(p.x, Math.min(orb.x, p.x + p.w));
    const nearY = Math.max(p.y, Math.min(orb.y, p.y + p.h));
    const dx = orb.x - nearX;
    const dy = orb.y - nearY;
    const hitR = orb.r + 4;
    if (dx * dx + dy * dy <= hitR * hitR) {
      const gain = MG_SHAFT_QI_SCORE_BASE * mgGetScoreRate(minigame.elapsedSec);
      minigame.score += gain;
      mgShaftEmitQiBurst(sh, orb.x, orb.y);
      sh.popups.push({
        x: Math.max(46, Math.min(MG_SHAFT_W - 46, orb.x)),
        y: orb.y - 6,
        text: `+${gain.toFixed(1)} 积分`,
        color: '#a7f3d0',
        timer: 1.05,
        maxTimer: 1.05
      });
      mgPlayTone(587, 0.09, 'sine', 0.055, 880);
      sh.qiOrbs.splice(i, 1);
    }
  }

  /* 箭矢：基础每 5 秒射出，速度与频率随时间 +1%/秒（最高 +100%），达上限后每 35 秒多加 1 支 */
  sh.arrowTimer -= dt;
  if (sh.arrowTimer <= 0) {
    mgShaftSpawnArrow(sh, minigame.elapsedSec);
  }
  for (let i = sh.arrows.length - 1; i >= 0; i--) {
    const arr = sh.arrows[i];
    if (arr.state === 'warn') {
      arr.warnTimer -= dt;
      if (arr.warnTimer <= 0) {
        arr.state = 'fly';
        arr.x = arr.sx;
        arr.y = arr.sy;
        mgPlayTone(290, 0.06, 'triangle', 0.04, 180);
      }
      continue;
    }
    const prevTailX = arr.x - arr.dx * arr.len;
    const prevTailY = arr.y - arr.dy * arr.len;
    arr.x += arr.dx * arr.speed * dt;
    arr.y += arr.dy * arr.speed * dt;
    const tailX = arr.x - arr.dx * arr.len;
    const tailY = arr.y - arr.dy * arr.len;
    if (
      (arr.dx > 0 && tailX > MG_SHAFT_W + 16) ||
      (arr.dx < 0 && tailX < -16) ||
      (arr.dy < 0 && tailY < MG_SHAFT_CEILING_H - 16) ||
      (arr.dy > 0 && tailY > MG_SHAFT_H + 16)
    ) {
      sh.arrows.splice(i, 1);
      continue;
    }
    if (!arr.hit) {
      const hitRect = mgShaftSegmentIntersectsRect(
        prevTailX,
        prevTailY,
        arr.x,
        arr.y,
        p.x + 2 - 3,
        p.y + 2 - 3,
        p.x + p.w - 2 + 3,
        p.y + p.h - 2 + 3
      );
      if (hitRect) {
        arr.hit = true;
        p.arrowDebuffTimer = MG_SHAFT_ARROW_DEBUFF_SEC;
        /* 中箭额外附带沿箭矢方向的击退效果 */
        const kbDirX = Math.abs(arr.dx) > 0.05 ? Math.sign(arr.dx) : (p.x + p.w / 2 < MG_SHAFT_W / 2 ? 1 : -1);
        p.knockbackVx = kbDirX * 360;
        p.knockbackTimer = 0.24;
        p.x = Math.max(4, Math.min(MG_SHAFT_W - 4 - p.w, p.x + kbDirX * 14));
        if (arr.dy < -0.15) {
          p.groundedPlat = null;
          p.vy = Math.min(p.vy, arr.dy * 240);
        } else if (p.groundedPlat) {
          p.groundedPlat = null;
          p.vy = -125;
        } else {
          p.vy = Math.min(p.vy, -80);
        }
        sh.hitFlash = 0.36;
        sh.bleedDripTimer = 0.1;
        mgShaftEmitBlood(sh, p.x + p.w / 2, p.y + p.h / 2, arr.dx, arr.dy);
        sh.popups.push({
          x: Math.max(70, Math.min(MG_SHAFT_W - 70, p.x + p.w / 2)),
          y: p.y - 8,
          text: '中箭击退！移速/跳跃 -35%',
          color: '#fca5a5',
          timer: 1.25,
          maxTimer: 1.25
        });
        mgPlayTone(135, 0.16, 'sawtooth', 0.06, 75);
        sh.arrows.splice(i, 1);
      }
    }
  }

  /* 血花 / 灵气粒子与飘字更新 */
  for (let i = sh.particles.length - 1; i >= 0; i--) {
    const pt = sh.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      sh.particles.splice(i, 1);
      continue;
    }
    if (pt.kind === 'blood') {
      pt.vy += 520 * dt;
      pt.vx *= Math.exp(-2.2 * dt);
    } else {
      pt.vx *= Math.exp(-3.5 * dt);
      pt.vy *= Math.exp(-3.5 * dt);
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
  }
  for (let i = sh.popups.length - 1; i >= 0; i--) {
    const pop = sh.popups[i];
    pop.timer -= dt;
    pop.y -= 28 * dt;
    if (pop.timer <= 0) sh.popups.splice(i, 1);
  }

  while (sh.platforms.length && sh.platforms[0].y + sh.platforms[0].h < MG_SHAFT_CEILING_H - 12) {
    if (p.groundedPlat === sh.platforms[0]) p.groundedPlat = null;
    sh.platforms.shift();
  }
  let lowest = sh.platforms.length ? sh.platforms[sh.platforms.length - 1] : null;
  while (!lowest || lowest.y < MG_SHAFT_H + sh.spacing) {
    const ny = lowest ? lowest.y + sh.spacing : MG_SHAFT_H;
    const row = mgSpawnShaftRow(ny, lowest ? lowest.x : null, sh.nextRowId++);
    row.forEach(pl => sh.platforms.push(pl));
    lowest = row[row.length - 1];
  }

  if (p.y <= MG_SHAFT_CEILING_H) {
    mgTriggerGameOver('触碰顶部罡风结界');
    return;
  }
  if (p.y > MG_SHAFT_H + 18) {
    mgTriggerGameOver('失足坠入幽渊');
  }
}

/* ============================================================================
   3. 铁山横冲（外功：蓄力横冲撞阵 · 穿透木桩 / 借石弹射 / 钟鸣震场 / 金刚霸体）
   ============================================================================ */
function mgGetWfStreakMult(streak) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return 1 + Math.max(0, s - 1) * 0.08;
}

function mgWfAddFloat(wf, x, y, text, color = '#f5e2ad', size = 13) {
  if (!wf) return;
  wf.floats.push({
    x: Math.max(MG_WF_ARENA_L + 36, Math.min(MG_WF_ARENA_R - 36, x)),
    y: Math.max(MG_WF_ARENA_T + 18, Math.min(MG_WF_ARENA_B - 14, y)),
    text,
    color,
    size,
    life: 0.95,
    maxLife: 0.95
  });
  if (wf.floats.length > 22) wf.floats.shift();
}

function mgWfSpawnParticles(wf, x, y, color, count = 12, speedMin = 80, speedMax = 240, shape = 'shard') {
  if (!wf) return;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = speedMin + Math.random() * (speedMax - speedMin);
    const maxLife = 0.28 + Math.random() * 0.34;
    wf.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 2.2 + Math.random() * 3.4,
      color,
      shape,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 14,
      life: maxLife,
      maxLife
    });
  }
  if (wf.particles.length > 140) wf.particles.splice(0, wf.particles.length - 140);
}

function mgWfCanPlace(wf, x, y, r, isSpike = false) {
  if (x - r < MG_WF_ARENA_L + 10 || x + r > MG_WF_ARENA_R - 10) return false;
  if (y - r < MG_WF_ARENA_T + 10 || y + r > MG_WF_ARENA_B - 10) return false;
  const minPlayerDist = isSpike ? (r + MG_WF_PLAYER_R + 82) : (r + MG_WF_PLAYER_R + 46);
  if (Math.hypot(x - wf.px, y - wf.py) < minPlayerDist) return false;
  for (let i = 0; i < wf.targets.length; i++) {
    const t = wf.targets[i];
    if (Math.hypot(x - t.x, y - t.y) < r + t.r + 14) return false;
  }
  return true;
}

function mgWfMakeTarget(type, x, y, elapsedSec = 0) {
  const def = MG_WF_TARGETS[type] || MG_WF_TARGETS.wood;
  let vx = 0;
  let vy = 0;
  /* 演练 22 秒后，部分目标缓慢游移以增加瞄准趣味 */
  if (elapsedSec >= 22 && type !== 'iron' && Math.random() < Math.min(0.45, (elapsedSec - 20) * 0.015)) {
    const spd = (type === 'spike' ? 22 : 28) + Math.random() * 22;
    const ang = Math.random() * Math.PI * 2;
    vx = Math.cos(ang) * spd;
    vy = Math.sin(ang) * spd;
  }
  return {
    id: ++wfTargetSeq,
    type,
    x,
    y,
    vx,
    vy,
    r: def.r,
    hp: def.hp,
    maxHp: def.hp,
    hitCd: 0,
    flash: 0,
    spawnAnim: 1.0,
    rot: (Math.random() - 0.5) * 0.5
  };
}
let wfTargetSeq = 0;

function mgWfSpawnRandomTarget(wf, forcedType = null) {
  const elapsed = minigame.elapsedSec || 0;
  let type = forcedType;
  if (!type) {
    const woodCount = wf.targets.filter(t => t.type === 'wood').length;
    const bellCount = wf.targets.filter(t => t.type === 'bell').length;
    if (woodCount < 3) {
      type = 'wood';
    } else {
      const roll = Math.random();
      if (bellCount < 2 && roll < 0.17) type = 'bell';
      else if (elapsed >= 10 && roll < 0.30) type = 'iron';
      else if (roll < 0.56) type = 'stone';
      else type = 'wood';
    }
  }
  const def = MG_WF_TARGETS[type] || MG_WF_TARGETS.wood;
  for (let tries = 0; tries < 28; tries++) {
    const x = MG_WF_ARENA_L + def.r + 14 + Math.random() * (MG_WF_ARENA_R - MG_WF_ARENA_L - (def.r + 14) * 2);
    const y = MG_WF_ARENA_T + def.r + 14 + Math.random() * (MG_WF_ARENA_B - MG_WF_ARENA_T - (def.r + 14) * 2);
    if (mgWfCanPlace(wf, x, y, def.r, type === 'spike')) {
      wf.targets.push(mgWfMakeTarget(type, x, y, elapsed));
      return true;
    }
  }
  return false;
}

function mgWfSpawnFormation(wf) {
  const elapsed = minigame.elapsedSec || 0;
  const pattern = Math.floor(Math.random() * 3);
  const cx = MG_WF_ARENA_L + 95 + Math.random() * (MG_WF_ARENA_R - MG_WF_ARENA_L - 190);
  const cy = MG_WF_ARENA_T + 95 + Math.random() * (MG_WF_ARENA_B - MG_WF_ARENA_T - 190);

  if (pattern === 0) {
    /* 队列阵：一排 4 个木人桩，专为「一穿多」直线穿透设计 */
    const ang = Math.random() * Math.PI;
    const step = 48;
    for (let i = -1.5; i <= 1.5; i += 1) {
      const x = cx + Math.cos(ang) * i * step;
      const y = cy + Math.sin(ang) * i * step;
      if (mgWfCanPlace(wf, x, y, MG_WF_TARGETS.wood.r, false)) {
        wf.targets.push(mgWfMakeTarget('wood', x, y, elapsed));
      }
    }
  } else if (pattern === 1) {
    /* 钟阵：中心古铜钟 + 四周木人桩/石锁，撞钟一举震碎 */
    if (mgWfCanPlace(wf, cx, cy, MG_WF_TARGETS.bell.r, false)) {
      wf.targets.push(mgWfMakeTarget('bell', cx, cy, elapsed));
    }
    const baseAng = Math.random() * Math.PI * 2;
    for (let i = 0; i < 4; i++) {
      const a = baseAng + (i * Math.PI) / 2;
      const tType = i === 0 ? 'stone' : 'wood';
      const r = MG_WF_TARGETS[tType].r;
      const x = cx + Math.cos(a) * 62;
      const y = cy + Math.sin(a) * 62;
      if (mgWfCanPlace(wf, x, y, r, false)) {
        wf.targets.push(mgWfMakeTarget(tType, x, y, elapsed));
      }
    }
  } else {
    /* 铁壁阵：重石锁/玄铁碑 + 两侧木桩 */
    const coreType = elapsed >= 10 ? 'iron' : 'stone';
    if (mgWfCanPlace(wf, cx, cy, MG_WF_TARGETS[coreType].r, false)) {
      wf.targets.push(mgWfMakeTarget(coreType, cx, cy, elapsed));
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.4;
      const x = cx + Math.cos(a) * 66;
      const y = cy + Math.sin(a) * 66;
      if (mgWfCanPlace(wf, x, y, MG_WF_TARGETS.wood.r, false)) {
        wf.targets.push(mgWfMakeTarget('wood', x, y, elapsed));
      }
    }
  }
}

function mgWfRefillBoard(wf) {
  const desiredTargets = Math.min(11, 7 + Math.floor((minigame.elapsedSec || 0) / 18));

  let smashCount = 0;
  for (let i = 0; i < wf.targets.length; i++) {
    if (wf.targets[i].type !== 'spike') smashCount++;
  }

  if (smashCount <= 2) {
    mgWfSpawnFormation(wf);
    smashCount = wf.targets.filter(t => t.type !== 'spike').length;
  }
  let guard = 0;
  while (smashCount < desiredTargets && guard++ < 16) {
    if (mgWfSpawnRandomTarget(wf)) smashCount++;
    else break;
  }
}

function mgWfSnapAimToTarget() {
  const wf = minigame.waterfall;
  if (!wf || !wf.targets.length) return;
  let best = null;
  let bestDist = Infinity;
  const wantSpike = wf.vajraTimer > 0;
  for (let i = 0; i < wf.targets.length; i++) {
    const t = wf.targets[i];
    if (!wantSpike && t.type === 'spike') continue;
    const d = Math.hypot(t.x - wf.px, t.y - wf.py);
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  if (best) {
    wf.pointerPos = null;
    wf.aimAngle = Math.atan2(best.y - wf.py, best.x - wf.px);
    mgPlayTone(480, 0.04, 'sine', 0.03, 560);
  }
}

function mgWfActivateVajra(wf) {
  wf.vajraQi = 0;
  wf.vajraTimer = MG_WF_VAJRA_DUR;
  wf.stability = Math.min(100, wf.stability + 15 * MG_WF_HEAL_MULT);
  wf.shake = Math.max(wf.shake, 9);
  wf.shockwaves.push({
    x: wf.px,
    y: wf.py,
    r: MG_WF_PLAYER_R,
    maxR: 135,
    color: '#f5d27a',
    life: 0.42,
    maxLife: 0.42
  });
  mgWfSpawnParticles(wf, wf.px, wf.py, '#f5d27a', 22, 90, 290, 'spark');
  wf.popupText = '【金刚霸体】一撞粉碎万障 · 积分 ×1.25';
  wf.popupType = 'vajra';
  wf.popupTimer = 1.8;
  mgPlayTone(330, 0.16, 'triangle', 0.07, 660);
}

function mgWfDestroyTarget(wf, idx, viaWave = false) {
  const t = wf.targets[idx];
  if (!t) return;
  const def = MG_WF_TARGETS[t.type] || MG_WF_TARGETS.wood;
  wf.targets.splice(idx, 1);

  wf.launchHits += 1;
  wf.totalSmashes += 1;
  const comboMult = 1 + (wf.launchHits - 1) * 0.25;
  const streakMult = mgGetWfStreakMult(wf.streak + 1);
  const bounceMult = (!viaWave && wf.bounces > 0) ? 1.20 : 1.0;
  const vajraMult = wf.vajraTimer > 0 ? MG_WF_VAJRA_SCORE_MULT : 1.0;
  const gain = def.score * MG_WF_SCORE_MULT * mgGetScoreRate(minigame.elapsedSec) * comboMult * streakMult * bounceMult * vajraMult;
  minigame.score += gain;

  const healScale = wf.launchHits >= 3 ? 1.25 : 1.0;
  wf.stability = Math.min(100, wf.stability + def.heal * healScale * MG_WF_HEAL_MULT);

  if (wf.vajraTimer <= 0) {
    wf.vajraQi = Math.min(100, wf.vajraQi + def.qi * MG_WF_QI_GAIN_MULT);
    if (wf.vajraQi >= 100) {
      mgWfActivateVajra(wf);
    }
  } else {
    /* 霸体期间撞碎铁蒺藜略微延长 0.35s 霸体 */
    if (t.type === 'spike') {
      wf.vajraTimer = Math.min(MG_WF_VAJRA_DUR, wf.vajraTimer + 0.35);
    }
  }

  /* 碎裂视觉与音效 */
  const pCount = t.type === 'iron' ? 22 : (t.type === 'bell' ? 18 : 13);
  const pColor = t.type === 'wood' ? '#c89b63'
    : t.type === 'stone' ? '#9cb2aa'
    : t.type === 'bell' ? '#f5d27a'
    : t.type === 'iron' ? '#d4a962'
    : '#f06d5b';
  mgWfSpawnParticles(wf, t.x, t.y, pColor, pCount, 90, 290, 'shard');

  if (t.type === 'wood') {
    mgPlayTone(210 + Math.min(6, wf.launchHits) * 35, 0.06, 'triangle', 0.055, 130);
  } else if (t.type === 'stone') {
    wf.shake = Math.max(wf.shake, 7);
    wf.hitstop = Math.max(wf.hitstop, 0.032);
    mgPlayTone(150, 0.11, 'sawtooth', 0.06, 72);
  } else if (t.type === 'iron') {
    wf.shake = Math.max(wf.shake, 11);
    wf.hitstop = Math.max(wf.hitstop, 0.048);
    wf.shockwaves.push({ x: t.x, y: t.y, r: t.r, maxR: 92, color: '#e8c47a', life: 0.34, maxLife: 0.34 });
    mgPlayTone(120, 0.16, 'sawtooth', 0.075, 58);
  } else if (t.type === 'spike') {
    wf.shake = Math.max(wf.shake, 9);
    wf.hitstop = Math.max(wf.hitstop, 0.036);
    mgPlayTone(460, 0.12, 'triangle', 0.065, 220);
  } else if (t.type === 'bell') {
    wf.shake = Math.max(wf.shake, 9);
    wf.hitstop = Math.max(wf.hitstop, 0.04);
    mgPlayTone(520, 0.24, 'sine', 0.07, 390);
    mgWfTriggerBellWave(wf, t.x, t.y);
  }

  let label = `+${gain.toFixed(1)}`;
  let col = '#f5e2ad';
  if (t.type === 'spike') { label = `霸体碎刺 +${gain.toFixed(1)}`; col = '#ffd87a'; }
  else if (t.type === 'iron') { label = `碎碑 +${gain.toFixed(1)}`; col = '#ffe49c'; }
  else if (t.type === 'bell') { label = `钟鸣震场 +${gain.toFixed(1)}`; col = '#ffdf85'; }
  else if (!viaWave && wf.bounces > 0) { label = `折返破 +${gain.toFixed(1)}`; col = '#9ef0d6'; }
  else if (wf.launchHits >= 3) { label = `${wf.launchHits}连穿 +${gain.toFixed(1)}`; col = '#ffd87a'; }
  mgWfAddFloat(wf, t.x, t.y - 8, label, col, wf.launchHits >= 3 || t.type === 'iron' ? 14 : 12);

  /* 清场检测：仅剩 <= 1 个非刺目标时立即触发破阵清场加分并刷出新阵 */
  const remainSmash = wf.targets.filter(item => item.type !== 'spike').length;
  if (remainSmash <= 1) {
    const clearBonus = 4.5 * MG_WF_SCORE_MULT * mgGetScoreRate(minigame.elapsedSec) * streakMult * vajraMult;
    const clearHeal = 8 * MG_WF_HEAL_MULT;
    minigame.score += clearBonus;
    wf.stability = Math.min(100, wf.stability + clearHeal);
    wf.popupText = `破阵清场  +${clearBonus.toFixed(1)} 分 · 气力 +${clearHeal.toFixed(1)}%`;
    wf.popupType = 'good';
    wf.popupTimer = 1.35;
    mgWfRefillBoard(wf);
  }
}

function mgWfTriggerBellWave(wf, bx, by) {
  wf.shockwaves.push({
    x: bx,
    y: by,
    r: 18,
    maxR: MG_WF_BELL_RADIUS,
    color: '#f2cf78',
    life: 0.40,
    maxLife: 0.40
  });
  const hitIds = wf.targets
    .filter(t => t && Math.hypot(t.x - bx, t.y - by) <= MG_WF_BELL_RADIUS + t.r * 0.4)
    .map(t => t.id);
  for (let k = 0; k < hitIds.length; k++) {
    const idx = wf.targets.findIndex(item => item && item.id === hitIds[k]);
    if (idx < 0) continue;
    const t = wf.targets[idx];
    if (t.type === 'spike') {
      mgWfDestroyTarget(wf, idx, true);
    } else if (t.type === 'stone' || t.type === 'iron') {
      /* 钟鸣音浪无法直接震碎玄铁碑与青石锁，仅扣减 1 点血量 */
      t.hp -= 1;
      t.flash = 0.22;
      if (t.hp <= 0) {
        mgWfDestroyTarget(wf, idx, true);
      } else {
        mgWfSpawnParticles(wf, t.x, t.y, '#c8d6d0', 8, 60, 170, 'shard');
        mgWfAddFloat(wf, t.x, t.y - 8, '钟震 -1', '#e8d7a6', 11.5);
      }
    } else {
      t.hp -= 2;
      t.flash = 0.22;
      if (t.hp <= 0) {
        mgWfDestroyTarget(wf, idx, true);
      } else {
        mgWfSpawnParticles(wf, t.x, t.y, '#c8d6d0', 8, 60, 170, 'shard');
      }
    }
  }
}

function mgWfBeginCharge() {
  const wf = minigame.waterfall;
  if (!wf || minigame.state !== 'PLAYING') return;
  if (!wf.charging) {
    wf.charging = true;
    wf.charge = Math.max(wf.charge, 0.08);
  }
}

function mgWfGetLaunchSpeed(rawCharge, isVajra = false) {
  const c = Math.max(0, Math.min(1, Number(rawCharge) || 0));
  const vajraBoost = isVajra ? 1.24 : 1.0;
  let baseSpd;
  if (c >= MG_WF_LOW_CHARGE_CUTOFF) {
    baseSpd = MG_WF_MIN_SPEED + (MG_WF_MAX_SPEED - MG_WF_MIN_SPEED) * c;
  } else {
    const cutoffSpd = MG_WF_MIN_SPEED + (MG_WF_MAX_SPEED - MG_WF_MIN_SPEED) * MG_WF_LOW_CHARGE_CUTOFF;
    const u = c / MG_WF_LOW_CHARGE_CUTOFF;
    baseSpd = 175 + (cutoffSpd - 175) * Math.pow(u, 2.5);
  }
  return baseSpd * vajraBoost;
}

function mgWfHandleEmptyDash(wf) {
  const hadStreak = wf.streak > 0;
  wf.streak = 0;
  wf.stability = Math.max(0, wf.stability - MG_WF_EMPTY_DASH_PENALTY);
  wf.hitFlash = Math.max(wf.hitFlash, 0.26);
  wf.shake = Math.max(wf.shake, 4.5);
  mgWfAddFloat(
    wf,
    wf.px,
    wf.py - 18,
    hadStreak ? `空撞断势 -${MG_WF_EMPTY_DASH_PENALTY}%` : `空撞 -${MG_WF_EMPTY_DASH_PENALTY}%`,
    '#f29f8f',
    12.5
  );
  wf.popupText = `空撞未中 · 护体气力 -${MG_WF_EMPTY_DASH_PENALTY}%${hadStreak ? ' · 连破重置' : ''}`;
  wf.popupType = 'bad';
  wf.popupTimer = 1.05;
  mgPlayTone(135, 0.12, 'sawtooth', 0.045, 85);
}

function mgWfLaunch() {
  const wf = minigame.waterfall;
  if (!wf || minigame.state !== 'PLAYING') return;
  if (wf.state === 'dashing') {
    if (wf.launchHits > 0) {
      wf.streak += 1;
      if (wf.launchHits >= 3) {
        wf.popupText = `一冲${wf.launchHits}破 · 连破 ×${mgGetWfStreakMult(wf.streak).toFixed(2)}`;
        wf.popupType = 'good';
        wf.popupTimer = 1.1;
      }
    } else {
      mgWfHandleEmptyDash(wf);
      if (wf.stability <= 0) {
        wf.vx = 0;
        wf.vy = 0;
        wf.charging = false;
        wf.charge = 0;
        wf.pointerCharging = false;
        mgTriggerGameOver('护体气力耗尽，铁山势竭');
        return;
      }
    }
  }
  const power = Math.max(0, Math.min(1, wf.charge));
  const spd = mgWfGetLaunchSpeed(power, wf.vajraTimer > 0);
  wf.vx = Math.cos(wf.aimAngle) * spd;
  wf.vy = Math.sin(wf.aimAngle) * spd;
  wf.launchPower = power;
  wf.charging = false;
  wf.charge = 0;
  wf.state = 'dashing';
  wf.launchHits = 0;
  wf.bounces = 0;
  wf.launchCount += 1;
  wf.idleTimer = 0;
  wf.pointerCharging = false;
  wf.shake = Math.max(wf.shake, 2.5 + power * 3.5);
  mgWfSpawnParticles(
    wf,
    wf.px - Math.cos(wf.aimAngle) * 10,
    wf.py - Math.sin(wf.aimAngle) * 10,
    wf.vajraTimer > 0 ? '#f5d27a' : '#d7e8de',
    8 + Math.round(power * 8),
    50,
    180,
    'dust'
  );
  mgPlayTone(190 + power * 180, 0.11, 'triangle', 0.06, 95);
}

function mgInitWaterfall() {
  wfTargetSeq = 0;
  const wf = {
    px: MG_WF_W / 2,
    py: MG_WF_H * 0.72,
    vx: 0,
    vy: 0,
    aimAngle: -Math.PI / 2,
    state: 'aim',       // 'aim' | 'dashing'
    charging: false,
    charge: 0,
    launchPower: 0,
    pointerPos: null,
    pointerCharging: false,
    stability: 100,     // 护体气力 0~100（耗尽则败）
    vajraQi: 0,         // 金刚劲 0~100（满 100 自动开启金刚霸体）
    vajraTimer: 0,      // 金刚霸体剩余秒数
    streak: 0,          // 连续命中破阵次数
    launchHits: 0,      // 单次冲撞击破数
    bounces: 0,         // 单次冲撞墙壁折返数
    launchCount: 0,
    totalSmashes: 0,
    idleTimer: 0,
    spikeIframes: 0,
    hitstop: 0,
    shake: 0,
    hitFlash: 0,
    refillTimer: 0.4,
    spikeTimer: MG_WF_SPIKE_BASE_INTERVAL,
    animPhase: 0,
    popupText: '',
    popupType: 'good',
    popupTimer: 0,
    targets: [],
    particles: [],
    shockwaves: [],
    trail: [],
    floats: []
  };
  minigame.waterfall = wf;
  /* 开局摆一排木人桩 + 周边石锁/铜钟，让玩家第一撞就能体验一穿多 */
  wf.targets.push(mgWfMakeTarget('wood', MG_WF_W / 2, MG_WF_H * 0.50, 0));
  wf.targets.push(mgWfMakeTarget('wood', MG_WF_W / 2, MG_WF_H * 0.37, 0));
  wf.targets.push(mgWfMakeTarget('wood', MG_WF_W / 2, MG_WF_H * 0.24, 0));
  wf.targets.push(mgWfMakeTarget('bell', MG_WF_W * 0.25, MG_WF_H * 0.32, 0));
  wf.targets.push(mgWfMakeTarget('stone', MG_WF_W * 0.76, MG_WF_H * 0.32, 0));
  wf.targets.push(mgWfMakeTarget('wood', MG_WF_W * 0.25, MG_WF_H * 0.45, 0));
  wf.targets.push(mgWfMakeTarget('wood', MG_WF_W * 0.76, MG_WF_H * 0.46, 0));
  wf.targets.push(mgWfMakeTarget('spike', MG_WF_W * 0.24, MG_WF_H * 0.68, 0));
}

function mgUpdateWaterfall(dt) {
  const wf = minigame.waterfall;
  if (!wf) return;
  const effSpeed = mgGetEffectiveSpeed();
  wf.animPhase = (wf.animPhase + dt * 4.5) % (Math.PI * 2);

  if (wf.hitFlash > 0) wf.hitFlash = Math.max(0, wf.hitFlash - dt);
  if (wf.popupTimer > 0) wf.popupTimer = Math.max(0, wf.popupTimer - dt);
  if (wf.spikeIframes > 0) wf.spikeIframes = Math.max(0, wf.spikeIframes - dt);
  if (wf.shake > 0) wf.shake = Math.max(0, wf.shake - dt * 32);
  if (wf.vajraTimer > 0) {
    wf.vajraTimer = Math.max(0, wf.vajraTimer - dt);
  }

  /* 粒子、冲击波、飘字在顿帧外也流畅收尾，顿帧仅冻住物理移动 */
  for (let i = wf.particles.length - 1; i >= 0; i--) {
    const p = wf.particles[i];
    p.life -= dt;
    if (p.life <= 0) { wf.particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-4.2 * dt);
    p.vy *= Math.exp(-4.2 * dt);
    p.rot += p.vrot * dt;
  }
  for (let i = wf.shockwaves.length - 1; i >= 0; i--) {
    const sw = wf.shockwaves[i];
    sw.life -= dt;
    if (sw.life <= 0) { wf.shockwaves.splice(i, 1); continue; }
    const prog = 1 - sw.life / sw.maxLife;
    sw.r = 16 + (sw.maxR - 16) * (1 - Math.pow(1 - prog, 2));
  }
  for (let i = wf.floats.length - 1; i >= 0; i--) {
    const fl = wf.floats[i];
    fl.life -= dt;
    fl.y -= 28 * dt;
    if (fl.life <= 0) wf.floats.splice(i, 1);
  }
  for (let i = wf.trail.length - 1; i >= 0; i--) {
    wf.trail[i].life -= dt;
    if (wf.trail[i].life <= 0) wf.trail.splice(i, 1);
  }

  if (wf.hitstop > 0) {
    wf.hitstop = Math.max(0, wf.hitstop - dt);
    return;
  }

  /* 瞄准方向控制：键盘左右旋转，指针直接指向目标 */
  const rotInput = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  if (rotInput !== 0) {
    wf.pointerPos = null;
    wf.aimAngle += rotInput * 2.75 * dt;
  } else if (wf.pointerPos) {
    const dx = wf.pointerPos.x - wf.px;
    const dy = wf.pointerPos.y - wf.py;
    if (dx * dx + dy * dy > 64) {
      wf.aimAngle = Math.atan2(dy, dx);
    }
  }

  const holdingCharge = !!(minigame.keys.charge || wf.pointerCharging);
  const curSpd = Math.hypot(wf.vx, wf.vy);

  /* 蓄力流转：无论静止或高速移动中，均可随时按住蓄力、松手弹出改向 */
  if (wf.charging) {
    wf.charge = Math.min(1, wf.charge + dt / MG_WF_CHARGE_TIME);
    if (!holdingCharge) {
      mgWfLaunch();
    }
  } else if (holdingCharge) {
    wf.charging = true;
    wf.charge = Math.max(wf.charge, 0.08);
  }

  if (wf.state === 'aim') {
    if (!wf.charging) wf.idleTimer += dt;
  } else if (wf.state === 'dashing') {
    /* 残影拖尾 */
    if (curSpd > 140) {
      wf.trail.push({
        x: wf.px,
        y: wf.py,
        r: MG_WF_PLAYER_R * (wf.vajraTimer > 0 ? 1.15 : 0.92),
        vajra: wf.vajraTimer > 0,
        life: 0.22,
        maxLife: 0.22
      });
      if (wf.trail.length > 26) wf.trail.shift();
    }

    /* 子步进物理，防止高速穿模 */
    const stepDist = curSpd * dt;
    const steps = Math.max(1, Math.min(10, Math.ceil(stepDist / 6)));
    const subDt = dt / steps;
    for (let s = 0; s < steps; s++) {
      wf.px += wf.vx * subDt;
      wf.py += wf.vy * subDt;

      /* 演武场四壁高弹性折返 */
      let bounced = false;
      if (wf.px - MG_WF_PLAYER_R < MG_WF_ARENA_L) {
        wf.px = MG_WF_ARENA_L + MG_WF_PLAYER_R;
        wf.vx = Math.abs(wf.vx) * 0.98;
        bounced = true;
      } else if (wf.px + MG_WF_PLAYER_R > MG_WF_ARENA_R) {
        wf.px = MG_WF_ARENA_R - MG_WF_PLAYER_R;
        wf.vx = -Math.abs(wf.vx) * 0.98;
        bounced = true;
      }
      if (wf.py - MG_WF_PLAYER_R < MG_WF_ARENA_T) {
        wf.py = MG_WF_ARENA_T + MG_WF_PLAYER_R;
        wf.vy = Math.abs(wf.vy) * 0.98;
        bounced = true;
      } else if (wf.py + MG_WF_PLAYER_R > MG_WF_ARENA_B) {
        wf.py = MG_WF_ARENA_B - MG_WF_PLAYER_R;
        wf.vy = -Math.abs(wf.vy) * 0.98;
        bounced = true;
      }
        if (bounced) {
          wf.bounces += 1;
          wf.shake = Math.max(wf.shake, 2.5);
          mgWfSpawnParticles(wf, wf.px, wf.py, '#c8d2cb', 5, 40, 120, 'dust');
          mgPlayTone(165, 0.05, 'sine', 0.035, 120);
        }

        /* 撞击目标检测（按快照 ID 遍历，避免钟鸣震波或破阵清场改写数组导致越界） */
        const targetIds = wf.targets.map(item => item && item.id);
        for (let ti = 0; ti < targetIds.length; ti++) {
          const i = wf.targets.findIndex(item => item && item.id === targetIds[ti]);
          if (i < 0) continue;
          const t = wf.targets[i];
          if (!t || t.hitCd > 0) continue;
          const dx = wf.px - t.x;
          const dy = wf.py - t.y;
          const dist = Math.hypot(dx, dy);
          const minDist = MG_WF_PLAYER_R + t.r;
          if (dist < minDist) {
            const nx = dist > 0.001 ? dx / dist : 1;
            const ny = dist > 0.001 ? dy / dist : 0;
            const speedNow = Math.hypot(wf.vx, wf.vy);

            if (t.type === 'spike') {
              if (wf.vajraTimer > 0) {
                wf.vx *= 0.94;
                wf.vy *= 0.94;
                mgWfDestroyTarget(wf, i, false);
              } else {
                /* 推离并弹开 */
                wf.px = t.x + nx * (minDist + 1);
                wf.py = t.y + ny * (minDist + 1);
                const dot = wf.vx * nx + wf.vy * ny;
                if (dot < 0) {
                  wf.vx = (wf.vx - 2 * dot * nx) * 0.92;
                  wf.vy = (wf.vy - 2 * dot * ny) * 0.92;
                }
                t.hitCd = 0.25;
                if (wf.spikeIframes <= 0) {
                  wf.spikeIframes = 0.42;
                  wf.stability = Math.max(0, wf.stability - 15);
                  wf.streak = 0;
                  wf.hitFlash = 0.48;
                  wf.shake = Math.max(wf.shake, 9);
                  wf.hitstop = Math.max(wf.hitstop, 0.04);
                  mgWfSpawnParticles(wf, t.x + nx * t.r, t.y + ny * t.r, '#e55c4a', 14, 90, 240, 'spark');
                  mgWfAddFloat(wf, t.x, t.y - 10, '铁刺反震 -15%', '#ff998a', 13);
                  wf.popupText = '撞上铁蒺藜 · 气力 -15% · 连破重置';
                  wf.popupType = 'bad';
                  wf.popupTimer = 1.25;
                  mgPlayTone(105, 0.18, 'sawtooth', 0.07, 62);
                }
              }
              continue;
            }

            if (t.type === 'wood') {
              /* 木人桩：中高蓄力一穿而过，无/极低蓄力碰撞后大幅衰减 */
              const woodDrag = (wf.vajraTimer <= 0 && wf.launchPower < 0.28) ? 0.58 : 0.95;
              wf.vx *= woodDrag;
              wf.vy *= woodDrag;
              mgWfDestroyTarget(wf, i, false);
              continue;
            }

            if (t.type === 'bell') {
              /* 古铜钟：金刚霸体下直接震碎穿透不弹开；常态震响清场并高弹折返 */
              if (wf.vajraTimer > 0) {
                wf.vx *= 0.94;
                wf.vy *= 0.94;
              } else {
                const dot = wf.vx * nx + wf.vy * ny;
                if (dot < 0) {
                  wf.vx = (wf.vx - 1.9 * dot * nx) * 0.96;
                  wf.vy = (wf.vy - 1.9 * dot * ny) * 0.96;
                }
              }
              mgWfDestroyTarget(wf, i, false);
              continue;
            }

            /* 青石锁 / 玄铁碑：无/极低蓄力无法撼动重障，中高蓄力维持原有破防力度 */
            if (wf.vajraTimer <= 0 && wf.launchPower < 0.25) {
              wf.px = t.x + nx * (minDist + 1);
              wf.py = t.y + ny * (minDist + 1);
              const dot = wf.vx * nx + wf.vy * ny;
              if (dot < 0) {
                wf.vx = (wf.vx - 2 * dot * nx) * 0.72;
                wf.vy = (wf.vy - 2 * dot * ny) * 0.72;
              }
              t.hitCd = 0.16;
              t.flash = 0.12;
              wf.shake = Math.max(wf.shake, 2.5);
              mgWfSpawnParticles(wf, t.x + nx * t.r, t.y + ny * t.r, '#b6beb8', 5, 40, 120, 'dust');
              mgWfAddFloat(wf, t.x, t.y - 8, '蓄力不足', '#cbd5ce', 11);
              mgPlayTone(160, 0.06, 'sine', 0.03, 110);
              continue;
            }
            const dmg = wf.vajraTimer > 0
              ? t.hp
              : (wf.launchPower >= 0.76 && speedNow >= 340 ? 2 : 1);
            t.hp -= dmg;
            t.flash = 0.22;
            t.hitCd = 0.14;
            if (t.hp <= 0) {
              if (wf.vajraTimer > 0 || wf.launchPower >= 0.76) {
                wf.vx *= 0.88;
                wf.vy *= 0.88;
              } else {
                const dot = wf.vx * nx + wf.vy * ny;
                if (dot < 0) {
                  wf.vx = (wf.vx - 2 * dot * nx) * 0.97;
                  wf.vy = (wf.vy - 2 * dot * ny) * 0.97;
                }
              }
              mgWfDestroyTarget(wf, i, false);
            } else {
              /* 破损未碎：高弹性借力弹射 */
              wf.px = t.x + nx * (minDist + 1);
              wf.py = t.y + ny * (minDist + 1);
              const dot = wf.vx * nx + wf.vy * ny;
              if (dot < 0) {
                const boost = Math.max(1.06, 380 / Math.max(1, speedNow));
                wf.vx = (wf.vx - 2 * dot * nx) * 0.98 * Math.min(1.22, boost);
                wf.vy = (wf.vy - 2 * dot * ny) * 0.98 * Math.min(1.22, boost);
              }
              const def = MG_WF_TARGETS[t.type];
              const chipScore = (def.hitScore || 0.5) * MG_WF_SCORE_MULT * mgGetScoreRate(minigame.elapsedSec) * mgGetWfStreakMult(wf.streak + 1);
              minigame.score += chipScore;
              wf.launchHits += 1;
              wf.stability = Math.min(100, wf.stability + 1.2 * MG_WF_HEAL_MULT);
              if (wf.vajraTimer <= 0) {
                wf.vajraQi = Math.min(100, wf.vajraQi + 8 * MG_WF_QI_GAIN_MULT);
                if (wf.vajraQi >= 100) mgWfActivateVajra(wf);
              }
              wf.shake = Math.max(wf.shake, 5.5);
              wf.hitstop = Math.max(wf.hitstop, 0.028);
              mgWfSpawnParticles(wf, t.x + nx * t.r, t.y + ny * t.r, '#d9d4c2', 9, 70, 210, 'spark');
              mgWfAddFloat(wf, t.x, t.y - 8, `裂石 +${chipScore.toFixed(1)}`, '#dce6df', 11.5);
              mgPlayTone(260, 0.08, 'square', 0.045, 150);
            }
          }
        }
      }

    /* 空气与地面阻尼（保留更足的滑行惯性与弹性） */
    const drag = wf.vajraTimer > 0 ? 0.92 : 1.12;
    wf.vx *= Math.exp(-drag * dt);
    wf.vy *= Math.exp(-drag * dt);

    if (Math.hypot(wf.vx, wf.vy) <= MG_WF_READY_SPEED) {
      wf.vx = 0;
      wf.vy = 0;
      wf.state = 'aim';
      if (wf.launchHits > 0) {
        wf.streak += 1;
        if (wf.launchHits >= 3) {
          wf.popupText = `一冲${wf.launchHits}破 · 连破 ×${mgGetWfStreakMult(wf.streak).toFixed(2)}`;
          wf.popupType = 'good';
          wf.popupTimer = 1.1;
        }
      } else {
        mgWfHandleEmptyDash(wf);
      }
      wf.launchHits = 0;
      wf.bounces = 0;
    }
  }

  /* 场上目标更新（游移 + 受击闪白 + 出生缩放） */
  for (let i = 0; i < wf.targets.length; i++) {
    const t = wf.targets[i];
    if (t.hitCd > 0) t.hitCd = Math.max(0, t.hitCd - dt);
    if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
    if (t.spawnAnim > 0) t.spawnAnim = Math.max(0, t.spawnAnim - dt * 4.5);
    if (t.vx || t.vy) {
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      if (t.x - t.r < MG_WF_ARENA_L + 8) { t.x = MG_WF_ARENA_L + 8 + t.r; t.vx = Math.abs(t.vx); }
      if (t.x + t.r > MG_WF_ARENA_R - 8) { t.x = MG_WF_ARENA_R - 8 - t.r; t.vx = -Math.abs(t.vx); }
      if (t.y - t.r < MG_WF_ARENA_T + 8) { t.y = MG_WF_ARENA_T + 8 + t.r; t.vy = Math.abs(t.vy); }
      if (t.y + t.r > MG_WF_ARENA_B - 8) { t.y = MG_WF_ARENA_B - 8 - t.r; t.vy = -Math.abs(t.vy); }
    }
  }

  /* 定时补齐目标阵型（不补铁蒺藜） */
  wf.refillTimer -= dt;
  if (wf.refillTimer <= 0) {
    mgWfRefillBoard(wf);
    wf.refillTimer = 0.85;
  }

  /* 铁蒺藜独立定时生成：不自动补齐、无数量上限，基础每 7 秒 1 个，每秒提升 2.5% 速度，上限 250% */
  const spikeSpawnRate = Math.min(MG_WF_SPIKE_MAX_RATE, 1 + (minigame.elapsedSec || 0) * MG_WF_SPIKE_RATE_PER_SEC);
  wf.spikeTimer -= dt * spikeSpawnRate;
  if (wf.spikeTimer <= 0) {
    wf.spikeTimer += MG_WF_SPIKE_BASE_INTERVAL;
    mgWfSpawnRandomTarget(wf, 'spike');
  }

  /* 护体气力随时间消耗（在先前基础下提升 30% 扣减速度，随时间系数每秒提升 2%；冲撞期间损耗减缓，久站不动损耗加快） */
  const drainTimeMult = mgGetSpeedTimeMult(minigame.elapsedSec, 'waterfall');
  const baseDrain = (4.2 + minigame.baseSpeed * 1.65) * 0.5 * 1.35 * 0.75 * 1.3 * drainTimeMult;
  const stateMult = wf.vajraTimer > 0 ? 0.55
    : wf.state === 'dashing' ? 0.72
    : wf.idleTimer > 2.0 ? 1.45 : 1.0;
  wf.stability = Math.max(0, wf.stability - baseDrain * stateMult * dt);

  if (wf.stability <= 0) {
    mgTriggerGameOver('护体气力耗尽，铁山势竭');
  }
}

/* ============================================================================
   4. 对影试招（招式：1v1 走位躲红区 + 贴脸抓破绽，攻速上限 3 刀/秒，连势不封顶，不回血）
   ============================================================================ */
function mgDistPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function mgDuelWrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function mgDuelClampArena(ent, padExtra = 0) {
  const r = (ent.r || 14) + padExtra;
  const minX = MG_DUEL_ARENA_PAD + r;
  const maxX = MG_INK_W - MG_DUEL_ARENA_PAD - r;
  const minY = MG_DUEL_ARENA_TOP + r;
  const maxY = MG_INK_H - MG_DUEL_ARENA_PAD - r;
  ent.x = Math.max(minX, Math.min(maxX, ent.x));
  ent.y = Math.max(minY, Math.min(maxY, ent.y));
}

function mgInitInkslash() {
  minigame.inkslash = {
    focus: MG_INK_MAX_FOCUS,
    maxFocus: MG_INK_MAX_FOCUS,
    streak: 0,
    totalHits: 0,
    breaks: 0,
    pointerTarget: null,
    lastTapAt: 0,
    lastTapX: 0,
    lastTapY: 0,
    player: {
      x: MG_INK_W / 2,
      y: 382,
      r: MG_DUEL_PLAYER_R,
      facing: -Math.PI / 2,
      moveDx: 0,
      moveDy: -1,
      attackCd: 0,
      slashSide: 1,
      dashCharges: MG_DUEL_DASH_MAX_CHARGES,
      dashMaxCharges: MG_DUEL_DASH_MAX_CHARGES,
      dashRecharge: 0,
      dashCd: 0,
      dashTimer: 0,
      dashVx: 0,
      dashVy: 0,
      dashIframes: 0,
      insightWindow: 0,
      dashChainTimer: 0,
      invulnTimer: 0,
      hurtBlinkTimer: 0,
      insightTimer: 0
    },
    boss: {
      x: MG_INK_W / 2,
      y: 192,
      r: MG_DUEL_BOSS_R,
      facing: Math.PI / 2,
      state: 'chase', // 'chase' | 'telegraph' | 'strike' | 'vuln' | 'stagger'
      timer: 0.75,
      maxTimer: 0.75,
      posture: 0,
      maxPosture: MG_DUEL_BASE_POSTURE,
      attack: null,
      followupQueue: [],
      vulnHitCount: 0,
      lastPattern: '',
      hitFlash: 0
    },
    waves: [],
    waveTimer: 46,
    slashes: [],
    afterimages: [],
    sparks: [],
    floatTexts: [],
    hurtFlash: 0,
    insightFlash: 0,
    popupText: '',
    popupTimer: 0
  };
}

function mgAddInkSparks(x, y, color, count = 10) {
  const ink = minigame.inkslash;
  if (!ink) return;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const spd = 65 + Math.random() * 145;
    ink.sparks.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 2 + Math.random() * 2.2,
      life: 0.28 + Math.random() * 0.22,
      maxLife: 0.50,
      color
    });
  }
}

function mgDuelAddFloat(ink, x, y, text, color = '#f0d89d') {
  ink.floatTexts.push({
    x: Math.max(36, Math.min(MG_INK_W - 36, x)),
    y,
    text,
    color,
    life: 0.78,
    maxLife: 0.78
  });
}

function mgDuelTakeDamage(ink, msg) {
  const p = ink.player;
  if (p.invulnTimer > 0 || p.dashIframes > 0 || p.dashTimer > 0) return;
  ink.focus = Math.max(0, ink.focus - 1);
  ink.streak = 0;
  p.invulnTimer = 0.78;
  p.hurtBlinkTimer = 0.78;
  p.insightTimer = 0;
  ink.hurtFlash = 0.42;
  ink.popupText = msg;
  ink.popupTimer = 1.2;
  mgAddInkSparks(p.x, p.y, '#ef4444', 18);
  mgPlayTone(155, 0.16, 'sawtooth', 0.06, 90);
  if (ink.focus <= 0) {
    mgTriggerGameOver('护体心神耗尽，败于剑影宗师');
  }
}

function mgDuelTriggerInsight(ink) {
  const p = ink.player;
  p.dashCharges = p.dashMaxCharges || MG_DUEL_DASH_MAX_CHARGES;
  p.dashRecharge = 0;
  p.dashCd = 0;
  p.invulnTimer = Math.max(p.invulnTimer, 0.65);
  p.dashIframes = Math.max(p.dashIframes, MG_DUEL_DASH_IFRAMES);
  p.insightTimer = MG_DUEL_INSIGHT_DUR;
  ink.insightFlash = 0.36;
  ink.popupText = '⚡ 识破！闪避回满 · 2秒内积分 +50%';
  ink.popupTimer = 1.25;
  mgAddInkSparks(p.x, p.y, '#6ee7b7', 16);
  mgDuelAddFloat(ink, p.x, p.y - 18, '⚡ 识破', '#6ee7b7');
  mgPlayTone(659, 0.10, 'triangle', 0.06, 988);
}

function mgDuelDash(dirX, dirY) {
  const ink = minigame.inkslash;
  if (!ink || minigame.state !== 'PLAYING') return;
  const p = ink.player;
  if (p.dashCharges <= 0 || p.dashTimer > 0.06) return;

  let dx = 0;
  let dy = 0;
  if (typeof dirX === 'number' && typeof dirY === 'number' && (dirX * dirX + dirY * dirY) > 1e-4) {
    dx = dirX;
    dy = dirY;
  } else {
    dx = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
    dy = (minigame.keys.down ? 1 : 0) - (minigame.keys.up ? 1 : 0);
    if (dx === 0 && dy === 0 && ink.pointerTarget) {
      const pdx = ink.pointerTarget.x - p.x;
      const pdy = ink.pointerTarget.y - p.y;
      const pd = Math.hypot(pdx, pdy);
      if (pd > 6) { dx = pdx / pd; dy = pdy / pd; }
    }
    if (dx === 0 && dy === 0) {
      dx = p.moveDx || Math.cos(p.facing);
      dy = p.moveDy || Math.sin(p.facing);
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  dx /= len;
  dy /= len;

  const isChainedDash = (p.dashChainTimer || 0) > 0;
  const spd = MG_DUEL_DASH_DIST / MG_DUEL_DASH_DUR;
  p.dashVx = dx * spd;
  p.dashVy = dy * spd;
  p.dashTimer = MG_DUEL_DASH_DUR;
  p.dashIframes = MG_DUEL_DASH_IFRAMES;
  p.insightWindow = isChainedDash ? MG_DUEL_CHAIN_INSIGHT_WINDOW : MG_DUEL_INSIGHT_WINDOW;
  p.dashChainTimer = MG_DUEL_DASH_CHAIN_WINDOW;
  p.dashCharges = Math.max(0, p.dashCharges - 1);
  p.dashCd = p.dashCharges < (p.dashMaxCharges || MG_DUEL_DASH_MAX_CHARGES)
    ? Math.max(0, MG_DUEL_DASH_CD - (p.dashRecharge || 0))
    : 0;
  p.facing = Math.atan2(dy, dx);
  mgPlayTone(440, 0.07, 'sine', 0.045, 620);
}

function mgDuelGetComboChance(elapsedSec = minigame.elapsedSec) {
  const t = Math.max(0, Number(elapsedSec) || 0);
  if (t < 40) return 0;
  return Math.min(1, 0.20 + ((t - 40) / 110) * 0.80);
}

function mgDuelGetTripleComboChance(elapsedSec = minigame.elapsedSec) {
  const t = Math.max(0, Number(elapsedSec) || 0);
  if (t < 80) return 0;
  return Math.min(1, 0.25 + ((t - 80) / 120) * 0.75);
}

function mgDuelBuildAttack(ink, forcedType = null, opts = null) {
  const b = ink.boss;
  const p = ink.player;
  const t = minigame.elapsedSec;
  const effSpeed = mgGetEffectiveSpeed();
  const isFollowup = !!(opts && opts.isFollowup);
  const angleToP = Math.atan2(p.y - b.y, p.x - b.x);
  b.facing = angleToP;

  let type = forcedType;
  let useTriple = !!(opts && opts.useTriple);
  if (!type) {
    const comboChance = mgDuelGetComboChance(t);
    const comboPool = [];
    if (t >= 40) comboPool.push('thrust_combo');
    if (t >= 52) comboPool.push('double_sweep');
    if (t >= 90) comboPool.push('cross');

    let pool;
    if (comboPool.length > 0 && Math.random() < comboChance) {
      pool = comboPool;
    } else {
      pool = ['lunge', 'thrust', 'sweep', 'slam'];
      if (t >= 18) pool.push('rain');
      if (t >= 34 && t < 90) pool.push('cross');
      if (t >= 60) pool.push('mizi');
      if (t >= 90) pool.push('sword_qi');
    }
    const filtered = pool.filter(k => k !== b.lastPattern);
    const pick = filtered.length ? filtered : pool;
    type = pick[Math.floor(Math.random() * pick.length)];
    b.lastPattern = type;
    if (!opts || typeof opts.useTriple !== 'boolean') {
      useTriple = Math.random() < mgDuelGetTripleComboChance(t);
    }
  }

  const speedScale = Math.pow(effSpeed, 0.41) * (1 + Math.min(0.40, t * 0.0028));
  const vulnScale = Math.pow(effSpeed, 0.21) * (1 + Math.min(0.25, t * 0.0016));

  /* 40 秒起解锁：突刺 + 其他技能的连锁招式（80 秒起概率升级为三连连锁，200 秒起必定三连） */
  if (type === 'thrust_combo') {
    const leadType = Math.random() < 0.55 ? 'lunge' : 'thrust';
    const followPool = ['sweep', 'slam', 'cross'];
    if (t >= 60) followPool.push('mizi');
    if (t >= 90) followPool.push('sword_qi');
    const followType = followPool[Math.floor(Math.random() * followPool.length)];
    const followNameMap = {
      sweep: '连锁·横扫千军',
      slam: '连锁·重劈震地',
      cross: '连锁·十字斩',
      mizi: '连锁·米字斩',
      sword_qi: '连锁·裂空剑气'
    };
    const queue = [{ type: followType, name: followNameMap[followType] || '连锁追击' }];
    if (useTriple) {
      const thirdPool = followPool.filter(k => k !== followType);
      const thirdType = thirdPool[Math.floor(Math.random() * thirdPool.length)] || followType;
      queue.push({ type: thirdType, name: `绝杀·${(followNameMap[thirdType] || '追击').replace('连锁·', '')}` });
    }
    const leadAtk = mgDuelBuildAttack(ink, leadType, { isFollowup: false });
    leadAtk.name = leadType === 'lunge' ? '连诀·疾影折返刺' : '连诀·破军突刺';
    leadAtk.teleDur = Math.max(0.44, leadAtk.teleDur * 0.92);
    leadAtk.followupQueue = queue;
    return leadAtk;
  }

  if (type === 'lunge') {
    /* 疾影突刺：突刺而出后迅速沿路径折返，范围与速度随时间推移温和增强 */
    const dist = 275 + Math.min(55, t * 0.45);
    const endPos = { x: b.x + Math.cos(angleToP) * dist, y: b.y + Math.sin(angleToP) * dist, r: b.r };
    mgDuelClampArena(endPos, 4);
    const dur = Math.max(0.42, (isFollowup ? 0.54 : 0.78) / speedScale);
    return {
      type: 'thrust',
      isLunge: true,
      rebound: true,
      rebounded: false,
      name: '疾影折返刺',
      x1: b.x, y1: b.y,
      x2: endPos.x, y2: endPos.y,
      halfW: 19 + Math.min(6, t * 0.04),
      teleDur: dur,
      strikeDur: 0.25,
      vulnDur: Math.max(0.76, 1.15 / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }

  if (type === 'thrust') {
    const dist = 240 + Math.min(60, t * 0.45);
    const endPos = { x: b.x + Math.cos(angleToP) * dist, y: b.y + Math.sin(angleToP) * dist, r: b.r };
    mgDuelClampArena(endPos, 4);
    const dur = Math.max(0.46, (isFollowup ? 0.60 : 0.92) / speedScale);
    return {
      type: 'thrust',
      name: '破军突刺',
      x1: b.x, y1: b.y,
      x2: endPos.x, y2: endPos.y,
      halfW: 22 + Math.min(6, t * 0.045),
      teleDur: dur,
      strikeDur: 0.18,
      vulnDur: Math.max(0.78, 1.20 / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'sweep' || type === 'double_sweep') {
    const isDouble = type === 'double_sweep';
    const isTriple = isDouble && useTriple;
    const dur = Math.max(0.44, (isFollowup ? 0.58 : 0.88) / speedScale);
    const followupQueue = isDouble
      ? (isTriple
        ? [{ type: 'sweep', name: '回风三连·二斩' }, { type: 'sweep', name: '回风三连·终斩' }]
        : [{ type: 'sweep', name: '回风二连·续斩' }])
      : [];
    return {
      type: 'sweep',
      name: isTriple ? '回风三连斩' : (isDouble ? '回风二连斩' : '横扫千军'),
      cx: b.x, cy: b.y,
      angle: angleToP,
      halfArc: 1.24 + Math.min(0.30, t * 0.0020), // 随时间由 ~142° 温和扩大至 ~176°
      radius: 138 + Math.min(28, t * 0.20),
      teleDur: dur,
      strikeDur: 0.18,
      vulnDur: Math.max(0.82, (isDouble || isFollowup ? 1.32 : 1.18) / vulnScale),
      followupQueue,
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'slam') {
    const distP = Math.hypot(p.x - b.x, p.y - b.y);
    const leap = distP > (t >= 60 ? 96 : 115);
    const tx = leap ? p.x : b.x;
    const ty = leap ? p.y : b.y;
    const target = { x: tx, y: ty, r: b.r };
    mgDuelClampArena(target, 6);
    const dur = Math.max(0.50, (isFollowup ? 0.62 : 0.98) / speedScale);
    return {
      type: 'slam',
      name: leap ? '踏岳重劈' : '裂地重劈',
      cx: target.x, cy: target.y,
      radius: 112 + Math.min(26, t * 0.18),
      leapTarget: leap,
      startX: b.x, startY: b.y,
      teleDur: dur,
      strikeDur: 0.20,
      vulnDur: Math.max(0.80, (isFollowup ? 1.28 : 1.22) / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'rain') {
    const count = t >= 140 ? 7 : (t >= 105 ? 6 : (t >= 75 ? 5 : (t >= 45 ? 4 : 3)));
    const circR = 44 + Math.min(6, t * 0.04);
    const circles = [{ x: p.x, y: p.y, r: circR }];
    if (t >= 90 && count >= 2) {
      const pre = { x: p.x + (p.moveDx || 0) * 52, y: p.y + (p.moveDy || 0) * 52, r: circR };
      mgDuelClampArena(pre, 8);
      circles.push({ x: Math.round(pre.x), y: Math.round(pre.y), r: circR });
    }
    for (let i = circles.length; i < count; i++) {
      let cx = MG_DUEL_ARENA_PAD + 56 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 56) * 2);
      let cy = MG_DUEL_ARENA_TOP + 56 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 112);
      for (let tries = 0; tries < 25; tries++) {
        const tx = MG_DUEL_ARENA_PAD + 56 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 56) * 2);
        const ty = MG_DUEL_ARENA_TOP + 56 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 112);
        if (circles.every(c => Math.hypot(tx - c.x, ty - c.y) >= 68)) { cx = tx; cy = ty; break; }
      }
      circles.push({ x: Math.round(cx), y: Math.round(cy), r: circR });
    }
    const dur = Math.max(0.54, 1.04 / speedScale);
    return {
      type: 'rain',
      name: '万剑点名',
      circles,
      teleDur: dur,
      strikeDur: 0.20,
      vulnDur: Math.max(0.78, 1.14 / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'mizi') {
    /* 60 秒起解锁：米字斩（横竖 + 两斜共 4 道全穿剑痕，随时间温和加宽） */
    const extraT = Math.max(0, t - 60);
    const dur = Math.max(0.60, (isFollowup ? 0.76 : 1.16) / speedScale);
    const tilt = (opts && typeof opts.forcedAngle === 'number')
      ? opts.forcedAngle
      : (t >= 115 && Math.random() < 0.5 ? Math.PI / 8 : 0);
    return {
      type: 'mizi',
      name: '八方米字斩',
      cx: b.x, cy: b.y,
      angle: tilt,
      halfW: 14 + Math.min(4, extraT * 0.045),
      len: 460,
      teleDur: dur,
      strikeDur: 0.20,
      vulnDur: Math.max(0.82, (isFollowup ? 1.30 : 1.24) / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'sword_qi') {
    /* 90 秒起解锁：挥出扇形裂空剑气（135 秒后升级为五道重剑气） */
    const extraT = Math.max(0, t - 90);
    const dur = Math.max(0.48, (isFollowup ? 0.60 : 0.92) / speedScale);
    const fiveWaves = t >= 135;
    return {
      type: 'sword_qi',
      name: fiveWaves ? '五绝裂空剑气' : '裂空剑气',
      cx: b.x, cy: b.y,
      angle: angleToP,
      halfArc: 0.92 + Math.min(0.20, extraT * 0.0028),
      radius: 96 + Math.min(20, extraT * 0.24),
      waveAngles: fiveWaves ? [-0.56, -0.28, 0, 0.28, 0.56] : [-0.36, 0, 0.36],
      waveSpeed: 295 + effSpeed * 40 + Math.min(55, extraT * 0.65),
      waveRadius: fiveWaves ? 18 : 16,
      wavesSpawned: false,
      teleDur: dur,
      strikeDur: 0.18,
      vulnDur: Math.max(0.80, (isFollowup ? 1.28 : 1.20) / vulnScale),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  /* cross: 十字纵横斩（90 秒后变为错位十×连环斩，配合三连概率可演变为十字三连斩） */
  const baseAng = (opts && typeof opts.forcedAngle === 'number')
    ? opts.forcedAngle
    : (Math.random() < 0.5 ? 0 : Math.PI / 4);
  const dur = Math.max(0.50, (isFollowup ? 0.64 : 1.00) / speedScale);
  const doubleCross = !isFollowup && t >= 90;
  const tripleCross = doubleCross && useTriple;
  const crossQueue = !doubleCross ? []
    : (tripleCross
      ? [
        { type: 'cross', name: '十字连环·变阵', forcedAngle: baseAng + Math.PI / 4 },
        { type: 'cross', name: '十字三连·绝阵', forcedAngle: baseAng + Math.PI / 8 }
      ]
      : [{ type: 'cross', name: '十字连环·变阵', forcedAngle: baseAng + Math.PI / 4 }]);
  return {
    type: 'cross',
    name: tripleCross ? '十字三连斩' : (doubleCross ? '十字连环斩' : '十字纵横斩'),
    cx: b.x, cy: b.y,
    angle: baseAng,
    halfW: 20 + Math.min(6, t * 0.04),
    len: 460,
    teleDur: dur,
    strikeDur: 0.19,
    vulnDur: Math.max(0.80, (isFollowup || doubleCross ? 1.28 : 1.20) / vulnScale),
    followupQueue: crossQueue,
    dealtDamage: false,
    perfectDodged: false
  };
}

function mgDuelCheckAttackHit(atk, px, py, pr) {
  if (!atk) return false;
  if (atk.type === 'thrust') {
    return mgDistPointToSegment(px, py, atk.x1, atk.y1, atk.x2, atk.y2) <= atk.halfW + pr - 2;
  }
  if (atk.type === 'sweep' || atk.type === 'sword_qi') {
    const dx = px - atk.cx;
    const dy = py - atk.cy;
    const dist = Math.hypot(dx, dy);
    if (dist > atk.radius + pr - 3) return false;
    if (dist <= 18) return true;
    const diff = Math.abs(mgDuelWrapAngle(Math.atan2(dy, dx) - atk.angle));
    return diff <= atk.halfArc + 0.06;
  }
  if (atk.type === 'slam') {
    return Math.hypot(px - atk.cx, py - atk.cy) <= atk.radius + pr - 3;
  }
  if (atk.type === 'rain') {
    for (let i = 0; i < atk.circles.length; i++) {
      const c = atk.circles[i];
      if (Math.hypot(px - c.x, py - c.y) <= c.r + pr - 3) return true;
    }
    return false;
  }
  if (atk.type === 'cross' || atk.type === 'mizi') {
    const lines = atk.type === 'mizi' ? 4 : 2;
    const step = atk.type === 'mizi' ? (Math.PI / 4) : (Math.PI / 2);
    for (let k = 0; k < lines; k++) {
      const a = atk.angle + k * step;
      const ca = Math.cos(a) * atk.len;
      const sa = Math.sin(a) * atk.len;
      if (mgDistPointToSegment(px, py, atk.cx - ca, atk.cy - sa, atk.cx + ca, atk.cy + sa) <= atk.halfW + pr - 2) {
        return true;
      }
    }
    return false;
  }
  return false;
}

function mgDuelSpawnAmbientWave(ink) {
  const effSpeed = mgGetEffectiveSpeed();
  const t = minigame.elapsedSec || 0;
  const warnDur = Math.max(0.50, 0.68 - Math.max(0, t - 55) * 0.0015);
  const spawnOne = forcedSide => {
    const side = typeof forcedSide === 'number' ? forcedSide : Math.floor(Math.random() * 4);
    let x, y, dx, dy;
    if (side === 0) {
      x = MG_DUEL_ARENA_PAD;
      y = MG_DUEL_ARENA_TOP + 45 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 90);
      dx = 1; dy = (Math.random() - 0.5) * 0.42;
    } else if (side === 1) {
      x = MG_INK_W - MG_DUEL_ARENA_PAD;
      y = MG_DUEL_ARENA_TOP + 45 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 90);
      dx = -1; dy = (Math.random() - 0.5) * 0.42;
    } else if (side === 2) {
      x = MG_DUEL_ARENA_PAD + 45 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 45) * 2);
      y = MG_DUEL_ARENA_TOP;
      dx = (Math.random() - 0.5) * 0.42; dy = 1;
    } else {
      x = MG_DUEL_ARENA_PAD + 45 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 45) * 2);
      y = MG_INK_H - MG_DUEL_ARENA_PAD;
      dx = (Math.random() - 0.5) * 0.42; dy = -1;
    }
    const len = Math.hypot(dx, dy) || 1;
    ink.waves.push({
      state: 'warn',
      warnTimer: warnDur,
      maxWarn: warnDur,
      x, y,
      dx: dx / len,
      dy: dy / len,
      speed: 205 + effSpeed * 32 + Math.min(65, t * 0.28),
      r: 15,
      hit: false,
      perfectDodged: false
    });
  };
  const firstSide = Math.floor(Math.random() * 4);
  spawnOne(firstSide);
  if (t >= 120 && Math.random() < 0.45) {
    spawnOne((firstSide + 1 + Math.floor(Math.random() * 3)) % 4);
  }
  const timePressure = 1 + Math.max(0, t - 55) * 0.0045;
  ink.waveTimer = Math.max(2.5, 6.5 / (Math.pow(effSpeed, 0.36) * timePressure));
}

function mgDuelPerformPlayerSlash(ink) {
  const p = ink.player;
  const b = ink.boss;
  p.attackCd = MG_DUEL_ATTACK_CD; // 严格锁定攻速上限：每秒最多 3 刀
  p.slashSide *= -1;
  ink.totalHits++;

  const ang = Math.atan2(b.y - p.y, b.x - p.x);
  p.facing = ang;
  const isStagger = b.state === 'stagger';
  const isVuln = b.state === 'vuln';
  const hasInsight = p.insightTimer > 0;
  const insightMult = hasInsight ? MG_DUEL_INSIGHT_MULT : 1.0;

  if (isVuln && b.vulnHitCount === 0) {
    ink.streak++;
  }
  if (isVuln) b.vulnHitCount++;

  const streakMult = mgGetInkStreakMult(ink.streak);
  const rate = mgGetScoreRate(minigame.elapsedSec);
  /* 基础积分在原基础上提升 15% */
  const vulnBase = 1.05 * 0.7 * MG_BASE_SCORE_MULT;
  const staggerBase = 1.65 * 0.7 * MG_BASE_SCORE_MULT;
  const normalBase = vulnBase * 0.35;
  const baseMult = isStagger ? staggerBase : (isVuln ? vulnBase : normalBase);
  const gained = baseMult * rate * streakMult * insightMult;
  minigame.score += gained;

  b.hitFlash = 0.12;
  const slashColor = isStagger ? '#fde047' : (hasInsight ? '#6ee7b7' : (isVuln ? '#f0d89d' : '#cbd5e1'));
  ink.slashes.push({
    x: p.x + Math.cos(ang) * 26,
    y: p.y + Math.sin(ang) * 26,
    angle: ang,
    side: p.slashSide,
    radius: isStagger ? 42 : (isVuln ? 36 : 28),
    life: 0.16,
    maxLife: 0.16,
    color: slashColor
  });
  mgAddInkSparks(
    b.x - Math.cos(ang) * b.r * 0.6,
    b.y - Math.sin(ang) * b.r * 0.6,
    slashColor,
    isStagger ? 10 : (isVuln ? 7 : 4)
  );
  mgDuelAddFloat(
    ink,
    b.x + (Math.random() - 0.5) * 26,
    b.y - b.r - 8,
    `+${gained.toFixed(1)}`,
    isStagger ? '#fde047' : (hasInsight ? '#6ee7b7' : (isVuln ? '#f5e2ad' : '#cbd5e1'))
  );
  if (isVuln || isStagger) {
    mgPlayTone(isStagger ? 660 : (hasInsight ? 587 : 500), 0.06, 'triangle', 0.045, isStagger ? 820 : 620);
  } else {
    mgPlayTone(310, 0.04, 'sine', 0.025);
  }

  /* 削减 Boss 架势条（满槽触发【门户大开】硬直 2 秒，绝不回血） */
  if (!isStagger) {
    const postureDmg = (isVuln ? 16 : 4) * 0.65 * (hasInsight ? 1.35 : 1.0);
    b.posture = Math.min(b.maxPosture, b.posture + postureDmg);
    if (b.posture >= b.maxPosture) {
      ink.breaks++;
      ink.streak++;
      const breakBonus = (3.0 * 0.7 * MG_BASE_SCORE_MULT) * rate * mgGetInkStreakMult(ink.streak);
      minigame.score += breakBonus;
      b.posture = 0;
      b.maxPosture = MG_DUEL_BASE_POSTURE + ink.breaks * 25;
      b.state = 'stagger';
      b.timer = MG_DUEL_STAGGER_DUR;
      b.maxTimer = MG_DUEL_STAGGER_DUR;
      b.attack = null;
      b.followupQueue = [];
      ink.popupText = `⚔ 门户大开！破防 +${breakBonus.toFixed(1)} 分`;
      ink.popupTimer = 1.35;
      mgAddInkSparks(b.x, b.y, '#fde047', 22);
      mgPlayTone(523, 0.16, 'triangle', 0.07, 880);
    }
  }
}

function mgUpdateInkslash(dt) {
  const ink = minigame.inkslash;
  if (!ink) return;
  const p = ink.player;
  const b = ink.boss;
  const effSpeed = mgGetEffectiveSpeed();

  if (ink.hurtFlash > 0) ink.hurtFlash = Math.max(0, ink.hurtFlash - dt);
  if (ink.insightFlash > 0) ink.insightFlash = Math.max(0, ink.insightFlash - dt);
  if (ink.popupTimer > 0) ink.popupTimer = Math.max(0, ink.popupTimer - dt);
  if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
  if (p.attackCd > 0) p.attackCd = Math.max(0, p.attackCd - dt);
  const maxDashCharges = p.dashMaxCharges || MG_DUEL_DASH_MAX_CHARGES;
  if (p.dashCharges < maxDashCharges) {
    p.dashRecharge = (p.dashRecharge || 0) + dt;
    while (p.dashRecharge >= MG_DUEL_DASH_CD && p.dashCharges < maxDashCharges) {
      p.dashRecharge -= MG_DUEL_DASH_CD;
      p.dashCharges++;
    }
    if (p.dashCharges >= maxDashCharges) {
      p.dashRecharge = 0;
    }
    p.dashCd = p.dashCharges < maxDashCharges ? Math.max(0, MG_DUEL_DASH_CD - p.dashRecharge) : 0;
  } else {
    p.dashRecharge = 0;
    p.dashCd = 0;
  }

  /* 1. 玩家 360° 走位与身法闪避 */
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    ink.afterimages.push({ x: p.x, y: p.y, life: 0.22, maxLife: 0.22, color: p.insightTimer > 0 ? '#6ee7b7' : '#93c5fd' });
    p.x += p.dashVx * dt;
    p.y += p.dashVy * dt;
  } else {
    let dx = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
    let dy = (minigame.keys.down ? 1 : 0) - (minigame.keys.up ? 1 : 0);
    if (dx === 0 && dy === 0 && ink.pointerTarget) {
      const pdx = ink.pointerTarget.x - p.x;
      const pdy = ink.pointerTarget.y - p.y;
      const pd = Math.hypot(pdx, pdy);
      if (pd > 6) {
        dx = pdx / pd;
        dy = pdy / pd;
        const step = Math.min(pd, MG_DUEL_PLAYER_SPEED * dt);
        p.x += dx * step;
        p.y += dy * step;
        p.moveDx = dx;
        p.moveDy = dy;
        p.facing = Math.atan2(dy, dx);
        dx = 0; dy = 0;
      }
    }
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      p.x += dx * MG_DUEL_PLAYER_SPEED * dt;
      p.y += dy * MG_DUEL_PLAYER_SPEED * dt;
      p.moveDx = dx;
      p.moveDy = dy;
      p.facing = Math.atan2(dy, dx);
    }
  }
  mgDuelClampArena(p);

  /* 2. 剑影宗师状态机：游走 → 红区蓄力预警 → 挥招判定 → 金色破绽 / 崩防硬直 */
  const tElapsed = minigame.elapsedSec || 0;
  b.timer -= dt;
  if (b.state === 'chase') {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;
    b.facing = Math.atan2(dy, dx);
    const chaseSpd = 100 + Math.min(120, effSpeed * 27 + tElapsed * 0.32);
    if (dist > 78) {
      b.x += (dx / dist) * chaseSpd * dt;
      b.y += (dy / dist) * chaseSpd * dt;
      mgDuelClampArena(b);
    }
    if (b.timer <= 0) {
      const atk = mgDuelBuildAttack(ink);
      b.attack = atk;
      b.followupQueue = Array.isArray(atk.followupQueue) ? atk.followupQueue.slice() : [];
      b.state = 'telegraph';
      b.timer = atk.teleDur;
      b.maxTimer = atk.teleDur;
      mgPlayTone(230, 0.08, 'triangle', 0.04, 280);
    }
  } else if (b.state === 'telegraph') {
    if (b.timer <= 0) {
      const atk = b.attack;
      b.state = 'strike';
      b.timer = atk ? atk.strikeDur : 0.18;
      b.maxTimer = b.timer;
      if (atk && atk.type === 'sword_qi' && !atk.wavesSpawned) {
        atk.wavesSpawned = true;
        for (let i = 0; i < atk.waveAngles.length; i++) {
          const wa = atk.angle + atk.waveAngles[i];
          const wdx = Math.cos(wa);
          const wdy = Math.sin(wa);
          ink.waves.push({
            state: 'fly',
            warnTimer: 0,
            maxWarn: 0,
            x: atk.cx + wdx * (b.r + 6),
            y: atk.cy + wdy * (b.r + 6),
            dx: wdx,
            dy: wdy,
            speed: atk.waveSpeed,
            r: atk.waveRadius,
            hit: false,
            perfectDodged: false,
            fromBoss: true
          });
        }
        mgAddInkSparks(atk.cx, atk.cy, '#fde047', 12);
        mgPlayTone(540, 0.14, 'sawtooth', 0.055, 220);
      } else {
        mgPlayTone(180, 0.12, 'sawtooth', 0.05, 110);
      }
    }
  } else if (b.state === 'strike') {
    const atk = b.attack;
    if (atk) {
      const ratio = 1 - Math.max(0, b.timer / Math.max(0.01, b.maxTimer));
      if (atk.type === 'thrust') {
        ink.afterimages.push({ x: b.x, y: b.y, r: b.r * 0.92, life: 0.18, maxLife: 0.18, color: atk.isLunge ? '#f87171' : '#cbd5e1' });
        if (atk.rebound) {
          const u = ratio <= 0.5 ? ratio * 2 : 2 - ratio * 2;
          b.x = atk.x1 + (atk.x2 - atk.x1) * u;
          b.y = atk.y1 + (atk.y2 - atk.y1) * u;
          if (ratio >= 0.5) {
            b.facing = Math.atan2(atk.y1 - atk.y2, atk.x1 - atk.x2);
            if (!atk.rebounded) {
              atk.rebounded = true;
              mgAddInkSparks(atk.x2, atk.y2, '#fca5a5', 10);
              mgPlayTone(320, 0.09, 'sawtooth', 0.045, 190);
            }
          }
        } else {
          b.x = atk.x1 + (atk.x2 - atk.x1) * ratio;
          b.y = atk.y1 + (atk.y2 - atk.y1) * ratio;
        }
      } else if (atk.type === 'slam' && atk.leapTarget) {
        ink.afterimages.push({ x: b.x, y: b.y, r: b.r * 0.92, life: 0.18, maxLife: 0.18, color: '#f87171' });
        b.x = atk.startX + (atk.cx - atk.startX) * ratio;
        b.y = atk.startY + (atk.cy - atk.startY) * ratio;
      }
      if (!atk.perfectDodged && !atk.dealtDamage && mgDuelCheckAttackHit(atk, p.x, p.y, p.r)) {
        if (p.insightWindow > 0) {
          atk.perfectDodged = true;
          mgDuelTriggerInsight(ink);
        } else if (p.dashIframes <= 0 && p.dashTimer <= 0 && p.invulnTimer <= 0) {
          atk.dealtDamage = true;
          mgDuelTakeDamage(ink, `遭【${atk.name}】击中 · 护体 -1`);
          if (minigame.state !== 'PLAYING') return;
        }
      }
    }
    if (b.timer <= 0) {
      if (b.followupQueue && b.followupQueue.length > 0) {
        const nextSpec = b.followupQueue.shift();
        const nextAtk = mgDuelBuildAttack(ink, nextSpec.type, {
          isFollowup: true,
          forcedAngle: nextSpec.forcedAngle
        });
        if (nextSpec.name) nextAtk.name = nextSpec.name;
        b.attack = nextAtk;
        b.state = 'telegraph';
        b.timer = nextAtk.teleDur;
        b.maxTimer = nextAtk.teleDur;
        mgPlayTone(255, 0.07, 'triangle', 0.045, 320);
      } else {
        const vulnDur = (b.attack && b.attack.vulnDur) || 1.15;
        b.state = 'vuln';
        b.timer = vulnDur;
        b.maxTimer = vulnDur;
        b.attack = null;
        b.vulnHitCount = 0;
      }
    }
  } else if (b.state === 'vuln') {
    if (b.timer <= 0) {
      b.state = 'chase';
      b.timer = Math.max(0.22, 0.68 / (Math.pow(effSpeed, 0.32) * (1 + Math.min(0.34, tElapsed * 0.0022))));
      b.maxTimer = b.timer;
    }
  } else if (b.state === 'stagger') {
    if (b.timer <= 0) {
      b.state = 'chase';
      b.timer = Math.max(0.24, 0.64 / (Math.pow(effSpeed, 0.28) * (1 + Math.min(0.30, tElapsed * 0.0018))));
      b.maxTimer = b.timer;
    }
  }

  /* 轻柔身位分离（仅防止重叠穿模，贴身不扣血） */
  const sepDx = p.x - b.x;
  const sepDy = p.y - b.y;
  const sepDist = Math.hypot(sepDx, sepDy);
  const minSep = p.r + b.r;
  if (sepDist > 0.001 && sepDist < minSep && p.dashTimer <= 0) {
    const push = minSep - sepDist;
    p.x += (sepDx / sepDist) * push;
    p.y += (sepDy / sepDist) * push;
    mgDuelClampArena(p);
  }

  /* 3. 中后期场边游走剑气干扰（45 秒起启用） */
  if (minigame.elapsedSec >= 45) {
    ink.waveTimer -= dt;
    if (ink.waveTimer <= 0) mgDuelSpawnAmbientWave(ink);
  }
  for (let i = ink.waves.length - 1; i >= 0; i--) {
    const w = ink.waves[i];
    if (w.state === 'warn') {
      w.warnTimer -= dt;
      if (w.warnTimer <= 0) w.state = 'fly';
      continue;
    }
    const prevX = w.x;
    const prevY = w.y;
    w.x += w.dx * w.speed * dt;
    w.y += w.dy * w.speed * dt;
    if (w.x < -30 || w.x > MG_INK_W + 30 || w.y < MG_DUEL_ARENA_TOP - 30 || w.y > MG_INK_H + 30) {
      ink.waves.splice(i, 1);
      continue;
    }
    if (!w.hit && !w.perfectDodged && mgDistPointToSegment(p.x, p.y, prevX, prevY, w.x, w.y) <= w.r + p.r - 3) {
      if (p.insightWindow > 0) {
        w.perfectDodged = true;
        mgDuelTriggerInsight(ink);
      } else if (p.dashIframes <= 0 && p.dashTimer <= 0 && p.invulnTimer <= 0) {
        w.hit = true;
        mgDuelTakeDamage(ink, '遭游走剑气割伤 · 护体 -1');
        if (minigame.state !== 'PLAYING') return;
      }
    }
  }

  /* 在受击与识破判定结束后再扣减无敌帧与状态计时，避免按下闪避首帧/末帧漏判 */
  if (p.insightWindow > 0) p.insightWindow = Math.max(0, p.insightWindow - dt);
  if (p.dashChainTimer > 0) p.dashChainTimer = Math.max(0, p.dashChainTimer - dt);
  if (p.dashIframes > 0) p.dashIframes = Math.max(0, p.dashIframes - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hurtBlinkTimer > 0) p.hurtBlinkTimer = Math.max(0, p.hurtBlinkTimer - dt);
  if (p.insightTimer > 0) p.insightTimer = Math.max(0, p.insightTimer - dt);

  /* 4. 玩家近身自动挥招（严格上限：每秒最多 3 刀） */
  if (p.attackCd <= 0 && Math.hypot(p.x - b.x, p.y - b.y) <= MG_DUEL_ATTACK_RANGE) {
    mgDuelPerformPlayerSlash(ink);
  }

  /* 5. 特效生命周期衰减 */
  for (let i = ink.slashes.length - 1; i >= 0; i--) {
    ink.slashes[i].life -= dt;
    if (ink.slashes[i].life <= 0) ink.slashes.splice(i, 1);
  }
  for (let i = ink.afterimages.length - 1; i >= 0; i--) {
    ink.afterimages[i].life -= dt;
    if (ink.afterimages[i].life <= 0) ink.afterimages.splice(i, 1);
  }
  for (let i = ink.sparks.length - 1; i >= 0; i--) {
    const sp = ink.sparks[i];
    sp.life -= dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vx *= 0.92;
    sp.vy *= 0.92;
    if (sp.life <= 0) ink.sparks.splice(i, 1);
  }
  for (let i = ink.floatTexts.length - 1; i >= 0; i--) {
    const ft = ink.floatTexts[i];
    ft.life -= dt;
    ft.y -= 28 * dt;
    if (ft.life <= 0) ink.floatTexts.splice(i, 1);
  }
}

/* ============================================================================
   渲染系统
   ============================================================================ */
function mgSetupCanvasSize(canvas, cssW, cssH) {
  if (!canvas || typeof window === 'undefined') return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function mgDrawEmeraldBg(ctx, w, h) {
  ctx.save();
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#8ce0c2');
  base.addColorStop(0.38, '#4db592');
  base.addColorStop(0.76, '#2e8c6f');
  base.addColorStop(1, '#1e6953');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.34, h * 0.24, 6, w * 0.44, h * 0.38, Math.max(w, h) * 0.72);
  glow.addColorStop(0, 'rgba(232,255,246,0.44)');
  glow.addColorStop(0.45, 'rgba(170,245,218,0.16)');
  glow.addColorStop(1, 'rgba(16,60,46,0.10)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, 0);
  ctx.lineTo(w * 0.36, 0);
  ctx.lineTo(0, h * 0.42);
  ctx.lineTo(0, h * 0.16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(218,255,242,0.08)';
  ctx.beginPath();
  ctx.moveTo(w * 0.62, 0);
  ctx.lineTo(w * 0.80, 0);
  ctx.lineTo(w * 0.14, h);
  ctx.lineTo(0, h);
  ctx.lineTo(0, h * 0.86);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(225,255,244,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  ctx.restore();
}

function mgDrawStoneCell(ctx, x, y, size, color, border, opts = null) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,32,24,0.22)';
  ctx.fillRect(x + 2.5, y + 2.5, size - 3, size - 3);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1.5, y + 1.5, size - 3, size - 3);
  ctx.fillStyle = (opts && opts.elem === 'white') ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.24)';
  ctx.fillRect(x + 3, y + 3, size - 6, 3);
  ctx.fillRect(x + 3, y + 3, 3, size - 6);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
  ctx.strokeStyle = (opts && opts.elem === 'white') ? 'rgba(42,68,58,0.20)' : 'rgba(248,245,235,0.20)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5.5, y + 5.5, size - 11, size - 11);

  if (opts && opts.cracked) {
    /* 碎沙裂石：醒目锯齿裂纹 + 沙粒点缀 */
    ctx.strokeStyle = 'rgba(25,28,26,0.82)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.22, y + size * 0.18);
    ctx.lineTo(x + size * 0.46, y + size * 0.46);
    ctx.lineTo(x + size * 0.36, y + size * 0.62);
    ctx.lineTo(x + size * 0.78, y + size * 0.82);
    ctx.moveTo(x + size * 0.46, y + size * 0.46);
    ctx.lineTo(x + size * 0.76, y + size * 0.30);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(246,236,204,0.78)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.25, y + size * 0.18);
    ctx.lineTo(x + size * 0.49, y + size * 0.46);
    ctx.lineTo(x + size * 0.79, y + size * 0.80);
    ctx.stroke();
  } else if (opts && opts.sand) {
    /* 落定碎沙：细密沙纹 */
    ctx.fillStyle = (opts.elem === 'white') ? 'rgba(56,78,70,0.45)' : 'rgba(248,238,208,0.48)';
    ctx.fillRect(x + size * 0.28, y + size * 0.35, 2, 2);
    ctx.fillRect(x + size * 0.62, y + size * 0.44, 2, 2);
    ctx.fillRect(x + size * 0.44, y + size * 0.68, 2, 2);
  }
  ctx.restore();
}

function mgRenderNextCanvas() {
  const nextCanvas = $('mgNextCanvas');
  if (!nextCanvas) return;
  const ctx = mgSetupCanvasSize(nextCanvas, 120, 84);
  if (!ctx) return;
  mgDrawEmeraldBg(ctx, 120, 84);
  const ts = minigame.tetris;
  if (!ts || !ts.nextSpec || !MG_STONE_SHAPES[ts.nextSpec.key]) return;
  const spec = ts.nextSpec;
  const def = MG_STONE_SHAPES[spec.key];
  const pal = MG_STONE_ELEMENTS[spec.elem] || MG_STONE_ELEMENTS.jade;
  const cell = 19;
  let minX = 9, maxX = 0, minY = 9, maxY = 0;
  def.cells.forEach(([cx, cy]) => {
    if (cx < minX) minX = cx;
    if (cx > maxX) maxX = cx;
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  });
  const bw = (maxX - minX + 1) * cell;
  const bh = (maxY - minY + 1) * cell;
  const ox = Math.floor((120 - bw) / 2);
  const oy = Math.floor((84 - bh) / 2) - (spec.cracked ? 5 : 0);
  def.cells.forEach(([cx, cy], idx) => {
    const cellElem = (spec.cellElems && spec.cellElems[idx] && MG_STONE_ELEMENTS[spec.cellElems[idx]]) ? spec.cellElems[idx] : spec.elem;
    const cellPal = MG_STONE_ELEMENTS[cellElem] || pal;
    mgDrawStoneCell(ctx, ox + (cx - minX) * cell, oy + (cy - minY) * cell, cell, cellPal.color, cellPal.border, { elem: cellElem, cracked: spec.cracked });
  });
  if (spec.cracked) {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(13,48,37,0.78)';
    ctx.strokeText('碎沙裂石', 60, 81);
    ctx.fillStyle = '#fefaf0';
    ctx.fillText('碎沙裂石', 60, 81);
  }
}

function mgRenderTetrisCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_TETRIS_W, MG_TETRIS_H);
  if (!ctx) return;

  mgDrawEmeraldBg(ctx, MG_TETRIS_W, MG_TETRIS_H);

  ctx.strokeStyle = 'rgba(235,255,248,0.18)';
  ctx.lineWidth = 1;
  for (let c = 1; c < MG_TETRIS_COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * MG_TETRIS_CELL + 0.5, 0);
    ctx.lineTo(c * MG_TETRIS_CELL + 0.5, MG_TETRIS_H);
    ctx.stroke();
  }
  for (let r = 1; r < MG_TETRIS_ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * MG_TETRIS_CELL + 0.5);
    ctx.lineTo(MG_TETRIS_W, r * MG_TETRIS_CELL + 0.5);
    ctx.stroke();
  }

  const ts = minigame.tetris;
  if (!ts) return;

  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = ts.board[r][c];
      if (cell) {
        mgDrawStoneCell(ctx, c * MG_TETRIS_CELL, r * MG_TETRIS_CELL, MG_TETRIS_CELL, cell.color, cell.border, cell);
      }
    }
  }

  if (ts.current) {
    const p = ts.current;
    p.cells.forEach(([cx, cy], idx) => {
      const dr = p.y + cy;
      if (dr >= 0) {
        const cellElem = (p.cellElems && p.cellElems[idx] && MG_STONE_ELEMENTS[p.cellElems[idx]]) ? p.cellElems[idx] : p.elem;
        const cellPal = MG_STONE_ELEMENTS[cellElem] || MG_STONE_ELEMENTS.jade;
        mgDrawStoneCell(ctx, (p.x + cx) * MG_TETRIS_CELL, dr * MG_TETRIS_CELL, MG_TETRIS_CELL, cellPal.color, cellPal.border, { elem: cellElem, cracked: p.cracked });
      }
    });
  }

  if (ts.bursts && ts.bursts.length) {
    for (let i = 0; i < ts.bursts.length; i++) {
      const b = ts.bursts[i];
      const a = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = b.color;
      const pad = (1 - a) * 6;
      ctx.fillRect(
        b.c * MG_TETRIS_CELL + pad,
        b.r * MG_TETRIS_CELL + pad,
        MG_TETRIS_CELL - pad * 2,
        MG_TETRIS_CELL - pad * 2
      );
      ctx.restore();
    }
  }

  if (ts.flashTimer > 0) {
    ctx.fillStyle = `rgba(166,138,82,${Math.min(0.28, ts.flashTimer * 1.4)})`;
    ctx.fillRect(0, 0, MG_TETRIS_W, MG_TETRIS_H);
  }

  if (ts.flowStreak >= 2) {
    ctx.save();
    ctx.fillStyle = 'rgba(14,44,34,0.74)';
    ctx.strokeStyle = 'rgba(232,207,145,0.86)';
    ctx.lineWidth = 1;
    ctx.fillRect(10, 10, 112, 24);
    ctx.strokeRect(10.5, 10.5, 111, 23);
    ctx.fillStyle = '#f7e6b7';
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`行云流水 ×${ts.flowStreak}`, 66, 22);
    ctx.restore();
  }

  if (ts.popupTimer > 0 && ts.popupText) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ts.popupTimer * 1.5);
    ctx.fillStyle = 'rgba(24,32,29,0.84)';
    ctx.fillRect(18, 42, MG_TETRIS_W - 36, 30);
    ctx.strokeStyle = 'rgba(166,138,82,0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(18.5, 42.5, MG_TETRIS_W - 37, 29);
    ctx.fillStyle = '#f0d89d';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ts.popupText, MG_TETRIS_W / 2, 57);
    ctx.restore();
  }
}

function mgRenderShaftCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_SHAFT_W, MG_SHAFT_H);
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 0, MG_SHAFT_H);
  bg.addColorStop(0, '#1a2320');
  bg.addColorStop(0.55, '#222e2a');
  bg.addColorStop(1, '#2b3833');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_SHAFT_W, MG_SHAFT_H);

  ctx.strokeStyle = 'rgba(244,241,232,0.045)';
  ctx.lineWidth = 1;
  for (let x = 50; x < MG_SHAFT_W; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, MG_SHAFT_CEILING_H);
    ctx.lineTo(x + 0.5, MG_SHAFT_H);
    ctx.stroke();
  }

  const sh = minigame.shaft;
  if (sh) {
    for (let i = 0; i < sh.platforms.length; i++) {
      const plat = sh.platforms[i];
      if (plat.broken) continue;
      if (plat.type === 'fragile') {
        const ratio = Math.max(0.25, plat.crumbleTimer / 0.38);
        ctx.save();
        ctx.globalAlpha = plat.touched ? ratio : 1;
        ctx.fillStyle = '#b99660';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#6f5228';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.beginPath();
        ctx.moveTo(plat.x + plat.w * 0.28, plat.y + 1);
        ctx.lineTo(plat.x + plat.w * 0.35, plat.y + plat.h - 1);
        ctx.moveTo(plat.x + plat.w * 0.70, plat.y + 1);
        ctx.lineTo(plat.x + plat.w * 0.63, plat.y + plat.h - 1);
        ctx.stroke();
        ctx.restore();
      } else if (plat.type === 'left' || plat.type === 'right') {
        ctx.fillStyle = '#4c6f7a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#2d4750';
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.fillStyle = 'rgba(248,245,235,0.88)';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const windGlyph = plat.w < 56 ? (plat.type === 'left' ? '«' : '»') : (plat.type === 'left' ? '« « «' : '» » »');
        ctx.fillText(windGlyph, plat.x + plat.w / 2, plat.y + plat.h / 2 + 0.5);
      } else if (plat.type === 'spring') {
        ctx.fillStyle = '#7c628a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#4d3957';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.fillStyle = '#f4e7c8';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(plat.w < 64 ? '▲' : '▲ 弹 跃 ▲', plat.x + plat.w / 2, plat.y + plat.h / 2 + 0.5);
      } else {
        ctx.fillStyle = '#5c7c6d';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(plat.x + 1, plat.y + 1, plat.w - 2, 3);
        ctx.strokeStyle = '#334a3f';
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
      }
    }

    /* 灵气团绘制 */
    for (let i = 0; i < sh.qiOrbs.length; i++) {
      const orb = sh.qiOrbs[i];
      const fadeIn = Math.min(1, orb.age / 0.25);
      const fadeOut = Math.min(1, Math.max(0, (orb.life - orb.age) / 1.4));
      const alpha = fadeIn * fadeOut;
      const pulse = 1 + Math.sin(orb.phase * 1.6) * 0.12;
      ctx.save();
      ctx.globalAlpha = alpha;
      const halo = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, orb.r * 1.9 * pulse);
      halo.addColorStop(0, 'rgba(167, 243, 208, 0.85)');
      halo.addColorStop(0.5, 'rgba(52, 211, 153, 0.36)');
      halo.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 1.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 0.62 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(orb.x - 1.5, orb.y - 1.5, orb.r * 0.3, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 2; k++) {
        const ang = orb.phase * 1.5 + k * Math.PI;
        const mx = orb.x + Math.cos(ang) * (orb.r * 1.15);
        const my = orb.y + Math.sin(ang) * (orb.r * 0.72);
        ctx.fillStyle = '#d1fae5';
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 箭矢预警与飞行绘制（支持水平与左下/右下角对角箭矢） */
    for (let i = 0; i < sh.arrows.length; i++) {
      const arr = sh.arrows[i];
      const ang = Math.atan2(arr.dy || 0, arr.dx || arr.dir || 1);
      if (arr.state === 'warn') {
        const blink = 0.45 + 0.55 * Math.abs(Math.sin((arr.maxWarn - arr.warnTimer) * 18));
        ctx.save();
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.28 + blink * 0.28})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(arr.sx, arr.sy);
        ctx.lineTo(arr.ex, arr.ey);
        ctx.stroke();
        ctx.setLineDash([]);

        const edgeX = arr.sx + (arr.dx || 0) * 15;
        const edgeY = arr.sy + (arr.dy || 0) * 15;
        ctx.translate(edgeX, edgeY);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(220, 38, 38, ${0.55 + blink * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-6, -7);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(arr.x, arr.y);
        ctx.rotate(ang);

        /* 破风残影 */
        const trailGrad = ctx.createLinearGradient(-arr.len - 26, 0, 0, 0);
        trailGrad.addColorStop(0, 'rgba(248, 113, 113, 0)');
        trailGrad.addColorStop(1, 'rgba(248, 113, 113, 0.38)');
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-arr.len - 26, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        /* 箭杆 */
        ctx.strokeStyle = '#d6b47c';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-arr.len, 0);
        ctx.lineTo(-7, 0);
        ctx.stroke();

        /* 赤羽箭尾 */
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-arr.len + 5, 0);
        ctx.lineTo(-arr.len - 2, -4.5);
        ctx.moveTo(-arr.len + 5, 0);
        ctx.lineTo(-arr.len - 2, 4.5);
        ctx.stroke();

        /* 铁镞箭头 */
        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-9, -4.2);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-9, 4.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    const p = sh.player;
    const cx = p.x + p.w / 2;
    ctx.save();
    if (p.arrowDebuffTimer > 0) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, p.y + p.h / 2, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.arrowDebuffTimer > 0 ? '#dc2626' : '#a34e3f';
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 10);
    ctx.lineTo(cx - p.facing * 10.5, p.y + 15);
    ctx.lineTo(cx - p.facing * 7.2, p.y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.arrowDebuffTimer > 0 ? '#fee2e2' : '#f4f1e8';
    ctx.fillRect(p.x + 3.2, p.y + 10, p.w - 6.4, p.h - 11);
    ctx.strokeStyle = p.arrowDebuffTimer > 0 ? '#991b1b' : '#30483d';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(p.x + 3.2, p.y + 10, p.w - 6.4, p.h - 11);
    ctx.fillStyle = '#a68a52';
    ctx.fillRect(p.x + 3.2, p.y + 17, p.w - 6.4, 3);
    ctx.fillStyle = '#f8f2e4';
    ctx.beginPath();
    ctx.arc(cx, p.y + 6.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b59a63';
    ctx.beginPath();
    ctx.moveTo(cx - 8, p.y + 4.5);
    ctx.lineTo(cx, p.y - 1);
    ctx.lineTo(cx + 8, p.y + 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 喷血与灵气粒子 */
    for (let i = 0; i < sh.particles.length; i++) {
      const pt = sh.particles[i];
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      if (pt.kind === 'blood') {
        const ang = Math.atan2(pt.vy, pt.vx);
        ctx.translate(pt.x, pt.y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.r * 1.45, pt.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 浮动飘字 */
    for (let i = 0; i < sh.popups.length; i++) {
      const pop = sh.popups[i];
      const alpha = Math.max(0, Math.min(1, pop.timer / Math.min(0.4, pop.maxTimer)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(15, 23, 20, 0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    /* 中箭红闪与负面状态提示 */
    if (sh.hitFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${Math.min(0.65, sh.hitFlash * 1.8)})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(0, MG_SHAFT_CEILING_H, MG_SHAFT_W, MG_SHAFT_H - MG_SHAFT_CEILING_H);
      ctx.restore();
    }
    if (p.arrowDebuffTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(127, 29, 29, 0.84)';
      ctx.fillRect(MG_SHAFT_W - 146, MG_SHAFT_CEILING_H + 8, 138, 22);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(MG_SHAFT_W - 146 + 0.5, MG_SHAFT_CEILING_H + 8.5, 137, 21);
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`中箭减速/滞跳 ${p.arrowDebuffTimer.toFixed(1)}s`, MG_SHAFT_W - 77, MG_SHAFT_CEILING_H + 19);
      ctx.restore();
    }
  }

  const barGrad = ctx.createLinearGradient(0, 0, 0, MG_SHAFT_CEILING_H);
  barGrad.addColorStop(0, 'rgba(130, 44, 34, 0.94)');
  barGrad.addColorStop(1, 'rgba(163, 78, 63, 0.35)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, MG_SHAFT_W, MG_SHAFT_CEILING_H);

  const phase = sh ? sh.mistPhase * 0.08 : 0;
  ctx.strokeStyle = '#e8c499';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= MG_SHAFT_W; x += 12) {
    const wy = MG_SHAFT_CEILING_H - 3 + Math.sin(x * 0.06 + phase) * 2.5;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  ctx.fillStyle = 'rgba(248,242,228,0.85)';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('罡  风  压  顶  ·  触  之  即  败', MG_SHAFT_W / 2, 11);
}

function mgWfTraceAimRay(px, py, angle) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const minX = MG_WF_ARENA_L + MG_WF_PLAYER_R;
  const maxX = MG_WF_ARENA_R - MG_WF_PLAYER_R;
  const minY = MG_WF_ARENA_T + MG_WF_PLAYER_R;
  const maxY = MG_WF_ARENA_B - MG_WF_PLAYER_R;
  let tHit = Infinity;
  let hitX = false;
  if (dx < -0.0001) { const t = (minX - px) / dx; if (t > 0 && t < tHit) { tHit = t; hitX = true; } }
  if (dx > 0.0001)  { const t = (maxX - px) / dx; if (t > 0 && t < tHit) { tHit = t; hitX = true; } }
  if (dy < -0.0001) { const t = (minY - py) / dy; if (t > 0 && t < tHit) { tHit = t; hitX = false; } }
  if (dy > 0.0001)  { const t = (maxY - py) / dy; if (t > 0 && t < tHit) { tHit = t; hitX = false; } }
  if (!Number.isFinite(tHit)) tHit = 200;
  const bx = px + dx * tHit;
  const by = py + dy * tHit;
  const rdx = hitX ? -dx : dx;
  const rdy = hitX ? dy : -dy;
  return { bx, by, tHit, rdx, rdy };
}

function mgRenderWaterfallCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_WF_W, MG_WF_H);
  if (!ctx) return;
  const wf = minigame.waterfall;

  ctx.save();
  if (wf && wf.shake > 0.2) {
    const sx = (Math.random() - 0.5) * wf.shake * 1.4;
    const sy = (Math.random() - 0.5) * wf.shake * 1.4;
    ctx.translate(sx, sy);
  }

  /* 青石演武场底板 */
  const bg = ctx.createRadialGradient(MG_WF_W / 2, MG_WF_H / 2 + 24, 30, MG_WF_W / 2, MG_WF_H / 2 + 24, 330);
  bg.addColorStop(0, wf && wf.vajraTimer > 0 ? '#312b1f' : '#25312c');
  bg.addColorStop(1, '#141c1a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_WF_W, MG_WF_H);

  /* 顶部气力与金刚劲状态条底栏 */
  ctx.fillStyle = 'rgba(14,20,18,0.88)';
  ctx.fillRect(0, 0, MG_WF_W, MG_WF_ARENA_T - 2);
  ctx.strokeStyle = 'rgba(182,164,122,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, MG_WF_ARENA_T - 2);
  ctx.lineTo(MG_WF_W, MG_WF_ARENA_T - 2);
  ctx.stroke();

  /* 演武石坪方格纹与界框 */
  ctx.save();
  ctx.beginPath();
  ctx.rect(MG_WF_ARENA_L, MG_WF_ARENA_T, MG_WF_ARENA_R - MG_WF_ARENA_L, MG_WF_ARENA_B - MG_WF_ARENA_T);
  ctx.clip();
  ctx.strokeStyle = 'rgba(210,206,188,0.05)';
  ctx.lineWidth = 1;
  for (let gx = MG_WF_ARENA_L + 44; gx < MG_WF_ARENA_R; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, MG_WF_ARENA_T);
    ctx.lineTo(gx, MG_WF_ARENA_B);
    ctx.stroke();
  }
  for (let gy = MG_WF_ARENA_T + 44; gy < MG_WF_ARENA_B; gy += 44) {
    ctx.beginPath();
    ctx.moveTo(MG_WF_ARENA_L, gy);
    ctx.lineTo(MG_WF_ARENA_R, gy);
    ctx.stroke();
  }
  /* 场心太极演武圆阵 */
  const midX = (MG_WF_ARENA_L + MG_WF_ARENA_R) / 2;
  const midY = (MG_WF_ARENA_T + MG_WF_ARENA_B) / 2;
  ctx.strokeStyle = wf && wf.vajraTimer > 0 ? 'rgba(245,210,122,0.16)' : 'rgba(186,174,142,0.10)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(midX, midY, 84, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(midX, midY, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  /* 演武石墙边框 */
  ctx.strokeStyle = wf && wf.vajraTimer > 0 ? '#e8c468' : '#738278';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(MG_WF_ARENA_L, MG_WF_ARENA_T, MG_WF_ARENA_R - MG_WF_ARENA_L, MG_WF_ARENA_B - MG_WF_ARENA_T);

  if (wf) {
    /* ===== 顶部双槽 HUD：左 护体气力 / 右 金刚霸体 ===== */
    const barW = 194;
    const barH = 12;
    /* 左：护体气力 */
    ctx.fillStyle = '#d9d4c4';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`护体气力 ${Math.round(wf.stability)}%`, 16, 10);
    ctx.fillStyle = 'rgba(244,241,232,0.13)';
    ctx.fillRect(16, 28, barW, barH);
    const stabGrad = ctx.createLinearGradient(16, 0, 16 + barW, 0);
    if (wf.stability > 35) {
      stabGrad.addColorStop(0, '#4f856e');
      stabGrad.addColorStop(1, '#84b89c');
    } else {
      stabGrad.addColorStop(0, '#9e3b2e');
      stabGrad.addColorStop(1, '#e06955');
    }
    ctx.fillStyle = stabGrad;
    ctx.fillRect(16, 28, barW * (wf.stability / 100), barH);
    ctx.strokeStyle = 'rgba(244,241,232,0.34)';
    ctx.lineWidth = 1;
    ctx.strokeRect(16.5, 28.5, barW - 1, barH - 1);

    /* 右：金刚劲 / 霸体时间 */
    const rx = MG_WF_W - 16 - barW;
    const isVajra = wf.vajraTimer > 0;
    const vajraPct = isVajra ? (wf.vajraTimer / MG_WF_VAJRA_DUR) : (wf.vajraQi / 100);
    ctx.fillStyle = isVajra ? '#ffd97a' : '#d9d4c4';
    ctx.textAlign = 'right';
    ctx.fillText(isVajra ? `金刚霸体 ${wf.vajraTimer.toFixed(1)}s` : `金刚劲 ${Math.round(wf.vajraQi)}%`, MG_WF_W - 16, 10);
    ctx.fillStyle = 'rgba(244,241,232,0.13)';
    ctx.fillRect(rx, 28, barW, barH);
    const vGrad = ctx.createLinearGradient(rx, 0, rx + barW, 0);
    vGrad.addColorStop(0, isVajra ? '#d68924' : '#9c7c38');
    vGrad.addColorStop(1, isVajra ? '#fff0a8' : '#e6c572');
    ctx.fillStyle = vGrad;
    ctx.fillRect(rx, 28, barW * Math.max(0, Math.min(1, vajraPct)), barH);
    ctx.strokeStyle = isVajra ? '#ffe69c' : 'rgba(244,241,232,0.34)';
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, 28.5, barW - 1, barH - 1);

    /* ===== 冲击波扩散环 ===== */
    for (let i = 0; i < wf.shockwaves.length; i++) {
      const sw = wf.shockwaves[i];
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2 + alpha * 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = sw.color;
      ctx.globalAlpha = alpha * 0.14;
      ctx.fill();
      ctx.restore();
    }

    /* ===== 瞄准与折返虚线预览（静止或移动蓄力时显示） ===== */
    if (wf.state === 'aim' || wf.charging || (wf.state === 'dashing' && Math.hypot(wf.vx, wf.vy) < MG_WF_BRAKE_SPEED)) {
      const ray = mgWfTraceAimRay(wf.px, wf.py, wf.aimAngle);
      const pwr = wf.charging ? wf.charge : 0.35;
      const spdNorm = wf.charging
        ? (mgWfGetLaunchSpeed(wf.charge, false) - 175) / (MG_WF_MAX_SPEED - 175)
        : 0.35;
      const maxLen = 72 + Math.max(0, spdNorm) * 198;
      const seg1 = Math.min(ray.tHit, maxLen);
      const ex1 = wf.px + Math.cos(wf.aimAngle) * seg1;
      const ey1 = wf.py + Math.sin(wf.aimAngle) * seg1;

      ctx.save();
      ctx.strokeStyle = isVajra
        ? `rgba(255,216,115,${0.48 + pwr * 0.42})`
        : (wf.charging ? `rgba(244,225,164,${0.5 + pwr * 0.45})` : 'rgba(212,232,220,0.42)');
      ctx.lineWidth = wf.charging ? (2 + pwr * 2) : 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(wf.px, wf.py);
      ctx.lineTo(ex1, ey1);
      ctx.stroke();

      /* 第一段碰壁后的折返预判线 */
      const rem = maxLen - seg1;
      if (rem > 14) {
        ctx.strokeStyle = 'rgba(158,240,214,0.42)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ray.bx, ray.by);
        ctx.lineTo(ray.bx + ray.rdx * Math.min(rem, 95), ray.by + ray.rdy * Math.min(rem, 95));
        ctx.stroke();
      }
      ctx.setLineDash([]);

      /* 箭头尖端 */
      const tipX = wf.px + Math.cos(wf.aimAngle) * (MG_WF_PLAYER_R + 18 + pwr * 14);
      const tipY = wf.py + Math.sin(wf.aimAngle) * (MG_WF_PLAYER_R + 18 + pwr * 14);
      ctx.fillStyle = isVajra ? '#ffe18a' : (pwr >= 0.76 ? '#f5cf78' : '#e8f1eb');
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - Math.cos(wf.aimAngle - 0.55) * 10, tipY - Math.sin(wf.aimAngle - 0.55) * 10);
      ctx.lineTo(tipX - Math.cos(wf.aimAngle + 0.55) * 10, tipY - Math.sin(wf.aimAngle + 0.55) * 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* ===== 绘制各类目标 ===== */
    for (let i = 0; i < wf.targets.length; i++) {
      const t = wf.targets[i];
      const sc = 1 - t.spawnAnim * 0.45;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(sc, sc);

      /* 地面阴影 */
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(2, t.r * 0.65, t.r * 0.85, t.r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      if (t.type === 'wood') {
        /* 木人桩：圆木桩心 + 十字横臂 */
        ctx.fillStyle = t.flash > 0 ? '#fff2d2' : '#9c6f42';
        ctx.strokeStyle = '#473018';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, t.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        /* 木年轮纹与桩臂 */
        ctx.strokeStyle = 'rgba(245,220,180,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, t.r * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#c4935c';
        ctx.fillRect(-t.r - 3, -3, 6, 6);
        ctx.fillRect(t.r - 3, -3, 6, 6);
        ctx.fillStyle = '#f8ecd4';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('木', 0, 0.5);
      } else if (t.type === 'stone') {
        /* 青石锁：八角石块 + 裂纹与耐力 */
        ctx.fillStyle = t.flash > 0 ? '#eef5f2' : '#586c66';
        ctx.strokeStyle = t.hp < t.maxHp ? '#e8c47a' : '#9fb5ad';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + Math.PI / 8;
          const px = Math.cos(a) * t.r;
          const py = Math.sin(a) * t.r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (t.hp < t.maxHp) {
          ctx.strokeStyle = '#1b2421';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-8, -9); ctx.lineTo(1, -1); ctx.lineTo(-4, 8);
          ctx.moveTo(1, -1); ctx.lineTo(9, 4);
          ctx.stroke();
        }
        ctx.fillStyle = '#f2f5f3';
        ctx.font = 'bold 11.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`石${t.hp}`, 0, 0.5);
      } else if (t.type === 'bell') {
        /* 古铜钟：金辉光晕 + 铜钟纹 */
        const glow = 0.22 + 0.14 * Math.sin(wf.animPhase * 2);
        ctx.fillStyle = `rgba(242,207,120,${glow})`;
        ctx.beginPath();
        ctx.arc(0, 0, t.r + 6, 0, Math.PI * 2);
        ctx.fill();

        const bGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, t.r);
        bGrad.addColorStop(0, '#fff0b8');
        bGrad.addColorStop(0.55, '#cfa042');
        bGrad.addColorStop(1, '#785418');
        ctx.fillStyle = bGrad;
        ctx.strokeStyle = '#f6dfa0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, t.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2b1e08';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('钟', 0, 0.5);
      } else if (t.type === 'iron') {
        /* 玄铁巨碑：厚重玄铁六边重盾 + 金边 + 血格 */
        ctx.fillStyle = t.flash > 0 ? '#f6ecd2' : '#313a40';
        ctx.strokeStyle = '#d4a95a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = Math.cos(a) * t.r;
          const py = Math.sin(a) * t.r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (t.hp < t.maxHp) {
          ctx.strokeStyle = '#f0c472';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-10, -8); ctx.lineTo(2, 0); ctx.lineTo(9, 10);
          ctx.stroke();
        }
        ctx.fillStyle = '#f5dfb0';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`铁${t.hp}`, 0, 0.5);
      } else if (t.type === 'spike') {
        /* 铁蒺藜桩：八芒血刺（金刚霸体时亮金边提示可撞碎） */
        const pulse = 0.5 + 0.5 * Math.sin(wf.animPhase * 2.5);
        ctx.fillStyle = isVajra ? `rgba(245,210,122,${0.25 + pulse * 0.18})` : `rgba(218,74,56,${0.18 + pulse * 0.14})`;
        ctx.beginPath();
        ctx.arc(0, 0, t.r + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isVajra ? '#704328' : '#7a2520';
        ctx.strokeStyle = isVajra ? '#ffd97a' : '#f27968';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = 0; k < 16; k++) {
          const a = (k * Math.PI) / 8 + wf.animPhase * 0.12;
          const rad = k % 2 === 0 ? t.r + 2 : t.r * 0.62;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isVajra ? '#fff0b8' : '#ffd8d1';
        ctx.font = 'bold 10.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isVajra ? '破' : '刺', 0, 0.5);
      }
      ctx.restore();
    }

    /* ===== 冲锋残影拖尾 ===== */
    for (let i = 0; i < wf.trail.length; i++) {
      const tr = wf.trail[i];
      const a = Math.max(0, tr.life / tr.maxLife);
      ctx.fillStyle = tr.vajra
        ? `rgba(248,205,102,${a * 0.45})`
        : `rgba(176,220,202,${a * 0.34})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r * (0.45 + 0.55 * a), 0, Math.PI * 2);
      ctx.fill();
    }

    /* ===== 武者本体（铁山横冲） ===== */
    ctx.save();
    ctx.translate(wf.px, wf.py);
    /* 金刚霸体金光护罩 */
    if (isVajra) {
      const pulse = 0.65 + 0.35 * Math.sin(wf.animPhase * 4);
      ctx.strokeStyle = `rgba(255,222,120,${0.65 + pulse * 0.3})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, MG_WF_PLAYER_R + 7 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* 蓄力环形进度槽 */
    if (wf.charging) {
      ctx.strokeStyle = 'rgba(244,241,232,0.22)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, MG_WF_PLAYER_R + 7, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = wf.charge >= 0.76 ? '#ffd872' : '#8fd6ba';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, MG_WF_PLAYER_R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * wf.charge);
      ctx.stroke();
    }

    /* 武者核心圆盘与护肩朝向 */
    const facing = !wf.charging && wf.state === 'dashing' && Math.hypot(wf.vx, wf.vy) > 40
      ? Math.atan2(wf.vy, wf.vx)
      : wf.aimAngle;
    ctx.rotate(facing);
    const pGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, MG_WF_PLAYER_R);
    if (isVajra) {
      pGrad.addColorStop(0, '#fff7d4');
      pGrad.addColorStop(0.65, '#e8ae42');
      pGrad.addColorStop(1, '#8c5312');
    } else {
      pGrad.addColorStop(0, '#fcfaf2');
      pGrad.addColorStop(0.7, '#d8d2bf');
      pGrad.addColorStop(1, '#587064');
    }
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = isVajra ? '#fff0b8' : '#24362e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, MG_WF_PLAYER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    /* 铁山撞肩前突标记 */
    ctx.fillStyle = isVajra ? '#7a3408' : '#2a4a3b';
    ctx.beginPath();
    ctx.moveTo(MG_WF_PLAYER_R + 2, 0);
    ctx.lineTo(5, -7);
    ctx.lineTo(5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    /* ===== 碎屑粒子 ===== */
    for (let i = 0; i < wf.particles.length; i++) {
      const p = wf.particles[i];
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'dust') {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
      }
      ctx.restore();
    }

    /* ===== 飘字反馈 ===== */
    for (let i = 0; i < wf.floats.length; i++) {
      const fl = wf.floats[i];
      const a = Math.max(0, Math.min(1, (fl.life / fl.maxLife) * 1.35));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `bold ${fl.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(12,18,16,0.75)';
      ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    }

    /* ===== 顶部连破徽标与事件横幅 ===== */
    if (wf.streak > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(166,138,82,0.24)';
      ctx.strokeStyle = 'rgba(232,207,145,0.72)';
      ctx.lineWidth = 1;
      ctx.fillRect(MG_WF_ARENA_L + 8, MG_WF_ARENA_T + 8, 108, 22);
      ctx.strokeRect(MG_WF_ARENA_L + 8.5, MG_WF_ARENA_T + 8.5, 107, 21);
      ctx.fillStyle = '#f5e2ad';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`横冲连破 ×${wf.streak}`, MG_WF_ARENA_L + 62, MG_WF_ARENA_T + 19);
      ctx.restore();
    }

    if (wf.popupTimer > 0 && wf.popupText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, wf.popupTimer * 1.4);
      ctx.fillStyle = wf.popupType === 'bad'
        ? 'rgba(163,78,63,0.9)'
        : wf.popupType === 'vajra'
          ? 'rgba(156,108,24,0.92)'
          : 'rgba(42,74,59,0.9)';
      ctx.fillRect(72, MG_WF_ARENA_T + 38, MG_WF_W - 144, 28);
      ctx.strokeStyle = wf.popupType === 'bad' ? '#f4b5a7' : '#f2d896';
      ctx.lineWidth = 1;
      ctx.strokeRect(72.5, MG_WF_ARENA_T + 38.5, MG_WF_W - 145, 27);
      ctx.fillStyle = '#fbfaf6';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(wf.popupText, MG_WF_W / 2, MG_WF_ARENA_T + 52);
      ctx.restore();
    }

    /* 危险低气力 / 受创红边提示 */
    if (wf.stability < 30 || wf.hitFlash > 0) {
      const a = Math.max(
        wf.stability < 30 ? (0.30 + (30 - wf.stability) / 60) : 0,
        wf.hitFlash * 1.4
      );
      ctx.strokeStyle = `rgba(195,78,62,${Math.min(0.95, a)})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, MG_WF_W - 6, MG_WF_H - 6);
    }
  }
  ctx.restore();
}

function mgRenderInkslashCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_INK_W, MG_INK_H);
  if (!ctx) return;

  /* 演武宣墨底板 */
  const bg = ctx.createRadialGradient(MG_INK_W / 2, MG_INK_H / 2 + 16, 40, MG_INK_W / 2, MG_INK_H / 2 + 16, 320);
  bg.addColorStop(0, '#25312c');
  bg.addColorStop(1, '#171f1c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_INK_W, MG_INK_H);

  /* 演武擂台边界与暗纹太极圆环 */
  const arenaX = MG_DUEL_ARENA_PAD;
  const arenaY = MG_DUEL_ARENA_TOP;
  const arenaW = MG_INK_W - MG_DUEL_ARENA_PAD * 2;
  const arenaH = MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD;
  ctx.strokeStyle = 'rgba(229,210,164,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(arenaX, arenaY, arenaW, arenaH);

  ctx.strokeStyle = 'rgba(244,241,232,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(MG_INK_W / 2, arenaY + arenaH / 2, 162, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(MG_INK_W / 2, arenaY + arenaH / 2, 86, 0, Math.PI * 2);
  ctx.stroke();

  const ink = minigame.inkslash;
  if (!ink) return;
  const p = ink.player;
  const b = ink.boss;

  /* ===== 顶部 HUD：护体心神、连势、宗师架势条、闪避状态 ===== */
  ctx.fillStyle = 'rgba(248,245,235,0.88)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('护体：', 18, 20);
  for (let i = 0; i < ink.maxFocus; i++) {
    const alive = i < ink.focus;
    ctx.fillStyle = alive ? '#6ee7b7' : 'rgba(244,241,232,0.15)';
    ctx.beginPath();
    ctx.arc(62 + i * 16, 20, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = alive ? '#d1fae5' : 'rgba(244,241,232,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e5d2a4';
  ctx.fillText(`连势：${ink.streak} 连（×${mgGetInkStreakMult(ink.streak).toFixed(2)}）`, MG_INK_W - 18, 20);

  /* 宗师架势条（左）+ 身法闪避状态（右） */
  const barX = 18;
  const barY = 39;
  const barW = 266;
  const barH = 10;
  const postureRatio = b.state === 'stagger'
    ? Math.max(0, b.timer / Math.max(0.01, b.maxTimer))
    : Math.max(0, Math.min(1, b.posture / Math.max(1, b.maxPosture)));
  ctx.fillStyle = 'rgba(244,241,232,0.14)';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = b.state === 'stagger' ? '#fde047' : '#d4a653';
  ctx.fillRect(barX, barY, barW * postureRatio, barH);
  ctx.strokeStyle = 'rgba(229,210,164,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);
  ctx.fillStyle = b.state === 'stagger' ? '#fef08a' : 'rgba(244,241,232,0.78)';
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(b.state === 'stagger' ? '门户大开！全力抢攻' : `宗师架势 ${Math.round(postureRatio * 100)}%`, barX + 4, barY + 5);

  const maxDashCharges = p.dashMaxCharges || MG_DUEL_DASH_MAX_CHARGES;
  const dashFull = p.dashCharges >= maxDashCharges;
  ctx.textAlign = 'right';
  ctx.fillStyle = p.insightTimer > 0 ? '#6ee7b7' : (p.dashCharges > 0 ? '#93c5fd' : 'rgba(244,241,232,0.45)');
  ctx.font = 'bold 11px system-ui, sans-serif';
  const dashTxt = p.insightTimer > 0
    ? `⚡ 识破 +50%分 (${p.insightTimer.toFixed(1)}s)`
    : (dashFull ? `闪避 ${maxDashCharges}/${maxDashCharges} [空格]` : `闪避 ${p.dashCharges}/${maxDashCharges} (${p.dashCd.toFixed(1)}s)`);
  ctx.fillText(dashTxt, MG_INK_W - 18, barY + 5);

  /* ===== 擂台内剪裁区域 ===== */
  ctx.save();
  ctx.beginPath();
  ctx.rect(arenaX, arenaY, arenaW, arenaH);
  ctx.clip();

  /* 1. Boss 红区预警 / 挥招特效 */
  if (b.attack && (b.state === 'telegraph' || b.state === 'strike')) {
    const atk = b.attack;
    const isStrike = b.state === 'strike';
    const prog = isStrike ? 1 : (1 - Math.max(0, b.timer / Math.max(0.01, b.maxTimer)));
    const baseAlpha = isStrike ? 0.58 : (0.14 + prog * 0.24);

    ctx.save();
    if (atk.type === 'thrust') {
      const ang = Math.atan2(atk.y2 - atk.y1, atk.x2 - atk.x1);
      const len = Math.hypot(atk.x2 - atk.x1, atk.y2 - atk.y1);
      ctx.translate(atk.x1, atk.y1);
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.fillRect(0, -atk.halfW, len, atk.halfW * 2);
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.72)' : 'rgba(239,68,68,0.34)';
      ctx.fillRect(0, -atk.halfW, len * prog, atk.halfW * 2);
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.strokeRect(0, -atk.halfW, len, atk.halfW * 2);
      if (atk.rebound && !isStrike && len > 40) {
        ctx.fillStyle = 'rgba(254,240,138,0.85)';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('» 折返 «', len * 0.5, 0);
      }
    } else if (atk.type === 'sweep') {
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.32)';
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius * prog, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.stroke();
    } else if (atk.type === 'slam') {
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.32)';
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius * prog, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (atk.type === 'rain') {
      for (let i = 0; i < atk.circles.length; i++) {
        const c = atk.circles[i];
        ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.72)' : 'rgba(239,68,68,0.34)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r * prog, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
        ctx.lineWidth = isStrike ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (atk.type === 'sword_qi') {
      /* 挥剑近身扇区 + 3 道剑气弹道预警线 */
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isStrike ? 'rgba(254,240,138,0.72)' : 'rgba(239,68,68,0.32)';
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius * prog, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isStrike ? '#fde047' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.stroke();

      if (!isStrike) {
        ctx.strokeStyle = `rgba(252,165,165,${0.35 + prog * 0.45})`;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        for (let i = 0; i < atk.waveAngles.length; i++) {
          const wa = atk.angle + atk.waveAngles[i];
          ctx.beginPath();
          ctx.moveTo(atk.cx + Math.cos(wa) * 18, atk.cy + Math.sin(wa) * 18);
          ctx.lineTo(atk.cx + Math.cos(wa) * 440, atk.cy + Math.sin(wa) * 440);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    } else if (atk.type === 'cross' || atk.type === 'mizi') {
      const lines = atk.type === 'mizi' ? 4 : 2;
      const step = atk.type === 'mizi' ? (Math.PI / 4) : (Math.PI / 2);
      for (let k = 0; k < lines; k++) {
        ctx.save();
        ctx.translate(atk.cx, atk.cy);
        ctx.rotate(atk.angle + k * step);
        ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
        ctx.fillRect(-atk.len, -atk.halfW, atk.len * 2, atk.halfW * 2);
        ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.30)';
        ctx.fillRect(-atk.len, -atk.halfW * prog, atk.len * 2, atk.halfW * 2 * prog);
        ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.82)';
        ctx.lineWidth = isStrike ? 2.2 : 1.3;
        ctx.strokeRect(-atk.len, -atk.halfW, atk.len * 2, atk.halfW * 2);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  /* 2. 中后期场边游走剑气 / 宗师裂空剑气 */
  for (let i = 0; i < ink.waves.length; i++) {
    const w = ink.waves[i];
    ctx.save();
    const ang = Math.atan2(w.dy, w.dx);
    if (w.state === 'warn') {
      ctx.strokeStyle = 'rgba(248,113,113,0.45)';
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.dx * 520, w.y + w.dy * 520);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(w.x, w.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(w.x, w.y);
      ctx.rotate(ang);
      ctx.strokeStyle = w.fromBoss ? '#fde047' : '#fecaca';
      ctx.fillStyle = w.fromBoss ? 'rgba(220,38,38,0.92)' : 'rgba(239,68,68,0.85)';
      ctx.lineWidth = w.fromBoss ? 2.8 : 2.5;
      ctx.beginPath();
      ctx.arc(-4, 0, w.r, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.quadraticCurveTo(6, 0, -4 + Math.cos(-Math.PI * 0.45) * w.r, Math.sin(-Math.PI * 0.45) * w.r);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 3. Boss：剑影宗师 */
  ctx.save();
  if (b.state === 'vuln' || b.state === 'stagger') {
    const remRatio = Math.max(0, b.timer / Math.max(0.01, b.maxTimer));
    const ringR = b.r + 14 + Math.sin(minigame.elapsedSec * 12) * 3;
    ctx.strokeStyle = b.state === 'stagger' ? 'rgba(253,224,71,0.92)' : 'rgba(240,216,157,0.85)';
    ctx.lineWidth = b.state === 'stagger' ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remRatio);
    ctx.stroke();
    ctx.fillStyle = b.state === 'stagger' ? 'rgba(253,224,71,0.14)' : 'rgba(240,216,157,0.10)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, ringR, 0, Math.PI * 2);
    ctx.fill();
  }
  /* 宗师身形 */
  ctx.fillStyle = b.hitFlash > 0 ? '#fca5a5' : (b.state === 'stagger' ? '#3f3828' : '#181c20');
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = b.state === 'stagger' ? '#fde047' : (b.state === 'vuln' ? '#f0d89d' : '#c95c4b');
  ctx.lineWidth = 2.4;
  ctx.stroke();

  /* 宗师披风与长剑朝向 */
  const fx = Math.cos(b.facing);
  const fy = Math.sin(b.facing);
  ctx.strokeStyle = b.state === 'stagger' ? '#a68a52' : '#e5e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.x + fx * 10, b.y + fy * 10);
  ctx.lineTo(b.x + fx * (b.r + 16), b.y + fy * (b.r + 16));
  ctx.stroke();
  /* 宗师双目 */
  ctx.fillStyle = b.state === 'stagger' ? '#fde047' : '#f87171';
  ctx.beginPath();
  ctx.arc(b.x + fx * 8 - fy * 5, b.y + fy * 8 + fx * 5, 2.3, 0, Math.PI * 2);
  ctx.arc(b.x + fx * 8 + fy * 5, b.y + fy * 8 - fx * 5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  /* 宗师头顶状态字样 */
  ctx.font = 'bold 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (b.state === 'stagger') {
    ctx.fillStyle = '#fde047';
    ctx.fillText('门 户 大 开', b.x, b.y - b.r - 16);
  } else if (b.state === 'vuln') {
    ctx.fillStyle = '#f5e2ad';
    ctx.fillText('破 绽', b.x, b.y - b.r - 15);
  } else if (b.state === 'telegraph' && b.attack) {
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(b.attack.name, b.x, b.y - b.r - 15);
  }
  ctx.restore();

  /* 4. 玩家 / 宗师位移残影 */
  for (let i = 0; i < ink.afterimages.length; i++) {
    const af = ink.afterimages[i];
    const alpha = Math.max(0, af.life / af.maxLife) * 0.45;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = af.color;
    ctx.beginPath();
    ctx.arc(af.x, af.y, af.r || p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 5. 玩家近身攻击圈（极淡提示）与武者本体 */
  ctx.save();
  ctx.strokeStyle = Math.hypot(p.x - b.x, p.y - b.y) <= MG_DUEL_ATTACK_RANGE
    ? 'rgba(240,216,157,0.22)'
    : 'rgba(244,241,232,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, MG_DUEL_ATTACK_RANGE - b.r + 8, 0, Math.PI * 2);
  ctx.stroke();

  if (p.insightTimer > 0) {
    ctx.strokeStyle = 'rgba(110,231,183,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.hurtBlinkTimer > 0 && Math.floor(p.hurtBlinkTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  ctx.fillStyle = p.dashIframes > 0 ? '#bae6fd' : '#f4f1e8';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.insightTimer > 0 ? '#34d399' : '#30483d';
  ctx.lineWidth = 2;
  ctx.stroke();
  /* 侠客发带 / 朝向尖 */
  const pfx = Math.cos(p.facing);
  const pfy = Math.sin(p.facing);
  ctx.fillStyle = '#4e9482';
  ctx.beginPath();
  ctx.moveTo(p.x + pfx * (p.r + 4), p.y + pfy * (p.r + 4));
  ctx.lineTo(p.x + pfx * 4 - pfy * 5, p.y + pfy * 4 + pfx * 5);
  ctx.lineTo(p.x + pfx * 4 + pfy * 5, p.y + pfy * 4 - pfx * 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  /* 6. 玩家挥剑弧光 */
  for (let i = 0; i < ink.slashes.length; i++) {
    const sl = ink.slashes[i];
    const alpha = Math.max(0, sl.life / sl.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = 2 + alpha * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sl.x, sl.y, sl.radius, sl.angle - 0.85, sl.angle + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  /* 7. 火花粒子与跳分飘字 */
  for (let i = 0; i < ink.sparks.length; i++) {
    const sp = ink.sparks[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r || 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < ink.floatTexts.length; i++) {
    const ft = ink.floatTexts[i];
    const alpha = Math.max(0, Math.min(1, ft.life / Math.min(0.3, ft.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(15,23,20,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore(); // 结束擂台剪裁

  /* 玩家操控圆球下方的双格闪避小能量条（置于剪裁外，贴底边时也完整可见） */
  {
    const maxC = p.dashMaxCharges || MG_DUEL_DASH_MAX_CHARGES;
    const segW = 14;
    const segH = 4.5;
    const gap = 3;
    const totalW = maxC * segW + (maxC - 1) * gap;
    const startX = Math.max(arenaX, Math.min(arenaX + arenaW - totalW, p.x - totalW / 2));
    const barTop = Math.min(MG_INK_H - segH - 4, p.y + p.r + 6);
    const rechargeRatio = Math.max(0, Math.min(1, (p.dashRecharge || 0) / MG_DUEL_DASH_CD));
    ctx.save();
    for (let i = 0; i < maxC; i++) {
      const sx = startX + i * (segW + gap);
      ctx.fillStyle = 'rgba(15, 23, 20, 0.82)';
      ctx.fillRect(sx, barTop, segW, segH);
      if (i < p.dashCharges) {
        ctx.fillStyle = p.insightTimer > 0 ? '#6ee7b7' : '#7dd3fc';
        ctx.fillRect(sx, barTop, segW, segH);
      } else if (i === p.dashCharges && rechargeRatio > 0) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.62)';
        ctx.fillRect(sx, barTop, segW * rechargeRatio, segH);
      }
      ctx.strokeStyle = i < p.dashCharges
        ? (p.insightTimer > 0 ? 'rgba(167,243,208,0.9)' : 'rgba(186,230,253,0.85)')
        : 'rgba(229,210,164,0.38)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(sx + 0.4, barTop + 0.4, segW - 0.8, segH - 0.8);
    }
    ctx.restore();
  }

  if (ink.insightFlash > 0) {
    ctx.strokeStyle = `rgba(110,231,183,${Math.min(0.7, ink.insightFlash * 1.9)})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, MG_INK_W - 6, MG_INK_H - 6);
  }

  if (ink.hurtFlash > 0) {
    ctx.fillStyle = `rgba(185,56,44,${Math.min(0.32, ink.hurtFlash)})`;
    ctx.fillRect(0, 0, MG_INK_W, MG_INK_H);
  }

  if (ink.popupTimer > 0 && ink.popupText) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ink.popupTimer * 1.4);
    ctx.fillStyle = 'rgba(24,32,29,0.86)';
    ctx.fillRect(52, 70, MG_INK_W - 104, 28);
    ctx.strokeStyle = 'rgba(229,210,164,0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(52.5, 70.5, MG_INK_W - 105, 27);
    ctx.fillStyle = '#f5e2ad';
    ctx.font = 'bold 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ink.popupText, MG_INK_W / 2, 84);
    ctx.restore();
  }
}

function mgRenderCanvas() {
  const g = minigame.activeGame;
  if (g === 'shaft') mgRenderShaftCanvas();
  else if (g === 'waterfall') mgRenderWaterfallCanvas();
  else if (g === 'inkslash') mgRenderInkslashCanvas();
  else mgRenderTetrisCanvas();
}

/* ============================================================================
   HUD、交互与状态机控制
   ============================================================================ */
function mgFmtExp(val) {
  if (typeof fmtExpNum === 'function') return fmtExpNum(val, val < 100);
  return val >= 100 ? String(Math.round(val)) : val.toFixed(1);
}

function mgUpdateHUD() {
  const g = minigame.activeGame;
  const isTetris = g === 'tetris';
  const isShaft = g === 'shaft';
  const isWaterfall = g === 'waterfall';
  const isInk = g === 'inkslash';

  const stageTitle = $('mgStageTitle');
  if (stageTitle) {
    stageTitle.textContent = isShaft ? '踏 云 落 渊'
      : isWaterfall ? '铁 山 横 冲'
      : isInk ? '对 影 试 招'
      : '叠 石 归 元';
  }
  const stageSub = $('mgStageSub');
  if (stageSub) {
    stageSub.textContent = isShaft ? '对应当前修炼轻功 · 触碰顶部罡风或坠渊即败'
      : isWaterfall ? '对应当前修炼外功 · 蓄力冲阵破桩，护体气力耗尽即败'
      : isInk ? '对应当前修炼招式 · 躲红区抓破绽，护体耗尽即败'
      : '对应当前修炼内功 · 消行连击得分 · 触顶即败';
  }

  const typeLabel = $('mgSkillTypeLabel');
  if (typeLabel) typeLabel.textContent = `当前修炼${mgGetCategoryForGame(g)}`;
  const nameEl = $('mgSkillName');
  if (nameEl) nameEl.textContent = minigame.targetSkillName || '未选择';
  const diffEl = $('mgSkillDiff');
  if (diffEl) diffEl.textContent = minigame.difficulty.toFixed(2);
  const baseEl = $('mgBaseSpeed');
  if (baseEl) baseEl.textContent = minigame.baseSpeed.toFixed(2);
  const rateEl = $('mgSkillRate');
  if (rateEl) rateEl.textContent = `${mgFmtExp(minigame.expPerSecSnapshot)} / 秒`;
  const warnEl = $('mgNoSkillWarn');
  if (warnEl) warnEl.style.display = minigame.targetSkillId ? 'none' : '';

  const nextWrap = $('mgNextWrap');
  if (nextWrap) nextWrap.style.display = isTetris ? '' : 'none';
  const linesRow = $('mgLinesRow');
  if (linesRow) linesRow.style.display = isTetris ? '' : 'none';
  if (isTetris && minigame.tetris) {
    const lnEl = $('mgStatLines');
    if (lnEl) lnEl.textContent = `${minigame.tetris.linesCleared} 行`;
  }
  const floorRow = $('mgFloorRow');
  if (floorRow) floorRow.style.display = isShaft ? '' : 'none';
  if (isShaft && minigame.shaft) {
    const flEl = $('mgStatFloor');
    if (flEl) flEl.textContent = `第 ${minigame.shaft.floorCount} 层`;
  }
  const stabRow = $('mgStabilityRow');
  if (stabRow) stabRow.style.display = isWaterfall ? '' : 'none';
  if (isWaterfall && minigame.waterfall) {
    const stEl = $('mgStatStability');
    if (stEl) {
      stEl.textContent = minigame.waterfall.vajraTimer > 0
        ? `${Math.round(minigame.waterfall.stability)}% · 霸体 ${minigame.waterfall.vajraTimer.toFixed(1)}s`
        : `${Math.round(minigame.waterfall.stability)}%`;
    }
  }
  const focusRow = $('mgFocusRow');
  if (focusRow) focusRow.style.display = isInk ? '' : 'none';
  const streakRow = $('mgStreakRow');
  if (streakRow) {
    streakRow.style.display = (isInk || isTetris || isWaterfall) ? '' : 'none';
    const nameSpan = streakRow.querySelector ? streakRow.querySelector('.name') : null;
    if (nameSpan) {
      nameSpan.textContent = isTetris ? '行云流水' : (isWaterfall ? '横冲连破' : '破绽连势');
    }
  }
  if (isInk && minigame.inkslash) {
    const fcEl = $('mgStatFocus');
    if (fcEl) fcEl.textContent = `${minigame.inkslash.focus} / ${minigame.inkslash.maxFocus}`;
    const skEl = $('mgStatStreak');
    if (skEl) skEl.textContent = `${minigame.inkslash.streak} 连（×${mgGetInkStreakMult(minigame.inkslash.streak).toFixed(2)}）`;
  } else if (isTetris && minigame.tetris) {
    const skEl = $('mgStatStreak');
    if (skEl) skEl.textContent = `${minigame.tetris.flowStreak} 连（×${mgGetTetrisFlowMult(minigame.tetris.flowStreak).toFixed(2)}）`;
  } else if (isWaterfall && minigame.waterfall) {
    const skEl = $('mgStatStreak');
    if (skEl) skEl.textContent = `${minigame.waterfall.streak} 连（×${mgGetWfStreakMult(minigame.waterfall.streak).toFixed(2)}）`;
  }

  const timeEl = $('mgStatTime');
  if (timeEl) timeEl.textContent = `${minigame.elapsedSec.toFixed(1)} 秒`;
  const scoreEl = $('mgStatScore');
  if (scoreEl) scoreEl.textContent = minigame.score.toFixed(1);
  const sRateLabel = $('mgScoreRateLabel');
  if (sRateLabel) {
    sRateLabel.textContent = isShaft ? '积分获取速度' : '时间积分倍率';
  }
  const sRateEl = $('mgStatScoreRate');
  if (sRateEl) {
    if (isWaterfall && minigame.waterfall) {
      const m = minigame.waterfall.vajraTimer > 0 ? MG_WF_VAJRA_SCORE_MULT : 1.0;
      sRateEl.textContent = minigame.waterfall.vajraTimer > 0
        ? `×${(mgGetScoreRate() * m).toFixed(2)}（霸体）`
        : `×${mgGetScoreRate().toFixed(2)}`;
    } else if (isShaft) {
      sRateEl.textContent = `${(MG_BASE_SCORE_MULT * mgGetScoreRate()).toFixed(2)} 分/秒`;
    } else {
      sRateEl.textContent = `×${mgGetScoreRate().toFixed(2)}`;
    }
  }
  const spdLabel = $('mgSpeedLabel');
  if (spdLabel) {
    spdLabel.textContent = isShaft ? '当前顶部降落速度'
      : isWaterfall ? '当前演武强度'
      : isInk ? '当前出招节奏倍率'
      : '当前下坠速度';
  }
  const spdEl = $('mgStatSpeed');
  if (spdEl) spdEl.textContent = mgGetEffectiveSpeed().toFixed(2);

  const rewardSec = minigame.score / 10;
  const rewardExp = minigame.expPerSecSnapshot * rewardSec;
  const rewEl = $('mgStatReward');
  if (rewEl) {
    rewEl.textContent = minigame.targetSkillId
      ? `${mgFmtExp(rewardExp)}（${rewardSec.toFixed(1)} 秒）`
      : `0（${rewardSec.toFixed(1)} 秒 · 未选武功）`;
  }

  const stats = typeof ensureMinigameStats === 'function' ? ensureMinigameStats() : null;
  const bestEl = $('mgStatBest');
  if (bestEl && stats && stats[g]) {
    bestEl.textContent = stats[g].bestScore.toFixed(1);
  }

  const spBtn = $('mgStartPauseBtn');
  if (spBtn) {
    if (minigame.state === 'PLAYING') spBtn.textContent = '暂 停';
    else if (minigame.state === 'PAUSED') spBtn.textContent = '继 续';
    else spBtn.textContent = '开 始';
  }
  const endBtn = $('mgEndBtn');
  if (endBtn) {
    endBtn.disabled = !(minigame.state === 'PLAYING' || minigame.state === 'PAUSED');
  }
}

function mgRenderTouchControls() {
  const box = $('mgTouchControls');
  if (!box) return;
  const g = minigame.activeGame;
  if (g === 'shaft') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 左移</button>
      <button type="button" class="mg-ctrl-btn" data-tap="jump">▲ 跳跃</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 急坠</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">右移 ▶</button>
    `;
  } else if (g === 'waterfall') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 左转瞄准</button>
      <button type="button" class="mg-ctrl-btn" data-tap="wfAim">◎ 锁定最近</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">右转瞄准 ▶</button>
      <button type="button" class="mg-ctrl-btn mg-ctrl-wide" data-hold="charge">⚡ 按住蓄力 · 松手横冲（或直接在画布按住松手）</button>
    `;
  } else if (g === 'inkslash') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 左</button>
      <button type="button" class="mg-ctrl-btn" data-hold="up">▲ 上</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 下</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">右 ▶</button>
      <button type="button" class="mg-ctrl-btn mg-ctrl-wide" data-tap="dash">⚡ 身法闪避（空格）</button>
    `;
  } else {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-tap="left" data-hold="left">◀ 左</button>
      <button type="button" class="mg-ctrl-btn" data-tap="rotate">↻ 旋转</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 加速</button>
      <button type="button" class="mg-ctrl-btn" data-tap="right" data-hold="right">右 ▶</button>
    `;
  }
  box.querySelectorAll('button').forEach(btn => {
    const holdKey = btn.dataset.hold;
    const tapAction = btn.dataset.tap;
    const pressStart = e => {
      e.preventDefault();
      if (minigame.state !== 'PLAYING') return;
      if (tapAction === 'left') mgTetrisMove(-1, 0);
      else if (tapAction === 'right') mgTetrisMove(1, 0);
      else if (tapAction === 'rotate') mgTetrisRotate();
      else if (tapAction === 'jump') mgShaftJump();
      else if (tapAction === 'dash') mgDuelDash();
      else if (tapAction === 'wfAim') mgWfSnapAimToTarget();
      if (holdKey) {
        minigame.keys[holdKey] = true;
        if (holdKey === 'charge' && minigame.activeGame === 'waterfall') mgWfBeginCharge();
      }
    };
    const pressEnd = () => {
      if (holdKey) {
        const wasCharge = holdKey === 'charge' && minigame.keys.charge;
        minigame.keys[holdKey] = false;
        if (wasCharge && minigame.activeGame === 'waterfall' && minigame.state === 'PLAYING' && minigame.waterfall && minigame.waterfall.charging) {
          mgWfLaunch();
        }
      }
    };
    btn.addEventListener('pointerdown', pressStart);
    btn.addEventListener('pointerup', pressEnd);
    btn.addEventListener('pointerleave', pressEnd);
    btn.addEventListener('pointercancel', pressEnd);
  });
}

function mgRenderRules() {
  const el = $('mgRulesText');
  if (!el) return;
  const g = minigame.activeGame;
  if (g === 'shaft') {
    el.innerHTML =
      '<div><b>怎么玩</b>：A/D 或 ←/→ 左右走，W/↑/空格 跳跃（在弹跳台上也可按跳跃键借力高跃），S/↓ 加速下坠，P 暂停。</div>' +
      '<div><b>踏板变化</b>：青石最稳；脆竹踩一下就断；疾风会把你往一边吹；青莲踩上去会自动弹起（叠加跳跃键可跳得更高）。每层有 20% 概率刷出 2 个台子，且台子会随时间越来越短（每秒缩 0.35%，最低至 30%）。</div>' +
      '<div><b>灵气与箭矢</b>：每隔 3.5 秒随机出现一团缓缓直线游走（碰壁反弹）的绿色【灵气】，碰到吸收可加 5×时间倍率 积分；每隔 5 秒会从左右边缘或左下/右下角对角射出【箭矢】（速度与频率随时间加快，最高提速 100%，达上限后每 35 秒额外多加 1 支箭），中箭会流血、被击退一段距离并降低 35% 移速与跳跃，持续 2 秒。</div>' +
      '<div><b>目标与结算</b>：别撞顶、别坠渊；活着每秒涨分，结束或失败后每 10 分换算 1 秒当前轻功修炼经验。</div>';
  } else if (g === 'waterfall') {
    el.innerHTML =
      '<div><b>怎么玩</b>：在画布上<b>指向目标并按住蓄力、松手撞出</b>（也可用 A/D 或 ←/→ 转向，W/↑ 锁定最近目标，按住<b>空格/J</b>蓄力松手冲撞；<b>移动过程中也能随时蓄力、松手弹出改向</b>），P 暂停。</div>' +
      '<div><b>蓄力与阵桩</b>：无蓄力或极低蓄力撞击距离短、力道弱且无法撼动石锁/玄铁碑，<b>中高蓄力</b>才具备完整冲撞与穿破威力；<b>木人桩</b>适合直线连穿；<b>青石锁</b>（2血）与<b>玄铁碑</b>（3血）高蓄力或霸体可重创破防；<b>古铜钟</b>撞响后炸出音浪震碎周围木桩与铁刺（对石锁、玄铁碑仅扣 1 血）。</div>' +
      '<div><b>连破与金刚霸体</b>：单次冲撞连穿多桩、借墙折返都会叠高分并回复护体气力；攒满【金刚劲】自动开启 5 秒<b>金刚霸体</b>（速度暴涨、积分 ×1.25、一撞粉碎所有重碑与红刺【铁蒺藜】！）。<b>空撞</b>未击中任何目标会扣除 <b>5% 护体气力</b>并断连，常态撞上铁蒺藜会扣 15% 气力并断连。</div>' +
      '<div><b>结算</b>：护体气力随时间消耗，需主动连撞破阵维系；气力耗尽结束，每 10 分换算 1 秒当前外功修炼经验。</div>';
  } else if (g === 'inkslash') {
    el.innerHTML =
      '<div><b>怎么玩</b>：WASD 或方向键（也可在画布上按住拖动）走位，按<b>空格</b>（或 Shift / J）或<b>双击屏幕/画布</b>朝该方向瞬步闪避（电脑与手机均适用，最多可积存 2 次，圆球下方显示能量条），靠近宗师会自动出剑砍他（每秒最多 3 刀），P 暂停。</div>' +
      '<div><b>躲招与识破</b>：看到地面红区就赶紧躲开；在攻击命中瞬间闪避会触发【识破】（正常窗口 0.15 秒，短时间内连按第二次闪避窗口收紧至 0.10 秒），触发后立刻回满闪避并在 2 秒内所有攻击多拿 50% 积分。共 4 点护体，被打中扣 1 点并断连击，<b>不能回血</b>，扣光就输。</div>' +
      '<div><b>宗师变招</b>：初战即有突刺折返的【疾影折返刺】与破军突刺/横扫/重劈；随时间推移，宗师出招速度、范围与连击概率都会逐步提高（40 秒起解锁连锁追击，80 秒起概率使出三连击，150 秒起必定连击，200 秒起必定三连击）；60 秒后新增【八方米字斩】；90 秒后宗师会挥出扇形【裂空剑气】。</div>' +
      '<div><b>怎么拿高分</b>：平时贴身砍也能拿分，但只有破绽时的 35%；等宗师收招亮起金圈【破绽】时冲上去砍分最高，每抓到一轮破绽还会叠一层【连势】（每层多加 10% 积分，<b>不封顶</b>）。打满上方黄色进度条会让宗师【门户大开】愣住 2 秒，趁机猛砍拿大把积分。</div>' +
      '<div><b>结算</b>：结束或失败后，每 10 分换算 1 秒当前招式修炼经验。</div>';
  } else {
    el.innerHTML =
      '<div><b>怎么玩</b>：A/D 或 ←/→ 左右挪，W/↑ 旋转，S/↓ 加速（按住时时间同步加速），P 暂停（无落点虚影）。</div>' +
      '<div><b>怎么拿分</b>：填满整行就消行拿分，一次同时消多行叠乘加分（每多消 1 行额外 ×1.5）；<b>同色奇石</b>上下左右连成 16 格以上会触发【同脉共振】直接整片消散并加分（含 30% 双色混拼奇石，需靠旋转与消行拼接同色）。</div>' +
      '<div><b>连击与裂石</b>：连续每块落石都有消行或共振就叠【行云流水】（每连一次额外 +30% 分）；带裂纹的【碎沙裂石】被上方压住或遇消除时会碎成流沙，自动漏进下方空洞填坑，甚至触发连锁消除。</div>' +
      '<div><b>结算</b>：堆到顶就结束，结束后每 10 分换算 1 秒当前内功修炼经验。</div>';
  }
}

function mgShowOverlay(title, desc, btnText, summaryHtml = '') {
  const ov = $('mgOverlay');
  if (!ov) return;
  ov.classList.remove('hidden');
  const tEl = $('mgOverlayTitle');
  if (tEl) tEl.textContent = title;
  const dEl = $('mgOverlayDesc');
  if (dEl) dEl.textContent = desc;
  const sEl = $('mgOverlaySummary');
  if (sEl) {
    if (summaryHtml) {
      sEl.style.display = '';
      sEl.innerHTML = summaryHtml;
    } else {
      sEl.style.display = 'none';
      sEl.innerHTML = '';
    }
  }
  const bEl = $('mgOverlayStartBtn');
  if (bEl) bEl.textContent = btnText;
}

function mgHideOverlay() {
  const ov = $('mgOverlay');
  if (ov) ov.classList.add('hidden');
}

function mgStopLoop() {
  if (minigame.rafId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(minigame.rafId);
  }
  minigame.rafId = 0;
  minigame.lastFrameAt = 0;
  minigame.keys.left = false;
  minigame.keys.right = false;
  minigame.keys.up = false;
  minigame.keys.down = false;
  minigame.keys.charge = false;
  if (minigame.inkslash) {
    minigame.inkslash.pointerTarget = null;
  }
  if (minigame.waterfall) {
    minigame.waterfall.pointerCharging = false;
    minigame.waterfall.charging = false;
    minigame.waterfall.charge = 0;
  }
}

function mgLoop(ts) {
  if (minigame.state !== 'PLAYING') {
    minigame.rafId = 0;
    return;
  }
  if (!minigame.lastFrameAt) minigame.lastFrameAt = ts;
  const dt = Math.min(0.05, Math.max(0, (ts - minigame.lastFrameAt) / 1000));
  minigame.lastFrameAt = ts;

  const elapsedScale = minigame.activeGame === 'tetris' ? mgGetTetrisElapsedScale() : 1;
  minigame.elapsedSec += dt * elapsedScale;

  if (minigame.activeGame === 'shaft') {
    minigame.score += MG_BASE_SCORE_MULT * mgGetScoreRate(minigame.elapsedSec) * dt;
    mgUpdateShaft(dt);
  } else if (minigame.activeGame === 'waterfall') {
    mgUpdateWaterfall(dt);
  } else if (minigame.activeGame === 'inkslash') {
    mgUpdateInkslash(dt);
  } else {
    mgUpdateTetris(dt);
  }

  mgRenderCanvas();
  mgUpdateHUD();

  if (minigame.state === 'PLAYING' && typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgStartNewGame() {
  mgStopLoop();
  mgRefreshSkillContext();
  minigame.elapsedSec = 0;
  minigame.score = 0;
  if (minigame.activeGame === 'shaft') mgInitShaft();
  else if (minigame.activeGame === 'waterfall') mgInitWaterfall();
  else if (minigame.activeGame === 'inkslash') mgInitInkslash();
  else mgInitTetris();
  minigame.state = 'PLAYING';
  mgHideOverlay();
  mgRenderCanvas();
  mgUpdateHUD();
  mgPlayTone(420, 0.08, 'sine', 0.05, 560);
  if (typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgPauseGame() {
  if (minigame.state !== 'PLAYING') return;
  mgStopLoop();
  minigame.state = 'PAUSED';
  mgUpdateHUD();
  mgShowOverlay('已 暂 停', '点击继续即可恢复演练，暂停期间不计入存活时间。', '继 续 游 戏');
}

function mgResumeGame() {
  if (minigame.state !== 'PAUSED') return;
  minigame.state = 'PLAYING';
  minigame.lastFrameAt = 0;
  mgHideOverlay();
  mgUpdateHUD();
  if (typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgTriggerGameOver(reason) {
  mgStopLoop();
  minigame.state = 'GAME_OVER';
  mgPlayTone(220, 0.22, 'sawtooth', 0.06, 110);

  const finalScore = minigame.score;
  const finalTime = minigame.elapsedSec;
  const rewardSec = finalScore / 10;
  const gameKey = minigame.activeGame;
  const gameName = mgGetGameDisplayName(gameKey);

  if (typeof ensureMinigameStats === 'function') {
    const stats = ensureMinigameStats();
    const rec = stats[gameKey];
    if (rec) {
      rec.plays = (rec.plays || 0) + 1;
      if (finalScore > rec.bestScore) rec.bestScore = finalScore;
      if (finalTime > rec.bestTime) rec.bestTime = finalTime;
    }
  }

  let rewardText = '未选择对应修炼武功，本次未获得经验';
  const skill = mgGetSelectedSkill(gameKey);
  if (skill && rewardSec > 0) {
    const cat = mgGetCategoryForGame(gameKey);
    const expPerSec = mgGetSkillExpPerSec(skill, cat);
    const expGain = expPerSec * rewardSec;
    if (expGain > 0 && typeof addSkillExp === 'function') {
      addSkillExp(skill, expGain);
      const expStr = mgFmtExp(expGain);
      rewardText = `${skill.name} 经验 +${expStr}（折合修炼 ${rewardSec.toFixed(1)} 秒）`;
      if (typeof addIntel === 'function') {
        addIntel(`【${gameName}】存活 ${finalTime.toFixed(1)} 秒，获得 ${finalScore.toFixed(1)} 积分，${skill.name} 经验 +${expStr}。`, 'good');
      }
      if (typeof showToast === 'function') {
        showToast(`${skill.name} 经验 +${expStr}`, 2200);
      }
      if (typeof renderSkills === 'function') renderSkills();
      if (typeof updateAttrUI === 'function') updateAttrUI();
    }
  } else if (skill && rewardSec <= 0) {
    rewardText = '本次积分为 0，未获得经验';
  }
  if (typeof saveGame === 'function') saveGame();

  const summaryHtml = `
    <div>存活时间：<b>${finalTime.toFixed(1)} 秒</b></div>
    <div>最终积分：<b>${finalScore.toFixed(1)}</b></div>
    <div>结算奖励：<b>${typeof escapeHtml === 'function' ? escapeHtml(rewardText) : rewardText}</b></div>
  `;
  mgRefreshSkillContext();
  mgRenderCanvas();
  mgUpdateHUD();
  mgShowOverlay('演 练 结 束', `${reason}，已按本次积分结算奖励。`, '再 来 一 局', summaryHtml);
}

function mgSelectGame(gameKey) {
  const valid = ['tetris', 'shaft', 'waterfall', 'inkslash'];
  const next = valid.includes(gameKey) ? gameKey : 'tetris';
  mgStopLoop();
  minigame.activeGame = next;
  minigame.state = 'TITLE_MENU';
  minigame.elapsedSec = 0;
  minigame.score = 0;
  mgRefreshSkillContext();
  if (next === 'shaft') mgInitShaft();
  else if (next === 'waterfall') mgInitWaterfall();
  else if (next === 'inkslash') mgInitInkslash();
  else mgInitTetris();

  document.querySelectorAll('.minigame-switch-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mg === next);
  });
  const canvas = $('mgCanvas');
  if (canvas && canvas.classList) {
    canvas.classList.toggle('mg-ink-cursor', next === 'inkslash' || next === 'waterfall');
  }

  mgRenderRules();
  mgRenderTouchControls();
  mgRenderCanvas();
  mgUpdateHUD();

  const descMap = {
    tetris: '操纵奇石消行获取积分，多行连消触发叠乘连击，失败后按积分折算当前内功修炼经验。',
    shaft: '左右移动并踏云往下跳，避开顶部罡风结界，失败后按积分折算当前轻功修炼经验。',
    waterfall: '指向目标按住蓄力、松手铁山横冲：一穿多木桩、撞响古铜钟、攒满金刚霸体碾碎重碑与铁刺，结束后折算当前外功修炼经验。',
    inkslash: '与剑影宗师 1v1 演武：走位躲避红区杀招、贴脸抓金色破绽并打崩架势，失败后按积分折算当前招式修炼经验。'
  };
  mgShowOverlay(mgGetGameDisplayName(next), descMap[next], '开 始 游 戏');
}

function pauseMinigameIfActive() {
  if (minigame.state === 'PLAYING') mgPauseGame();
}

function stopMinigameHard() {
  mgStopLoop();
  minigame.state = 'TITLE_MENU';
  minigame.elapsedSec = 0;
  minigame.score = 0;
}

let mgInkStrokeSeq = 0;
function mgGetCanvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  if (!rect || !rect.width || !rect.height) return { x: 0, y: 0 };
  return {
    x: ((e.clientX - rect.left) / rect.width) * MG_INK_W,
    y: ((e.clientY - rect.top) / rect.height) * MG_INK_H
  };
}

function mgBindEvents() {
  if (minigame.bound) return;
  minigame.bound = true;

  document.querySelectorAll('.minigame-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => mgSelectGame(btn.dataset.mg));
  });

  const soundBtn = $('mgSoundToggleBtn');
  if (soundBtn) {
    soundBtn.textContent = minigame.soundEnabled ? '音效：开' : '音效：关';
    soundBtn.addEventListener('click', () => {
      minigame.soundEnabled = !minigame.soundEnabled;
      soundBtn.textContent = minigame.soundEnabled ? '音效：开' : '音效：关';
      if (minigame.soundEnabled) mgPlayTone(440, 0.06, 'sine', 0.04);
    });
  }

  const overlayBtn = $('mgOverlayStartBtn');
  if (overlayBtn) {
    overlayBtn.addEventListener('click', () => {
      if (minigame.state === 'PAUSED') mgResumeGame();
      else mgStartNewGame();
    });
  }

  const spBtn = $('mgStartPauseBtn');
  if (spBtn) {
    spBtn.addEventListener('click', () => {
      if (minigame.state === 'PLAYING') mgPauseGame();
      else if (minigame.state === 'PAUSED') mgResumeGame();
      else mgStartNewGame();
    });
  }

  const restartBtn = $('mgRestartBtn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => mgStartNewGame());
  }

  const endBtn = $('mgEndBtn');
  if (endBtn) {
    endBtn.addEventListener('click', () => {
      if (minigame.state === 'PLAYING' || minigame.state === 'PAUSED') {
        mgTriggerGameOver('主动收功结束演练');
      }
    });
  }

  /* 对影试招（拖拽牵引走位）与 铁山横冲（画布指向蓄力弹射） */
  const canvas = $('mgCanvas');
  if (canvas) {
    canvas.addEventListener('pointerdown', e => {
      if (minigame.state !== 'PLAYING') return;
      if (minigame.activeGame === 'inkslash') {
        e.preventDefault();
        if (typeof canvas.setPointerCapture === 'function') {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        const ink = minigame.inkslash;
        if (!ink) return;
        const pt = mgGetCanvasPoint(canvas, e);
        ink.pointerTarget = pt;
        const nowTap = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        const prevTapAt = Number(ink.lastTapAt) || 0;
        const tapDist = Math.hypot(pt.x - (Number(ink.lastTapX) || 0), pt.y - (Number(ink.lastTapY) || 0));
        if (prevTapAt > 0 && (nowTap - prevTapAt) <= 320 && tapDist <= 160) {
          const ddx = pt.x - ink.player.x;
          const ddy = pt.y - ink.player.y;
          if (ddx * ddx + ddy * ddy > 16) mgDuelDash(ddx, ddy);
          else mgDuelDash();
          ink.lastTapAt = 0;
        } else {
          ink.lastTapAt = nowTap;
          ink.lastTapX = pt.x;
          ink.lastTapY = pt.y;
        }
      } else if (minigame.activeGame === 'waterfall') {
        e.preventDefault();
        if (typeof canvas.setPointerCapture === 'function') {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        const wf = minigame.waterfall;
        if (!wf) return;
        const pt = mgGetCanvasPoint(canvas, e);
        wf.pointerPos = pt;
        const dx = pt.x - wf.px;
        const dy = pt.y - wf.py;
        if (dx * dx + dy * dy > 16) wf.aimAngle = Math.atan2(dy, dx);
        wf.pointerCharging = true;
        mgWfBeginCharge();
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (minigame.state !== 'PLAYING') return;
      if (minigame.activeGame === 'inkslash') {
        const ink = minigame.inkslash;
        if (!ink || !ink.pointerTarget) return;
        e.preventDefault();
        ink.pointerTarget = mgGetCanvasPoint(canvas, e);
      } else if (minigame.activeGame === 'waterfall') {
        const wf = minigame.waterfall;
        if (!wf) return;
        const pt = mgGetCanvasPoint(canvas, e);
        wf.pointerPos = pt;
        const dx = pt.x - wf.px;
        const dy = pt.y - wf.py;
        if (dx * dx + dy * dy > 64) wf.aimAngle = Math.atan2(dy, dx);
      }
    });

    const endMove = e => {
      if (minigame.inkslash) {
        minigame.inkslash.pointerTarget = null;
      }
      if (minigame.waterfall && minigame.waterfall.pointerCharging) {
        minigame.waterfall.pointerCharging = false;
        if (minigame.activeGame === 'waterfall' && minigame.state === 'PLAYING' && minigame.waterfall.charging) {
          mgWfLaunch();
        }
      }
      if (minigame.waterfall && e && e.pointerType !== 'mouse') {
        minigame.waterfall.pointerPos = null;
      }
    };
    canvas.addEventListener('pointerup', endMove);
    canvas.addEventListener('pointercancel', endMove);
    canvas.addEventListener('pointerleave', () => {
      if (minigame.inkslash) minigame.inkslash.pointerTarget = null;
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', e => {
      const tab = $('minigameTab');
      if (!tab || tab.classList.contains('hidden')) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key;
      if (key === 'p' || key === 'P') {
        if (minigame.state === 'PLAYING') { e.preventDefault(); mgPauseGame(); }
        else if (minigame.state === 'PAUSED') { e.preventDefault(); mgResumeGame(); }
        return;
      }
      if (minigame.state !== 'PLAYING') return;

      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        e.preventDefault();
        if (!minigame.keys.left && minigame.activeGame === 'tetris') mgTetrisMove(-1, 0);
        minigame.keys.left = true;
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        e.preventDefault();
        if (!minigame.keys.right && minigame.activeGame === 'tetris') mgTetrisMove(1, 0);
        minigame.keys.right = true;
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        if (minigame.activeGame === 'waterfall') return;
        e.preventDefault();
        minigame.keys.down = true;
      } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        if (minigame.activeGame === 'tetris') { e.preventDefault(); mgTetrisRotate(); }
        else if (minigame.activeGame === 'shaft') { e.preventDefault(); mgShaftJump(); }
        else if (minigame.activeGame === 'waterfall') { e.preventDefault(); mgWfSnapAimToTarget(); }
        else if (minigame.activeGame === 'inkslash') { e.preventDefault(); minigame.keys.up = true; }
      } else if (key === ' ' || key === 'Shift' || key === 'j' || key === 'J') {
        if (key === ' ' && minigame.activeGame === 'shaft') { e.preventDefault(); mgShaftJump(); }
        else if (minigame.activeGame === 'waterfall') {
          e.preventDefault();
          if (!minigame.keys.charge) mgWfBeginCharge();
          minigame.keys.charge = true;
        }
        else if (minigame.activeGame === 'inkslash') { e.preventDefault(); if (!e.repeat) mgDuelDash(); }
      }
    });

    document.addEventListener('keyup', e => {
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') minigame.keys.left = false;
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') minigame.keys.right = false;
      else if (key === 'ArrowUp' || key === 'w' || key === 'W') minigame.keys.up = false;
      else if (key === 'ArrowDown' || key === 's' || key === 'S') minigame.keys.down = false;
      else if (key === ' ' || key === 'Shift' || key === 'j' || key === 'J') {
        const wasCharge = minigame.keys.charge;
        minigame.keys.charge = false;
        if (wasCharge && minigame.activeGame === 'waterfall' && minigame.state === 'PLAYING' && minigame.waterfall && minigame.waterfall.charging) {
          mgWfLaunch();
        }
      }
    });
  }
}

function renderMinigameTab() {
  mgBindEvents();
  if (minigame.state === 'TITLE_MENU') {
    mgSelectGame(minigame.activeGame);
  } else {
    mgRefreshSkillContext();
    mgRenderCanvas();
    mgUpdateHUD();
  }
}
