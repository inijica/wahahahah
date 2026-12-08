/* AI 修改指引：先读 AGENTS.md（文件地图、加载顺序、任务路由）。 */
/* 通用工具与提示见 core.js */
const TOTAL_POINTS = 30;
const alloc = { root: 5, comp: 5, luck: 5 };
let selectedGender = '男';

function remainPoints() {
  return TOTAL_POINTS - (alloc.root + alloc.comp + alloc.luck);
}

function renderAlloc() {
  $('val-root').textContent = alloc.root;
  $('val-comp').textContent = alloc.comp;
  $('val-luck').textContent = alloc.luck;
  const r = remainPoints();
  $('remain').textContent = r;

  document.querySelectorAll('#attrList button').forEach(btn => {
    const attr = btn.dataset.attr;
    const dir = parseInt(btn.dataset.dir);
    if (dir > 0) btn.disabled = r <= 0;
    else btn.disabled = alloc[attr] <= 1;
  });

  const surname = $('surname').value.trim();
  const givenName = $('givenName').value.trim();
  const zi = $('zi').value.trim();
  $('startBtn').disabled = !(surname && givenName && zi && r === 0);
}

document.querySelectorAll('#attrList button').forEach(btn => {
  btn.addEventListener('click', () => {
    const attr = btn.dataset.attr;
    const dir = parseInt(btn.dataset.dir);
    if (dir > 0 && remainPoints() > 0) alloc[attr]++;
    if (dir < 0 && alloc[attr] > 1) alloc[attr]--;
    renderAlloc();
  });
});

document.querySelectorAll('.gender-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectedGender = btn.dataset.gender;
    document.querySelectorAll('.gender-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
    });
  });
});

$('surname').addEventListener('input', renderAlloc);
$('givenName').addEventListener('input', renderAlloc);
$('zi').addEventListener('input', renderAlloc);
renderAlloc();

const player = {
  surname: '',
  givenName: '',
  zi: '',
  gender: '男',
  root: 5,
  comp: 5,
  luck: 5,
  constitution: 3,
  neiLi: 0,
  fist: 0, blade: 0, sword: 0, changbing: 0, qimen: 0, hidden: 0,
  medicine: 0,
  poison: 0,
  medicineLessonCount: 0,
  cookCount: 0,
  paintingsDrawn: 0,
  totalPlayMs: 0,
  minigameStats: {
    tetris: { bestScore: 0, bestTime: 0, plays: 0 },
    shaft: { bestScore: 0, bestTime: 0, plays: 0 },
    waterfall: { bestScore: 0, bestTime: 0, plays: 0 },
    inkslash: { bestScore: 0, bestTime: 0, plays: 0 }
  },
  bonusHpRegen: 0,
  bonusDR: 0,
  bonusYiji: 0,
  offlineEarnings: true,
  offlineBonusMs: 0,
  offlineBonusPaused: false,
  dream: { cleared: {}, specialClears: {} },
  teachCd: {},
  maxHp: 0,
  hp: 0,
  speed: 0.15,
  bondXiaPuying: 50,
  bondPeiWenxiu: 0,
  bondDaoMiaomiao: 0,
  bondGuXianchan: 0,
  bondLongZhen: 0,
  bondXieXiaoju: 0,
  bondHuangfuQingyue: 0,
  companionId: 'xiaPuying',
  companionIds: ['xiaPuying'],
  bond: { neiLi: 0, levels: { qingyuan: 12, feishipo: 10, tanafa: 10 }, lastCultAt: 0 },
  bonds: {},
  painting: { active: false, targetId: '', style: 'chuchen', lastTickAt: 0, progressMs: 0 },
  wuguan: {
    discipleWins: 0,
    discipleCdAt: 0,
    discipleLevels: { xunfengGun: 1, cuqianYinggong: 1, shunfengBu: 1, cuqianTuna: 1 },
    masterDefeated: false,
    longjinGifted: false,
    studyCdAt: 0,
    study: { active: false, weaponKey: '', progressMs: 0, lastTickAt: 0 }
  },
  skills: [],
  techniques: [],
  inventory: [],
  farm: typeof defaultFarmState === 'function' ? defaultFarmState() : { plots: [] },
  trainingActivity: '',
  trainingInteractionEfficiency: 0,
  trainingOtherBonus: 1,
  trainingLastTick: 0,
  trainingSelections: { '招式':'zhenshan', '轻功':'', '外功':'qiangshen', '内功':'tanafa' },
  npcLevels: {},
  sparCd: {},
  strategy: {
    enabled: false,
    rounds: [
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 }
    ],
    lowHp: { threshold: 30, skillId: '' },
    allyLowHp: { threshold: 30, skillId: '' }
  },
  bondStrategy: {
    enabled: false,
    rounds: [
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 },
      { skillId: '', maxUses: -1 }
    ],
    lowHp: { threshold: 30, skillId: '' },
    allyLowHp: { threshold: 30, skillId: '' }
  },
  bondStrategies: {}
};

/* 物品与鱼获数据见 items.js */
/* 背包系统见 bag.js */
/* 武学数值与技能 getter 见 skills.js */
function getFishingTechnique() {
  return (player.techniques || []).find(x => x.id === 'fishing') || null;
}
function getFishingLevel() {
  const skill = getFishingTechnique();
  return skill ? Math.max(0, Number(skill.level) || 0) : 0;
}
function getTechniqueExpNeed(level) {
  const n = Math.max(1, Number(level) || 1);
  const base = 125 + 25 * n * (n - 1) + 2 * n * (n - 1) * (n - 1);
  const red = typeof getDanshengExpNeedReduction === 'function' ? getDanshengExpNeedReduction() : 0;
  const value = base * Math.max(0.1, 1 - red);
  return Number.isFinite(value) ? value : Number.MAX_VALUE;
}
function getFishingExpNeed(level) {
  return getTechniqueExpNeed(level);
}
function getFishingLuckBonus(level = getFishingLevel()) {
  let bonus = Math.floor(level / 2);
  if (level >= 10) bonus += 2;
  if (level >= 30) bonus += 20;
  if (level >= 70) bonus += 50;
  return bonus;
}
function getTotalLuck() {
  const qingnangLuck = typeof getQingnangLuckBonus === 'function' ? getQingnangLuckBonus() : 0;
  return (Number(player.luck) || 0) + getFishingLuckBonus() + getDanshengLuckBonus() + qingnangLuck +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('luck') : 0);
}

function getFishingExpMultiplier() {
  return (1 + getTotalLuck() * 0.03) * getDanshengTechExpMult();
}

function getPaodingExpMultiplier() {
  return (1 + getTotalComp() * 0.03) * getDanshengTechExpMult();
}
function getFishingQualityFixed(level = getFishingLevel()) {
  return (level >= 5 ? 10 : 0) + (level >= 20 ? 35 : 0);
}
function getFishingQualityMultiplier(level = getFishingLevel()) {
  return (level >= 10 ? 1.1 : 1) * (level >= 30 ? 1.2 : 1) * (level >= 70 ? 1.5 : 1);
}
function getFishingSpeedFactor(level = getFishingLevel(), concurrent = !!(typeof player !== 'undefined' && player && (player.trainingActivity || (typeof isPaintingActive === 'function' && isPaintingActive())) && level >= 100)) {
  return Math.max(0.1, 1 + level / 100 - (concurrent && level >= 100 ? 0.6 : 0));
}
function getFishingDuration() {
  const L = getFishingLevel();
  let duration = 25000 / getFishingSpeedFactor(L);
  if (L >= 30) duration -= 1000;
  if (L >= 50) duration -= 2000;
  return Math.max(1000, duration);
}

function hasChenyuan() {
  return getFishingLevel() >= 125;
}
function getChenyuanSpeedReduction() {
  const L = getFishingLevel();
  return L >= 125 ? L / 30 : 0;
}

function ensureFishingTechnique() {
  if (!Array.isArray(player.techniques)) player.techniques = [];
  let skill = getFishingTechnique();
  if (!skill) {
    skill = { id: 'fishing', name: '渔者', level: 0, exp: 0 };
    player.techniques.push(skill);
  } else {
    skill.name = '渔者';
  }
  return skill;
}
function addFishingExp(amount) {
  const skill = getFishingTechnique();
  if (!skill || !(amount > 0)) return 0;
  skill.exp = (Number(skill.exp) || 0) + amount;
  let gainedLevels = 0;
  let guard = 0;
  while (skill.exp >= getFishingExpNeed(skill.level) && guard++ < 1000) {
    skill.exp -= getFishingExpNeed(skill.level);
    skill.level++;
    gainedLevels++;
  }
  if (gainedLevels) updateAttrUI();
  renderTechniques();
  saveGame();
  return amount;
}

function getPaodingTechnique() {
  return (player.techniques || []).find(x => x.id === 'paoding') || null;
}
function getPaodingLevel() {
  const t = getPaodingTechnique();
  return t ? Math.max(0, Number(t.level) || 0) : 0;
}
function ensurePaodingTechnique() {
  if (!Array.isArray(player.techniques)) player.techniques = [];
  let t = getPaodingTechnique();
  if (!t) {
    t = { id: 'paoding', name: '庖丁', level: 0, exp: 0 };
    player.techniques.push(t);
  }
  return t;
}
function getPaodingExpNeed(level) {
  return getTechniqueExpNeed(level);
}
function addPaodingExp(amount) {
  const t = getPaodingTechnique();
  if (!t || !(amount > 0)) return 0;
  t.exp = (Number(t.exp) || 0) + amount;
  let gainedLevels = 0;
  let guard = 0;
  while (t.exp >= getPaodingExpNeed(t.level) && guard++ < 1000) {
    t.exp -= getPaodingExpNeed(t.level);
    t.level++;
    gainedLevels++;
  }
  if (gainedLevels) updateAttrUI();
  renderTechniques();
  saveGame();
  return gainedLevels;
}
/* 庖丁技艺每级刀法 +1；突破节点 +5/+35/+100 为固定值，不吃见微知著 */
function getPaodingBladeBonus() {
  const lv = getPaodingLevel();
  let bonus = lv;
  if (lv >= 10) bonus += 5;
  if (lv >= 25) bonus += 35;
  if (lv >= 50) bonus += 100;
  return bonus;
}
function getTotalBlade() {
  return player.blade + getPaodingBladeBonus() + getPaodingDaoBladeBonus() +
    (typeof getShanjunBladeBonus === 'function' ? getShanjunBladeBonus() : 0) +
    (typeof getXieXiaojuBladeBonus === 'function' ? getXieXiaojuBladeBonus() : 0) +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('blade') : 0);
}

/* 庖丁技艺的悟性加成：每 2 级 +1，25/50 级节点 +10/+25。
   庖丁是技艺，不是武功，没有见微知著，因此不乘 getPerLayerMult。 */
function getPaodingCompBonus() {
  const lv = getPaodingLevel();
  let bonus = Math.floor(lv / 2);
  if (lv >= 25) bonus += 10;
  if (lv >= 50) bonus += 25;
  return bonus;
}
function getTotalComp() {
  return player.comp + getPaodingCompBonus() + getJiusiCompBonus() + getDanshengCompBonus() +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('comp') : 0);
}

/* ================= 技艺 · 丹生 与 绘画系统 ================= */
const PAINTING_BASE_DURATION_MS = 15 * 60 * 1000;
const XIE_PAINT_LESSON_CD_MS = 10 * 60 * 1000;

function getPaintingsDrawnCount() {
  const n = Number(player.paintingsDrawn);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}
function getPaintingExpPerSec() {
  const lv = getDanshengLevel();
  const drawn = getPaintingsDrawnCount();
  const compBonus = 1 + getTotalComp() * 0.03;
  const techMult = getDanshengTechExpMult();
  return (10 + lv * 2 + drawn) * compBonus * techMult / 60;
}

function getDanshengTechnique() {
  return (player.techniques || []).find(x => x && x.id === 'dansheng') || null;
}
function getDanshengLevel() {
  const t = getDanshengTechnique();
  return t ? Math.max(0, Number(t.level) || 0) : 0;
}
function ensureDanshengTechnique() {
  if (!Array.isArray(player.techniques)) player.techniques = [];
  let t = getDanshengTechnique();
  if (!t) {
    t = { id: 'dansheng', name: '丹生', level: 0, exp: 0 };
    player.techniques.push(t);
  } else {
    t.name = '丹生';
  }
  return t;
}
function getDanshengExpNeed(level) {
  return getTechniqueExpNeed(level);
}
function getDanshengCompBonus(lv = getDanshengLevel()) {
  const l = Math.max(0, Number(lv) || 0);
  let bonus = Math.floor(l / 2);
  if (l >= 10) bonus += 5;
  if (l >= 25) bonus += 15;
  if (l >= 100) bonus += 25;
  return bonus;
}
function getDanshengLuckBonus(lv = getDanshengLevel()) {
  const l = Math.max(0, Number(lv) || 0);
  let bonus = 0;
  if (l >= 10) bonus += 5;
  if (l >= 50) bonus += 20;
  if (l >= 100) bonus += 25;
  return bonus;
}
function getDanshengShenningBonus(lv = getDanshengLevel()) {
  const l = Math.max(0, Number(lv) || 0);
  let bonus = 0;
  if (l >= 10) bonus += 5;
  if (l >= 25) bonus += 5;
  if (l >= 50) bonus += 10;
  if (l >= 100) bonus += 20;
  return bonus;
}
function getDanshengTechExpMult(lv = getDanshengLevel()) {
  const l = Math.max(0, Number(lv) || 0);
  if (l <= 0) return 1;
  const tierBonus = (l >= 25 ? 0.20 : 0) + (l >= 50 ? 0.30 : 0) + (l >= 100 ? 0.50 : 0);
  return (1 + l * 0.025) * (1 + tierBonus);
}
function getDanshengExpNeedReduction(lv = getDanshengLevel()) {
  const l = Math.max(0, Number(lv) || 0);
  let red = 0;
  if (l >= 10) red += 0.10;
  if (l >= 25) red += 0.10;
  if (l >= 50) red += 0.20;
  if (l >= 100) red += 0.30;
  return Math.min(0.70, red);
}
function getDanshengExpMultiplier() {
  return (1 + getTotalComp() * 0.03) * getDanshengTechExpMult();
}
function getMaxCompanionSlots() {
  const lv = getDanshengLevel();
  if (lv >= 120) return 3;
  if (lv >= 50) return 2;
  return 1;
}
function addDanshengExp(amount, skipSave = false) {
  const t = getDanshengTechnique();
  if (!t || !(amount > 0)) return 0;
  t.exp = (Number(t.exp) || 0) + amount;
  let gainedLevels = 0;
  let guard = 0;
  while (t.exp >= getDanshengExpNeed(t.level) && guard++ < 1000) {
    t.exp -= getDanshengExpNeed(t.level);
    t.level++;
    gainedLevels++;
  }
  if (gainedLevels) {
    updateAttrUI();
    if (typeof renderBondPanel === 'function') renderBondPanel();
  }
  if (typeof renderTechniques === 'function') renderTechniques();
  if (!skipSave || gainedLevels > 0) saveGame();
  return gainedLevels;
}
function ensurePaintingState() {
  if (!player.painting || typeof player.painting !== 'object') {
    player.painting = { active: false, targetId: '', style: 'chuchen', lastTickAt: 0, progressMs: 0 };
  }
  const p = player.painting;
  p.active = !!p.active;
  if (typeof p.targetId !== 'string') p.targetId = '';
  if (typeof PAINTING_STYLES === 'object' && !PAINTING_STYLES[p.style]) p.style = 'chuchen';
  if (!Number.isFinite(Number(p.lastTickAt)) || Number(p.lastTickAt) < 0) p.lastTickAt = 0;
  if (!Number.isFinite(Number(p.progressMs)) || Number(p.progressMs) < 0) p.progressMs = 0;
  return p;
}
function isPaintingActive() {
  return !!ensurePaintingState().active;
}
function getPaintingDurationMs(lv = getDanshengLevel()) {
  const speedFactor = 1 + Math.max(0, Number(lv) || 0) / 100;
  return Math.max(5000, PAINTING_BASE_DURATION_MS / speedFactor);
}
function getPaintingConfigSummary() {
  const p = ensurePaintingState();
  const unlocked = typeof getUnlockedBondCharIds === 'function' ? getUnlockedBondCharIds() : ['xiaPuying'];
  const cid = unlocked.includes(p.targetId) ? p.targetId : (unlocked[0] || 'xiaPuying');
  const def = typeof getBondCharDef === 'function' ? getBondCharDef(cid) : { name: '夏扑萤' };
  const st = (typeof PAINTING_STYLES === 'object' && PAINTING_STYLES[p.style]) || { name: '出尘', label: '悟性' };
  return `绘画对象：${def.name} · 风格：${st.name}（${st.label}） · 点击修改`;
}
function getPaintingStatusText() {
  const p = ensurePaintingState();
  if (!p.active) return '';
  const unlocked = typeof getUnlockedBondCharIds === 'function' ? getUnlockedBondCharIds() : ['xiaPuying'];
  const cid = unlocked.includes(p.targetId) ? p.targetId : (unlocked[0] || 'xiaPuying');
  const def = typeof getBondCharDef === 'function' ? getBondCharDef(cid) : { name: '夏扑萤' };
  const st = (typeof PAINTING_STYLES === 'object' && PAINTING_STYLES[p.style]) || { name: '出尘', label: '悟性' };
  const dur = getPaintingDurationMs();
  const pct = Math.min(99, Math.floor((p.progressMs / dur) * 100));
  const leftSec = Math.max(1, Math.ceil((dur - p.progressMs) / 1000));
  const leftText = typeof fmtDurationCN === 'function' ? fmtDurationCN(leftSec) : `${leftSec}秒`;
  return `正在绘画【${def.name} · ${st.name}】 进度 ${pct}%（约剩 ${leftText}）`;
}
function startPainting(silent = false) {
  if (!player.surname || !storyFlags.danshengUnlocked) return false;
  if (typeof battleActive === 'function' && battleActive()) {
    if (!silent) showToast('正在战斗中，请先结束战斗');
    return false;
  }
  ensureDanshengTechnique();
  const p = ensurePaintingState();
  const unlocked = getUnlockedBondCharIds();
  if (!p.targetId || !unlocked.includes(p.targetId)) {
    p.targetId = unlocked[0] || 'xiaPuying';
  }
  if (typeof PAINTING_STYLES === 'object' && !PAINTING_STYLES[p.style]) {
    p.style = 'chuchen';
  }
  if (typeof stopTraining === 'function') stopTraining();
  if (typeof fishing === 'object' && fishing.running && getFishingLevel() < 100 && typeof cancelFishing === 'function') {
    cancelFishing();
  }
  if (typeof cancelWuguanStudy === 'function') cancelWuguanStudy(false, true);
  p.active = true;
  p.lastTickAt = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  if (typeof updateTrainingUI === 'function') updateTrainingUI();
  if (typeof renderTechniques === 'function') renderTechniques();
  saveGame();
  if (!silent) {
    const def = getBondCharDef(p.targetId);
    const st = PAINTING_STYLES[p.style] || { name: '出尘' };
    showToast(`开始绘画【${def.name} · ${st.name}】`);
  }
  return true;
}
function stopPainting(silent = false) {
  const p = ensurePaintingState();
  if (!p.active) return;
  p.active = false;
  p.lastTickAt = 0;
  if (typeof updateTrainingUI === 'function') updateTrainingUI();
  saveGame();
  if (!silent) showToast('已停止绘画');
}
function completeOnePainting(charId, styleKey) {
  const def = getBondCharDef(charId);
  const st = (typeof PAINTING_STYLES === 'object' && PAINTING_STYLES[styleKey]) || { id: 'chuchen', name: '出尘' };
  player.paintingsDrawn = getPaintingsDrawnCount() + 1;
  if (typeof addItem === 'function') {
    addItem('portrait', 1, { charId: def.id, style: st.id });
  }
  addIntel(`你绘成了一幅【${def.name}的画像（${st.name}）】（累计已完成 ${player.paintingsDrawn} 幅）。`, 'good');
  if (typeof renderBag === 'function') renderBag();
}
function paintingTick() {
  if (!player.surname) return;
  const p = ensurePaintingState();
  if (!p.active) return;
  const now = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  if (!p.lastTickAt) {
    p.lastTickAt = now;
    return;
  }
  const dt = Math.max(0, now - p.lastTickAt);
  p.lastTickAt = now;
  if (dt <= 0) return;
  const expGain = getPaintingExpPerSec() * (dt / 1000);
  if (expGain > 0) addDanshengExp(expGain, true);
  p.progressMs += dt;
  const unlocked = getUnlockedBondCharIds();
  if (!p.targetId || !unlocked.includes(p.targetId)) {
    p.targetId = unlocked[0] || 'xiaPuying';
  }
  let completed = 0;
  let guard = 0;
  while (guard++ < 200) {
    const dur = getPaintingDurationMs();
    if (p.progressMs < dur) break;
    p.progressMs -= dur;
    completeOnePainting(p.targetId, p.style);
    completed++;
  }
  if (completed > 0) {
    updateAttrUI();
    if (typeof renderTechniques === 'function') renderTechniques();
    if (typeof updateTrainingUI === 'function') updateTrainingUI();
    saveGame();
  }
}
function resumeOfflinePainting() {
  if (!storyFlags.danshengUnlocked) return;
  startPainting(true);
}
function openPaintingConfigModal() {
  if (!player.surname || !storyFlags.danshengUnlocked) return;
  const p = ensurePaintingState();
  const unlocked = getUnlockedBondCharIds();
  let chosenChar = unlocked.includes(p.targetId) ? p.targetId : (unlocked[0] || 'xiaPuying');
  let chosenStyle = (typeof PAINTING_STYLES === 'object' && PAINTING_STYLES[p.style]) ? p.style : 'chuchen';
  const charButtons = unlocked.map(cid => {
    const def = getBondCharDef(cid);
    return `<button type="button" class="paint-style-btn ${cid === chosenChar ? 'active' : ''}" data-paint-char="${cid}">${escapeHtml(def.name)}</button>`;
  }).join('');
  const styleKeys = typeof PAINTING_STYLES === 'object' ? Object.keys(PAINTING_STYLES) : ['chuchen', 'yanhuo', 'qingjing'];
  const styleButtons = styleKeys.map(sk => {
    const st = PAINTING_STYLES[sk];
    return `<button type="button" class="paint-style-btn ${sk === chosenStyle ? 'active' : ''}" data-paint-style="${sk}">${escapeHtml(st.name)}<small>赠画提升${escapeHtml(st.label)}</small></button>`;
  }).join('');
  openBondModal({
    title: '丹 生 · 绘 画 设 定',
    desc: '选择绘画的人物与画风。完成绘画后将获得对应人物画像，可在羁绊界面点击【赠画】赠予该角色，提升对应属性与羁绊。',
    bodyHtml: `
      <div class="paint-cfg-section">
        <div class="paint-cfg-label">绘 画 对 象</div>
        <div class="paint-style-group" id="paintCfgChars">${charButtons}</div>
      </div>
      <div class="paint-cfg-section">
        <div class="paint-cfg-label">画 作 风 格</div>
        <div class="paint-style-group" id="paintCfgStyles">${styleButtons}</div>
      </div>
    `,
    onMount: () => {
      const charBox = $('paintCfgChars');
      if (charBox) {
        charBox.querySelectorAll('[data-paint-char]').forEach(btn => {
          btn.addEventListener('click', () => {
            chosenChar = btn.dataset.paintChar;
            charBox.querySelectorAll('[data-paint-char]').forEach(b => b.classList.toggle('active', b === btn));
          });
        });
      }
      const styleBox = $('paintCfgStyles');
      if (styleBox) {
        styleBox.querySelectorAll('[data-paint-style]').forEach(btn => {
          btn.addEventListener('click', () => {
            chosenStyle = btn.dataset.paintStyle;
            styleBox.querySelectorAll('[data-paint-style]').forEach(b => b.classList.toggle('active', b === btn));
          });
        });
      }
    },
    buttons: [
      {
        label: '保存设定',
        onClick: () => {
          const changed = p.targetId !== chosenChar || p.style !== chosenStyle;
          p.targetId = chosenChar;
          p.style = chosenStyle;
          if (changed) p.progressMs = 0;
          if (typeof renderTechniques === 'function') renderTechniques();
          if (typeof updateTrainingUI === 'function') updateTrainingUI();
          saveGame();
          const def = getBondCharDef(chosenChar);
          const st = PAINTING_STYLES[chosenStyle];
          showToast(`已设定绘画：${def.name} · ${st ? st.name : ''}`);
        }
      },
      { label: '取消' }
    ]
  });
}
function startXiePaintLesson() {
  if (!player.surname || !storyFlags.danshengUnlocked) return;
  const cdAt = Number((player.teachCd || {}).xiePaintLesson) || 0;
  const cdLeft = Math.max(0, cdAt - Date.now());
  if (cdLeft > 0) {
    const leftSec = Math.ceil(cdLeft / 1000);
    const leftStr = typeof fmtDurationCN === 'function' ? fmtDurationCN(leftSec) : `${leftSec}秒`;
    showToast(`刚请教过绘画呢，过${leftStr}再来吧`, 1500);
    return;
  }
  ensureDanshengTechnique();
  if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
  player.teachCd.xiePaintLesson = Date.now() + XIE_PAINT_LESSON_CD_MS;
  saveGame();
  showDialogNode('xiePaintLesson');
}

function getPaodingFixedBonus() {
  const lv = getPaodingLevel();
  let bonus = 0;
  if (lv >= 5) bonus += 10;
  if (lv >= 25) bonus += 30;
  if (lv >= 75) bonus += 100;
  return bonus;
}
function getPaodingQualityMultiplier() {
  const lv = getPaodingLevel();
  let m = 1;
  if (lv >= 10) m += 0.05;
  if (lv >= 50) m += 0.20;
  if (lv >= 75) m += 0.35;
  return m;
}
function getPaodingDoubleChance() {
  const lv = getPaodingLevel();
  return lv >= 50 ? Math.max(0, lv - 20) / 100 : 0;
}
function hasJieniu() {
  return getPaodingLevel() >= 100;
}

/* 钓鱼系统见 fishing.js */
/* 烹饪配方见 items.js */

/* 烹饪系统见 cooking.js */
/* 武功修炼见 training.js */
let lastStudyTickAt = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
let lastPlayTimeRealAt = Date.now();

function tickOnlinePlayTime() {
  const realNow = Date.now();
  const realDt = Math.max(0, realNow - lastPlayTimeRealAt);
  lastPlayTimeRealAt = realNow;
  if (!player.surname) return;
  /* 页面保持打开期间（含切屏时段）累计游戏时长；读档/新开档时已重置 lastPlayTimeRealAt 以排除离线间隙 */
  player.totalPlayMs = (Number(player.totalPlayMs) || 0) + realDt;
}

function formatTotalPlayTime(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const parts = [];
  if (days > 0) parts.push(`${days} 天`);
  if (hours > 0 || days > 0) parts.push(`${hours} 小时`);
  if (mins > 0 || hours > 0 || days > 0) parts.push(`${mins} 分`);
  parts.push(`${secs} 秒`);
  return parts.join(' ');
}

function ensureMinigameStats() {
  if (!player.minigameStats || typeof player.minigameStats !== 'object') {
    player.minigameStats = {};
  }
  ['tetris', 'shaft', 'waterfall', 'inkslash'].forEach(k => {
    const s = player.minigameStats[k];
    if (!s || typeof s !== 'object') {
      player.minigameStats[k] = { bestScore: 0, bestTime: 0, plays: 0 };
    } else {
      s.bestScore = Number.isFinite(Number(s.bestScore)) && Number(s.bestScore) >= 0 ? Number(s.bestScore) : 0;
      s.bestTime = Number.isFinite(Number(s.bestTime)) && Number(s.bestTime) >= 0 ? Number(s.bestTime) : 0;
      s.plays = Number.isFinite(Number(s.plays)) && Number(s.plays) >= 0 ? Math.floor(Number(s.plays)) : 0;
    }
  });
  return player.minigameStats;
}

function renderStatsPanel() {
  const ptEl = $('st-playtime');
  if (ptEl) ptEl.textContent = formatTotalPlayTime(player.totalPlayMs);
  const charEl = $('st-character');
  if (charEl) {
    const full = (player.surname || '') + (player.givenName || '');
    charEl.textContent = full ? (player.zi ? `${full}（字${player.zi}）` : full) : '—';
  }
  const skEl = $('st-skills');
  if (skEl) skEl.textContent = `${Array.isArray(player.skills) ? player.skills.length : 0} 门`;
  const techEl = $('st-techs');
  if (techEl) {
    const lifeTechs = (player.techniques || []).filter(t => t && ['fishing', 'paoding', 'farmer', 'dansheng'].includes(t.id));
    techEl.textContent = `${lifeTechs.length} 项`;
  }
  const paintEl = $('st-paintings');
  if (paintEl) paintEl.textContent = `${getPaintingsDrawnCount()} 幅`;
  const cookEl = $('st-cooks');
  if (cookEl) cookEl.textContent = `${Math.max(0, Math.floor(Number(player.cookCount) || 0))} 次`;
  const mg = ensureMinigameStats();
  const tbEl = $('st-tetris-best');
  if (tbEl) tbEl.textContent = mg.tetris.bestScore.toFixed(1);
  const ttEl = $('st-tetris-time');
  if (ttEl) ttEl.textContent = `${mg.tetris.bestTime.toFixed(1)} 秒`;
  const sbEl = $('st-shaft-best');
  if (sbEl) sbEl.textContent = mg.shaft.bestScore.toFixed(1);
  const stEl = $('st-shaft-time');
  if (stEl) stEl.textContent = `${mg.shaft.bestTime.toFixed(1)} 秒`;
  const wbEl = $('st-waterfall-best');
  if (wbEl) wbEl.textContent = mg.waterfall.bestScore.toFixed(1);
  const wtEl = $('st-waterfall-time');
  if (wtEl) wtEl.textContent = `${mg.waterfall.bestTime.toFixed(1)} 秒`;
  const ibEl = $('st-inkslash-best');
  if (ibEl) ibEl.textContent = mg.inkslash.bestScore.toFixed(1);
  const itEl = $('st-inkslash-time');
  if (itEl) itEl.textContent = `${mg.inkslash.bestTime.toFixed(1)} 秒`;
}

setInterval(()=>{
  tickOnlinePlayTime();
  const studyNow = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  const studyDt = Math.max(0, (studyNow - lastStudyTickAt) / 1000);
  lastStudyTickAt = studyNow;
  studyTick(studyDt);
  trainingTick();
  paintingTick();
  if (typeof wuguanStudyTick === 'function') wuguanStudyTick();
  bondNeiLiTick();
  bondCultivationTick();
  updateTrainingUI();
  if (typeof updateWuguanUI === 'function') updateWuguanUI();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  if (!$('skillTab').classList.contains('hidden')) renderSkills();
  const bt = $('bondTab');
  if (bt && !bt.classList.contains('hidden')) renderBondPanel();
  const st = $('statsTab');
  if (st && !st.classList.contains('hidden')) renderStatsPanel();
  if (player.surname) saveGame();
},1000);

document.addEventListener('visibilitychange', () => {
  tickOnlinePlayTime();
  if (document.hidden) {
    if (typeof pauseMinigameIfActive === 'function') pauseMinigameIfActive();
    if (player.surname) saveGame();
    return;
  }
  trainingTick();
  paintingTick();
  if (typeof wuguanStudyTick === 'function') wuguanStudyTick();
  neiLiTick();
  bondNeiLiTick();
  bondCultivationTick();
  updateTrainingUI();
  if (typeof updateWuguanUI === 'function') updateWuguanUI();
  updateNeiLiDisplays();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  const st = $('statsTab');
  if (st && !st.classList.contains('hidden')) renderStatsPanel();
});

/* 内力与活脉见 neili.js */
let storyFinished = false;
let mainView = 'story';
let dialogTimer = null;

function getStoryText() {
  const role = player.gender === '女' ? '养女' : '养子';
  return '你是村中铁匠“赵铁柱”的' + role + '，除了你以外，赵铁柱还收养了一个女儿“夏扑萤”。\n\n' +
         '她很烦人，总是缠着你，“使唤”你去做各种差事，如若不应，便要黏着你撒娇上一整天。';
}

function renderStory() {
  const el = $('storyContent');
  if (!el) return;
  el.innerHTML = '<div class="story-text">' + escapeHtml(getStoryText()) + '</div>';
}

function updateXiaPuyingHomeNpc() {
  const el = $('npcXiaPuyingHome');
  if (!el) return;
  const show = !!storyFlags.xuanlanLearned && !storyFlags.homeTalkDone;
  el.style.display = show ? '' : 'none';
}

/* 不速之客：夏扑萤的玄览家谈结束后出现在家门口 */
function updateBuSuzhikeNpc() {
  const el = $('npcBuSuzhike');
  if (!el) return;
  const show = !!storyFlags.xuanlanLearned && !!storyFlags.homeTalkDone && !storyFlags.peiStoryDone && !storyFlags.whiteRobeRetryReady;
  el.style.display = show ? '' : 'none';
}

/* 白衣怪人战败后：留在住处等待玩家重新迎战 */
function updateWhiteRobeNpc() {
  const el = $('npcWhiteRobe');
  if (!el) return;
  const show = !!storyFlags.whiteRobeRetryReady && !storyFlags.peiStoryDone && !storyFlags.leftVillage;
  el.style.display = show ? '' : 'none';
}

/* 白衣怪人战后：裴文秀出现在你的家，交谈后解锁启程 */
function updatePeiWenxiuHomeNpc() {
  const el = $('npcPeiWenxiuHome');
  if (!el) return;
  const show = !!storyFlags.peiStoryDone && !storyFlags.peiPostTalkDone && !storyFlags.leftVillage;
  el.style.display = show ? '' : 'none';
}

function updateDepartBtn() {
  const btn = $('departBtn');
  if (!btn) return;
  const show = !!storyFlags.departUnlocked && !storyFlags.leftVillage;
  btn.style.display = show ? '' : 'none';
}

function updateArriveBtn() {
  const btn = $('arriveBtn');
  if (!btn) return;
  const show = !!storyFlags.leftVillage && !storyFlags.arrivedCapital;
  btn.style.display = show ? '' : 'none';
}

function updateMapView() {
  const zj = $('zhaojiaMap');
  const cm = $('carriageMap');
  const cap = $('capitalMap');
  if (zj) zj.style.display = (!storyFlags.leftVillage && !storyFlags.arrivedCapital) ? '' : 'none';
  if (cm) cm.style.display = (storyFlags.leftVillage && !storyFlags.arrivedCapital) ? '' : 'none';
  if (cap) cap.style.display = storyFlags.arrivedCapital ? '' : 'none';
}

/* 京城住处与西巷、天街 */
function updateCapitalNpcs() {
  const showPeiFirst = !!storyFlags.arrivedCapital && !storyFlags.capitalPeiTalkDone;
  const showPeiReturn = !!storyFlags.arrivedCapital && !!storyFlags.capitalPeiTalkDone &&
    !!storyFlags.tianjieStumbleDone && !!storyFlags.tianjieFengnianlouDone && !storyFlags.capitalPeiReturnDone;
  const showPeiXieTalk = !!storyFlags.arrivedCapital && !!storyFlags.xieXiaojuDone && !storyFlags.capitalPeiXieTalkDone;
  const showPei = showPeiFirst || showPeiReturn || showPeiXieTalk;
  const showXieXiaoju = !!storyFlags.arrivedCapital && !!storyFlags.tianjieStumbleDone &&
    !!storyFlags.tianjieFengnianlouDone && !!storyFlags.capitalPeiReturnDone && !storyFlags.xieXiaojuDone;
  const npc = $('npcPeiWenxiuCapital');
  if (npc) npc.style.display = showPei ? '' : 'none';
  const xieEl = $('npcXieXiaoju');
  if (xieEl) xieEl.style.display = showXieXiaoju ? '' : 'none';
  const row = $('capitalResidenceNpcs');
  if (row) row.style.display = (showPei || showXieXiaoju) ? '' : 'none';
  const farmBtn = $('farmOpenBtn');
  if (farmBtn) farmBtn.style.display = (storyFlags.arrivedCapital && storyFlags.farmUnlocked) ? '' : 'none';
  const paintRow = $('capitalResidenceRow2');
  if (paintRow) paintRow.style.display = (storyFlags.arrivedCapital && storyFlags.danshengUnlocked) ? '' : 'none';

  const showDistricts = !!storyFlags.arrivedCapital && !!storyFlags.capitalPeiTalkDone;
  const westAlley = $('capitalWestAlley');
  if (westAlley) westAlley.style.display = showDistricts ? '' : 'none';
  const tianjie = $('capitalTianjie');
  if (tianjie) tianjie.style.display = showDistricts ? '' : 'none';

  const wuguanEl = $('npcWuguan');
  if (wuguanEl) wuguanEl.style.display = showDistricts ? '' : 'none';
  const diziEl = $('npcQingchengDizi');
  if (diziEl) diziEl.style.display = (showDistricts && !storyFlags.qingchengDiziDefeated) ? '' : 'none';
  const shishuEl = $('npcShishu');
  if (shishuEl) shishuEl.style.display = (showDistricts && storyFlags.qingchengDiziDefeated && !storyFlags.qingchengShishuDefeated) ? '' : 'none';
  const laoShishuEl = $('npcLaoShishu');
  if (laoShishuEl) laoShishuEl.style.display = (showDistricts && storyFlags.qingchengShishuDefeated) ? '' : 'none';
  if (typeof updateWuguanUI === 'function') updateWuguanUI();

  const stumbleEl = $('npcTianjieStumble');
  if (stumbleEl) stumbleEl.style.display = (showDistricts && !storyFlags.tianjieStumbleDone) ? '' : 'none';
  const fnlEl = $('npcTianjieFengnianlou');
  if (fnlEl) fnlEl.style.display = (showDistricts && !storyFlags.tianjieFengnianlouDone) ? '' : 'none';
  const tianjieXieEl = $('npcTianjieXieXiaoju');
  if (tianjieXieEl) tianjieXieEl.style.display = (showDistricts && storyFlags.capitalPeiXieTalkDone) ? '' : 'none';

  const slums = $('capitalSlums');
  if (slums) slums.style.display = showDistricts ? '' : 'none';
  const anmintangEl = $('npcAnmintang');
  if (anmintangEl) anmintangEl.style.display = showDistricts ? '' : 'none';
}

function renderMainTab() {
  const sv = $('storyView'), vv = $('villageView'), dv = $('dialogView');
  if (!sv) return;
  sv.style.display = mainView === 'story' ? 'flex' : 'none';
  vv.style.display = mainView === 'village' ? 'flex' : 'none';
  dv.style.display = mainView === 'dialog' ? 'flex' : 'none';
  if (mainView === 'story') renderStory();
  updateMapView();
  updateSidePanel();
  updateTrainingUI();
  updateFishingBtn();
  updateXiaPuyingHomeNpc();
  updateBuSuzhikeNpc();
  updateWhiteRobeNpc();
  updatePeiWenxiuHomeNpc();
  updateDepartBtn();
  updateArriveBtn();
  updateLiQianyuanNpc();
  updateCapitalNpcs();
}

function updateSidePanel() {
  const nameEl = $('s-name');
  if (!nameEl) return;
  nameEl.textContent = player.surname + player.givenName;
  $('s-gender').textContent = player.gender;
  $('s-zi').textContent = player.zi || '—';
  $('s-root').textContent = Math.round(getTotalRoot());
  $('s-comp').textContent = Math.round(getTotalComp());
  $('s-luck').textContent = Math.round(getTotalLuck());
  $('s-con').textContent = Math.round(getTotalCon());
  $('s-neili').textContent = fmtNeiLi(getTotalNeiLi());
}

$('storyContinueBtn').addEventListener('click', () => {
  if (storyFinished) return;
  storyFinished = true;
  mainView = 'village';
  saveGame();
  renderMainTab();
});

let currentDialogNode = null;
let currentDialogOptions = [];
let waitClickActive = false;

const storyFlags = {
  fishingUnlocked: false,
  firstFishCaught: false,
  cookingUnlocked: false,
  chuilunObtained: false,
  luoyingHint: false,
  luoyingDone: false,
  qingyuanObtained: false,
  liQianyuanUnlocked: false,
  liQianyuanTalked: false,
  liQianyuanDefeated: false,
  xuanlanLearned: false,
  fishRefusedOnce: false,
  fishCookedBond: false,
  fishReviewDone: false,
  huomaiLearned: false,
  homeTalkDone: false,
  peiAskedBrother: false,
  peiAskedBreak: false,
  peiAskedLotus: false,
  peiSparDone: false,
  peiSparWinBond: false,
  peiLeaveBond: false,
  whiteRobeRetryReady: false,
  peiStoryDone: false,
  peiPostTalkDone: false,
  departUnlocked: false,
  leftVillage: false,
  arrivedCapital: false,
  capitalPeiTalkDone: false,
  farmUnlocked: false,
  qingchengDiziDefeated: false,
  qingchengShishuRan: false,
  qingchengShishuDefeated: false,
  shishuSpared: false,
  daoMiaomiaoFought: false,
  daoMiaomiaoDefeated: false,
  yuxuObtained: false,
  yuxuFirstGranted: false,
  tianjieStumbleDone: false,
  tianjieFengnianlouDone: false,
  airCujuSwitch: false,
  capitalPeiReturnDone: false,
  xieXiaojuDone: false,
  xieXiaojuPreempt: false,
  xieXiaojuMisunderstand: false,
  capitalPeiXieTalkDone: false,
  xieChatStoryDone: false,
  xieLearnEroticBond: false,
  danshengUnlocked: false,
  xieXiaojuBondUnlocked: false,
  farewellTiezhu: false,
  farewellShip: false,
  farewellDaifu: false,
  farewellDaifuJinzhen: false,
  farewellLiQianyuan: false,
  farewellShutong: false,
  farewellShutongExtort: false,
  carriagePeiAboutBond: false,
  carriagePeiLotusBond: false,
  anmintangIntroDone: false,
  anmintangJokeDone: false,
  qingnangObtained: false
};

let pendingLuoyingHint = false;

function callName() {
  return player.gender === '女' ? '姐姐' : '哥哥';
}

function brotherSister() {
  return player.gender === '女' ? '姐' : '哥';
}

const dialogTree = window.DIALOG_TREE;

let dialogSkipFn = null;

function typeDialog(text, onDone) {
  const el = $('dialogText');
  const opts = $('dialogOptions');
  el.innerHTML = '';
  opts.classList.remove('show');
  if (dialogTimer) { clearInterval(dialogTimer); dialogTimer = null; }

  dialogSkipFn = () => {
    if (!dialogTimer) return;
    clearInterval(dialogTimer);
    dialogTimer = null;
    el.innerHTML = '';
    text.split('').forEach(ch => {
      if (ch === '\n') { el.appendChild(document.createElement('br')); return; }
      const span = document.createElement('span');
      span.className = 'char-in';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
    });
    dialogSkipFn = null;
    if (typeof onDone === 'function') onDone();
  };

  let i = 0;
  dialogTimer = setInterval(() => {
    if (i >= text.length) {
      clearInterval(dialogTimer);
      dialogTimer = null;
      dialogSkipFn = null;
      if (typeof onDone === 'function') onDone();
      return;
    }
    const ch = text[i++];
    if (ch === '\n') {
      el.appendChild(document.createElement('br'));
      return;
    }
    const span = document.createElement('span');
    span.className = 'char-in';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    el.appendChild(span);
  }, 65);
}

function gainXiaStoryBond(delta) {
  const add = Number(delta) || 0;
  if (!add) return;
  player.bondXiaPuying = Math.max(0, (Number(player.bondXiaPuying) || 0) + add);
  addIntel(`夏扑萤羁绊 ${add > 0 ? '+' : ''}${add}（当前 ${fmtBondStat(getBondValue())}）`, add > 0 ? 'good' : '');
  renderBondPanel();
  saveGame();
  updateAttrUI();
}

/* 裴文秀尚无羁绊面板，先记录数值并写入情报日志；flagKey 用于只发一次 */
function gainPeiStoryBond(delta, flagKey) {
  if (flagKey && storyFlags[flagKey]) return false;
  if (flagKey) storyFlags[flagKey] = true;
  const add = Number(delta) || 0;
  player.bondPeiWenxiu = Math.max(0, (Number(player.bondPeiWenxiu) || 0) + add);
  addIntel(
    `裴文秀羁绊 ${add > 0 ? '+' : ''}${add}（当前 ${Math.round(player.bondPeiWenxiu)}）`,
    add > 0 ? 'good' : ''
  );
  saveGame();
  return true;
}

function showDialogNode(id) {
  waitClickActive = false;
  if (id === 'end') {
    if (pendingLuoyingHint && !storyFlags.luoyingHint) {
      pendingLuoyingHint = false;
      storyFlags.luoyingHint = true;
      addIntel('对岸的桃花林忽然落英纷纷。', 'good');
      updateLuoyingBtn();
      saveGame();
    }
    mainView = 'village';
    renderMainTab();
    return;
  }
  const node = dialogTree[id];
  if (!node) return;

  currentDialogNode = id;
  if (typeof node.onEnter === 'function') node.onEnter();
  if (node.setFlag) {
    storyFlags[node.setFlag] = true;
    updateLiQianyuanNpc();
    saveGame();
  }

  /* 夏扑萤试吃烤鱼的剧情只走一次：之后不再因行囊里有烤鱼而出现 */
  if (node.finishFishReview && !storyFlags.fishReviewDone) {
    storyFlags.fishReviewDone = true;
    updateHillNpc();
    saveGame();
  }

  if (node.triggersLuoying && !storyFlags.luoyingHint) pendingLuoyingHint = true;
  if (node.grantQingyuan) grantQingyuan(node.grantQingyuan);
  if (node.bondGain && !storyFlags.fishCookedBond) {
    storyFlags.fishCookedBond = true;
    player.bondXiaPuying = (Number(player.bondXiaPuying) || 0) + node.bondGain;
    addIntel(`她开心地将烤鱼一扫而空。（夏扑萤羁绊 +${node.bondGain}，当前 ${fmtBondStat(getBondValue())}）`, 'good');
    renderBondPanel();
    saveGame();
    updateAttrUI();
  }

  if (node.bondDelta) {
    const delta = Number(node.bondDelta) || 0;
    if (delta) {
      player.bondXiaPuying = Math.max(0, (Number(player.bondXiaPuying) || 0) + delta);
      addIntel(
        `夏扑萤羁绊 ${delta > 0 ? '+' : ''}${delta}（当前 ${fmtBondStat(getBondValue())}）`,
        delta > 0 ? 'good' : (delta < 0 ? 'bad' : '')
      );
      renderBondPanel();
      saveGame();
      updateAttrUI();
    }
  }
  if (node.finishHomeTalk && !storyFlags.homeTalkDone) {
    storyFlags.homeTalkDone = true;
    updateXiaPuyingHomeNpc();
    saveGame();
  }
  const peiBondAlreadyClaimed = !!(node.peiBondDelta && node.peiBondFlag && storyFlags[node.peiBondFlag]);
  if (node.peiBondDelta) {
    gainPeiStoryBond(node.peiBondDelta, node.peiBondFlag);
  }
  if (node.finishPeiStory && !storyFlags.peiStoryDone) {
    storyFlags.peiStoryDone = true;
    storyFlags.whiteRobeRetryReady = false;
    updateBuSuzhikeNpc();
    updateWhiteRobeNpc();
    updatePeiWenxiuHomeNpc();
    saveGame();
    addIntel('天残与孟清秋带着莲教众人离去，裴文秀仍在你的身旁。', '');
  }
  if (node.finishPeiPostTalk && !storyFlags.peiPostTalkDone) {
    storyFlags.peiPostTalkDone = true;
    storyFlags.departUnlocked = true;
    updatePeiWenxiuHomeNpc();
    updateDepartBtn();
    updateLiQianyuanNpc();
    saveGame();
    addIntel('你们商定启程前往京城，离开赵家村前可先向村民们道别。', 'good');
  }
  if (node.farewellEffect) {
    applyFarewellEffect(node.farewellEffect);
  }

  if (node.unlockFishing && !storyFlags.fishingUnlocked) {
    storyFlags.fishingUnlocked = true;
    ensureFishingTechnique();
    saveGame();
    renderTechniques();
  }
  if (node.consumeFish) {
    consumeBestCookedFish();
  }
  if (node.unlockCooking && !storyFlags.cookingUnlocked) {
    storyFlags.cookingUnlocked = true;
    ensurePaodingTechnique();
    saveGame();
    renderTechniques();
    updateHillNpc();
  }
  if (node.unlockFarm && !storyFlags.farmUnlocked) {
    storyFlags.capitalPeiTalkDone = true;
    storyFlags.farmUnlocked = true;
    if (typeof ensureFarmerTechnique === 'function') ensureFarmerTechnique();
    if (typeof ensureFarmState === 'function') ensureFarmState();
    updateCapitalNpcs();
    renderTechniques();
    updateAttrUI();
    saveGame();
  }
  updateFishingBtn();

  mainView = 'dialog';
  renderMainTab();
  $('dialogSpeaker').textContent = node.speaker || '夏 扑 萤';

  const rawOptions = typeof node.options === 'function' ? node.options() : node.options;
  const allOptions = Array.isArray(rawOptions) ? rawOptions : [];
  currentDialogOptions = allOptions;
  const visibleOptions = allOptions
    .map((o, idx) => ({ o, idx }))
    .filter(({ o }) => typeof o.hide !== 'function' || !o.hide());
  const hasOptions = visibleOptions.length > 0;
  const optsEl = $('dialogOptions');

  if (hasOptions) {
    optsEl.innerHTML = visibleOptions.map(({ o, idx }) =>
      `<button class="dialog-opt${o.scene ? ' scene' : ''}" type="button" data-idx="${idx}">${escapeHtml(o.label)}</button>`
    ).join('');
  } else {
    optsEl.innerHTML = '';
  }

  const rawText = typeof node.text === 'function' ? node.text() : node.text;
  const split = splitDialogNotices(rawText);
  const text = split.display;
  const notices = peiBondAlreadyClaimed
    ? split.notices.filter(n => !n.includes('裴文秀羁绊'))
    : split.notices;
  if (node.grantItem && !storyFlags.chuilunObtained) {
    addItem(node.grantItem, 1);
    storyFlags.chuilunObtained = true;
    saveGame();
  }
  typeDialog(text, () => {
    if (hasOptions) {
      optsEl.classList.add('show');
    } else {
      waitClickActive = true;
      optsEl.innerHTML = `<div style="width:100%;text-align:center;color:#8a897c;font-size:calc(12px * var(--font-scale, 1.1));letter-spacing:3px;padding:8px 0;opacity:.75">— 点击继续 —</div>`;
      optsEl.classList.add('show');
    }
    if (notices.length) showToastSequence(notices);
  });
}

function getBestCookedFish() {
  let best = null;
  (player.inventory || []).forEach((slot, idx) => {
    if (slot.id !== 'kaoyu' || !slot.data) return;
    const q = Number(slot.data.quality) || 0;
    if (!best || q > best.quality) {
      best = { slot, idx, quality: q };
    }
  });
  return best;
}

function consumeBestCookedFish() {
  const best = getBestCookedFish();
  if (!best) return null;
  const idx = best.idx;
  const slot = player.inventory[idx];
  if (!slot) return null;
  const data = slot.data;
  slot.qty -= 1;
  if (slot.qty <= 0) player.inventory.splice(idx, 1);
  renderBag();
  saveGame();
  return data;
}

function openFishReviewDialog() {
  const best = getBestCookedFish();
  if (!best) return;
  const q = best.quality;
  if (q <= 20) showDialogNode('fishBurnt');
  else if (q <= 50) showDialogNode('fishHalf');
  else showDialogNode('fishCooked');
}

function fishReviewFinished() {
  /* fishReviewDone 为新增标记；旧存档靠 chuilunObtained / luoyingDone 兜底 */
  return !!(storyFlags.fishReviewDone || storyFlags.chuilunObtained || storyFlags.luoyingDone);
}

function updateHillNpc() {
  const hillNpc = $('npcXiaPuyingHill');
  if (hillNpc) {
    const hasCookedFish = (player.inventory || []).some(s => s.id === 'kaoyu' && s.qty > 0);
    const showFirst = storyFlags.firstFishCaught && !storyFlags.cookingUnlocked;
    const showReview = storyFlags.cookingUnlocked && !fishReviewFinished() && hasCookedFish;
    hillNpc.style.display = (showFirst || showReview) ? '' : 'none';
  }
  const cookBtn = $('cookingOpenBtn');
  if (cookBtn) {
    cookBtn.style.display = storyFlags.cookingUnlocked ? '' : 'none';
  }
  updateLuoyingBtn();
}

function updateLuoyingBtn() {
  const btn = $('luoyingBtn');
  if (!btn) return;
  btn.style.display = (storyFlags.luoyingHint && !storyFlags.luoyingDone) ? '' : 'none';
}

function grantQingyuan(opts = {}) {
  let skill = getQingyuanSkill();
  /* 本次领悟前是否已学会：已学会时不再提示领悟，且奖励经验翻倍 */
  const alreadyKnown = !!skill;
  storyFlags.qingyuanAlreadyKnown = alreadyKnown;
  if (!skill) {
    skill = { id: 'qingyuan', name: '青鸢飞纵', type: '轻功', level: 1, exp: 0 };
    player.skills.push(skill);
  }
  const exp = alreadyKnown ? (Number(opts.exp) || 0) * 2 : (Number(opts.exp) || 0);
  const bond = Number(opts.bond) || 0;

  if (!storyFlags.qingyuanObtained) {
    storyFlags.qingyuanObtained = true;
    if (!alreadyKnown) addIntel('你自夏扑萤的步法中领会了轻功【青鸢飞纵】。', 'good');
  }
  if (exp > 0) addSkillExp(skill, exp);
  if (bond > 0) {
    player.bondXiaPuying = (Number(player.bondXiaPuying) || 0) + bond;
    addIntel(`她抱着你飞掠了一路，笑得眼睛都弯了。（夏扑萤羁绊 +${bond}，当前 ${fmtBondStat(getBondValue())}）`, 'good');
    renderBondPanel();
  }

  storyFlags.luoyingDone = true;

  if (!storyFlags.liQianyuanUnlocked) {
    storyFlags.liQianyuanUnlocked = true;
  }
  updateLiQianyuanNpc();
  updateShutongNpc();
  if (player.trainingSelections && typeof player.trainingSelections === 'object') {
    if (!player.trainingSelections['轻功']) player.trainingSelections['轻功'] = 'qingyuan';
  }

  saveGame();
  renderIntel();
  renderSkills();
  updateAttrUI();
  updateSidePanel();
  updateHillNpc();
  updateLuoyingBtn();
}

function updateFishingBtn() {
  const npc = $('npcXiaPuying');
  if (npc) npc.style.display = storyFlags.fishingUnlocked ? 'none' : '';
  const b = $('fishingBtn');
  if (b) {
    b.style.display = storyFlags.fishingUnlocked ? '' : 'none';
    if (!fishing.running) resetFishingBtn();
  }
  updateHillNpc();
}

function openDialog() {
  if (storyFlags.fishingUnlocked) return;
  showDialogNode(storyFlags.fishRefusedOnce ? 'refuseRetry' : 'start');
}

$('npcXiaPuying').addEventListener('click', openDialog);

const buSuzhikeEl = $('npcBuSuzhike');
if (buSuzhikeEl) {
  buSuzhikeEl.addEventListener('click', () => {
    if (!storyFlags.xuanlanLearned || !storyFlags.homeTalkDone || storyFlags.peiStoryDone || storyFlags.whiteRobeRetryReady) return;
    showDialogNode('peiArrive');
  });
}

const whiteRobeNpcEl = $('npcWhiteRobe');
if (whiteRobeNpcEl) {
  whiteRobeNpcEl.addEventListener('click', () => {
    if (!storyFlags.whiteRobeRetryReady || storyFlags.peiStoryDone || storyFlags.leftVillage) return;
    startWhiteRobeStoryBattle();
  });
}

const hillNpcEl = $('npcXiaPuyingHill');
if (hillNpcEl) {
  hillNpcEl.addEventListener('click', () => {
    if (!storyFlags.cookingUnlocked) {
      showDialogNode('cookingStart');
      return;
    }
    if (fishReviewFinished()) return;
    openFishReviewDialog();
  });
}

const luoyingBtnEl = $('luoyingBtn');
if (luoyingBtnEl) {
  luoyingBtnEl.addEventListener('click', () => {
    if (!storyFlags.luoyingHint || storyFlags.luoyingDone) return;
    showDialogNode('luoyingStart');
  });
}

$('dialogOptions').addEventListener('click', (e) => {
  const btn = e.target.closest('.dialog-opt');
  if (!btn) return;
  const optsEl = $('dialogOptions');
  /* 打字未结束时选项只是透明占位：此时点击当作“跳过打字”，
     不要提前清掉打字定时器并触发战斗等动作，否则冷却拦截后对话会卡死 */
  if (!optsEl.classList.contains('show')) {
    if (dialogSkipFn) dialogSkipFn();
    return;
  }
  const node = dialogTree[currentDialogNode];
  if (!node) return;
  const opt = currentDialogOptions[Number(btn.dataset.idx)];
  if (!opt) return;
  if (dialogTimer) { clearInterval(dialogTimer); dialogTimer = null; }
  if (typeof opt.onSelect === 'function') opt.onSelect();
  if (opt.action === 'spar') { startSpar(opt.npc); return; }
  if (opt.action === 'peiSpar') { startPeiWenxiuStoryBattle(); return; }
  if (opt.action === 'qingchengDiziBattle') { startWestAlleyStoryBattle('qingchengDizi'); return; }
  if (opt.action === 'qingchengZhuanghanBattle') { startWestAlleyStoryBattle('qingchengZhuanghan'); return; }
  if (opt.action === 'daoMiaomiaoBattle') { startWestAlleyStoryBattle('daoMiaomiao'); return; }
  if (opt.action === 'xieXiaojuPreemptBattle') { startXieXiaojuBattle(true); return; }
  if (opt.action === 'teachMedicine') { startMedicineLesson(); return; }
  if (opt.action === 'teachMartial') { startLiQianyuanLesson(); return; }
  if (opt.action === 'anmintangHelp') { startAnmintangHelp(); return; }
  if (opt.action === 'anmintangAnswer') { handleAnmintangAnswer(opt.choiceIndex); return; }
  if (opt.action === 'xieLearnPaint') {
    if (!storyFlags.danshengUnlocked) showDialogNode('xieLearnPaint1');
    else startXiePaintLesson();
    return;
  }
  const nextTarget = typeof opt.next === 'function' ? opt.next() : opt.next;
  if (opt.action === 'leave' || !nextTarget) { showDialogNode('end'); return; }
  showDialogNode(nextTarget);
});

$('dialogView').addEventListener('click', (e) => {
  if (e.target.closest('.dialog-opt')) return;
  if (dialogSkipFn) { dialogSkipFn(); return; }
  if (waitClickActive) {
    waitClickActive = false;
    const node = dialogTree[currentDialogNode] || {};
    if (node.battleOnNext === 'whiteRobe') { startWhiteRobeStoryBattle(); return; }
    if (node.battleOnNext === 'xieXiaoju') { startXieXiaojuBattle(false); return; }
    if (node.battleOnNext === 'daoMiaomiao') { startWestAlleyStoryBattle('daoMiaomiao'); return; }
    const nextClick = typeof node.nextOnClick === 'function' ? node.nextOnClick() : node.nextOnClick;
    if (nextClick) { showDialogNode(nextClick); return; }
    if (typeof node.onEnd === 'function') node.onEnd();
    showDialogNode('end');
  }
});

const npcTiezhuEl = $('npcZhaoTiezhu');
if (npcTiezhuEl) npcTiezhuEl.addEventListener('click', () => showDialogNode('npcTiezhu'));
const npcShipEl = $('npcZhaoShip');
if (npcShipEl) npcShipEl.addEventListener('click', () => showDialogNode('npcShip'));
const npcDaifuEl = $('npcZhaoDaifu');
if (npcDaifuEl) npcDaifuEl.addEventListener('click', () => showDialogNode('npcDaifu'));

/* 李乾元：已解锁后驻留书院（离开赵家村前常驻，领悟玄览通微后提供招式讲解） */
function updateLiQianyuanNpc() {
  const el = $('npcLiQianyuan');
  if (!el) return;
  const visible = !storyFlags.leftVillage && (!!storyFlags.liQianyuanUnlocked || !!storyFlags.xuanlanLearned || !!storyFlags.departUnlocked);
  el.style.display = visible ? '' : 'none';
}
const npcLiQianyuanEl = $('npcLiQianyuan');
if (npcLiQianyuanEl) {
  npcLiQianyuanEl.addEventListener('click', () => {
    if (storyFlags.leftVillage) return;
    if (storyFlags.xuanlanLearned || storyFlags.departUnlocked) {
      showDialogNode('npcLiQianyuan');
      return;
    }
    if (!storyFlags.liQianyuanUnlocked) return;
    if (storyFlags.liQianyuanTalked && storyFlags.liQianyuanDefeated) {
      showDialogNode('lqAfterWin');
      return;
    }
    showDialogNode(storyFlags.liQianyuanTalked ? 'npcLiQianyuan' : 'lqStart');
  });
}
updateLiQianyuanNpc();

function applyFarewellEffect(kind) {
  if (kind === 'tiezhu' && !storyFlags.farewellTiezhu) {
    storyFlags.farewellTiezhu = true;
    player.root = (Number(player.root) || 0) + 2;
    player.bonusHpRegen = (Number(player.bonusHpRegen) || 0) + 10;
    addIntel('向赵铁柱道别，获赠温养气血的玉佩（根骨 +2，气血恢复 +10）。', 'good');
    updateAttrUI();
    saveGame();
    return;
  }
  if (kind === 'ship' && !storyFlags.farewellShip) {
    storyFlags.farewellShip = true;
    player.neiLi = (Number(player.neiLi) || 0) + 30;
    addIntel('向赵十二道别，获赠蛇胆酒（内力 +30）。', 'good');
    updateAttrUI();
    updateNeiLiDisplays();
    saveGame();
    return;
  }
  if (kind === 'daifu' && !storyFlags.farewellDaifu) {
    storyFlags.farewellDaifu = true;
    player.luck = (Number(player.luck) || 0) + 1;
    player.medicine = (Number(player.medicine) || 0) + 20;
    if (!hasJinzhenTechnique()) {
      storyFlags.farewellDaifuJinzhen = true;
      learnJinzhenTechnique();
      addIntel('向赵大夫道别，聆听最后一次教诲（定力 +1，医术 +20，学会金针渡穴）。', 'good');
    } else {
      storyFlags.farewellDaifuJinzhen = false;
      addIntel('向赵大夫道别，聆听最后一次教诲（定力 +1，医术 +20）。', 'good');
    }
    updateAttrUI();
    saveGame();
    return;
  }
  if (kind === 'liQianyuan' && !storyFlags.farewellLiQianyuan) {
    storyFlags.farewellLiQianyuan = true;
    player.comp = (Number(player.comp) || 0) + 3;
    player.luck = (Number(player.luck) || 0) + 1;
    addIntel('向李乾元道别，获益良多（悟性 +3，定力 +1）。', 'good');
    updateAttrUI();
    saveGame();
    return;
  }
  if (kind === 'shutong' && !storyFlags.farewellShutong) {
    storyFlags.farewellShutong = true;
    addItem('wuxueXinde', 1);
    renderBag();
    addIntel('向书童“道别”，得到了一本【武学心得】。', 'good');
    saveGame();
    return;
  }
  if (kind === 'shutongExtort' && !storyFlags.farewellShutongExtort) {
    storyFlags.farewellShutongExtort = true;
    addItem('wuxueXinde', 1);
    renderBag();
    addIntel('再次向书童勒索，又得到了一本【武学心得】。', 'good');
    saveGame();
  }
}

function openDepartModal() {
  if (!storyFlags.departUnlocked || storyFlags.leftVillage) return;
  const modal = $('departModal');
  if (modal) modal.classList.add('show');
}

function closeDepartModal() {
  const modal = $('departModal');
  if (modal) modal.classList.remove('show');
}

function confirmDepart() {
  closeDepartModal();
  if (!storyFlags.departUnlocked || storyFlags.leftVillage) return;
  storyFlags.leftVillage = true;
  if (typeof cancelFishing === 'function') cancelFishing();
  if (typeof cookingState !== 'undefined' && cookingState && cookingState.running) {
    cookingState.running = false;
    cookingState.selected = {};
    cookingState.pending = [];
    const ov = $('cookingOverlay');
    if (ov) ov.classList.remove('show');
  }
  if (player.trainingActivity && player.trainingActivity !== 'internal') {
    stopTraining();
  }
  updateMapView();
  updateDepartBtn();
  updateArriveBtn();
  updatePeiWenxiuHomeNpc();
  updateLiQianyuanNpc();
  updateTrainingUI();
  saveGame();
  addIntel('你与夏扑萤、裴文秀乘上马车，离开赵家村前往京城。', 'good');
  showToast('已启程离开赵家村，前往京城');
}

function openArriveModal() {
  if (!storyFlags.leftVillage || storyFlags.arrivedCapital) return;
  const modal = $('arriveModal');
  if (modal) modal.classList.add('show');
}

function closeArriveModal() {
  const modal = $('arriveModal');
  if (modal) modal.classList.remove('show');
}

function confirmArrive() {
  closeArriveModal();
  if (!storyFlags.leftVillage || storyFlags.arrivedCapital) return;
  storyFlags.arrivedCapital = true;
  storyFlags.fishingUnlocked = true;
  storyFlags.cookingUnlocked = true;
  ensureFishingTechnique();
  ensurePaodingTechnique();
  if (typeof cancelFishing === 'function') cancelFishing();
  if (typeof cookingState !== 'undefined' && cookingState && cookingState.running) {
    cookingState.running = false;
    cookingState.selected = {};
    cookingState.pending = [];
    const ov = $('cookingOverlay');
    if (ov) ov.classList.remove('show');
  }
  if (player.trainingActivity && !['capitalInternal', 'stoneLock', 'waterPlum', 'sparPractice'].includes(player.trainingActivity)) {
    stopTraining();
  }
  updateMapView();
  updateArriveBtn();
  updateFishingBtn();
  updateCapitalNpcs();
  updateTrainingUI();
  renderTechniques();
  saveGame();
  addIntel('马车驶入朱雀长街，你们终于抵达京城，暂居于裴文秀寻得的一处清净小宅。', 'good');
  showToast('已抵达京城');
}

const npcPeiWenxiuHomeEl = $('npcPeiWenxiuHome');
if (npcPeiWenxiuHomeEl) {
  npcPeiWenxiuHomeEl.addEventListener('click', () => {
    if (!storyFlags.peiStoryDone || storyFlags.peiPostTalkDone || storyFlags.leftVillage) return;
    showDialogNode('peiPostStart');
  });
}

const npcPeiWenxiuCapitalEl = $('npcPeiWenxiuCapital');
if (npcPeiWenxiuCapitalEl) {
  npcPeiWenxiuCapitalEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital) return;
    if (!storyFlags.capitalPeiTalkDone) {
      showDialogNode('capitalPeiTalk');
      return;
    }
    if (storyFlags.tianjieStumbleDone && storyFlags.tianjieFengnianlouDone && !storyFlags.capitalPeiReturnDone) {
      showDialogNode('capitalPeiReturn');
      return;
    }
    if (storyFlags.xieXiaojuDone && !storyFlags.capitalPeiXieTalkDone) {
      showDialogNode('capitalPeiXieTalk');
    }
  });
}

const npcXieXiaojuEl = $('npcXieXiaoju');
if (npcXieXiaojuEl) {
  npcXieXiaojuEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.tianjieStumbleDone ||
        !storyFlags.tianjieFengnianlouDone || !storyFlags.capitalPeiReturnDone ||
        storyFlags.xieXiaojuDone) return;
    showDialogNode('xieXiaojuIntro');
  });
}

const npcTianjieStumbleEl = $('npcTianjieStumble');
if (npcTianjieStumbleEl) {
  npcTianjieStumbleEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone || storyFlags.tianjieStumbleDone) return;
    showDialogNode('tianjieStumble');
  });
}

const npcTianjieFengnianlouEl = $('npcTianjieFengnianlou');
if (npcTianjieFengnianlouEl) {
  npcTianjieFengnianlouEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone || storyFlags.tianjieFengnianlouDone) return;
    showDialogNode('tianjieFengnianlou');
  });
}

const npcTianjieXieXiaojuEl = $('npcTianjieXieXiaoju');
if (npcTianjieXieXiaojuEl) {
  npcTianjieXieXiaojuEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone || !storyFlags.capitalPeiXieTalkDone) return;
    showDialogNode('tianjieXieXiaojuMenu');
  });
}

/* ================= 京城贫民区 · 安民堂义诊（皇甫青樾） ================= */
const ANMINTANG_HELP_CD_MS = 20 * 60 * 1000;
const ANMINTANG_PATIENTS = [
  {
    patient: '城南脚夫',
    symptom: '一位挑夫扶着腰一瘸一拐地挪进院来，愁眉苦脸道：“大夫，小人前几日冒雨替粮行扛米，回来后这两条腿便酸沉得像灌了铅，一到阴雨天膝盖更是冷痛难忍，热敷着才稍稍舒坦些……”',
    options: [
      { label: '煎服温经散寒、祛湿通络的汤药，并配合艾灸热敷患处', correct: true },
      { label: '敷贴大寒清热的冰片膏药，再喝两碗绿豆凉茶', correct: false },
      { label: '立刻施以猛烈放血之法，泄去下肢实火', correct: false }
    ],
    correctFeedback: '“寒湿痹痛当以温通散邪为先，少侠切中要害，这法子再稳妥不过了！”',
    correction: '“先别急，这位大哥是冒雨涉湿落下的寒湿痹症，畏冷喜温，若是用大寒之物反而闭阻经络。应当【煎服温经散寒、祛湿通络的汤药，并配合艾灸热敷患处】才对，你再试试吧。”'
  },
  {
    patient: '老炭翁',
    symptom: '一名须发皆白的老翁咳得满面通红，喘匀了气才沙哑道：“老汉在窑口烧了半辈子炭，入秋以来嗓子干痒得像塞了团干草，整宿整宿地干咳无痰，夜里还总觉得手心发烫、口干舌燥……”',
    options: [
      { label: '开润肺滋阴、生津止咳之方，嘱其暂避烟尘、多饮梨汁', correct: true },
      { label: '灌服大剂量发汗解表的辛辣姜汤，逼出风寒', correct: false },
      { label: '每日吞服温补燥热的附子肉桂丸，以固肾阳', correct: false }
    ],
    correctFeedback: '“肺燥阴虚最忌辛温燥烈，润肺生津正是对症之举，少侠好眼力！”',
    correction: '“老伯长年受炭火烟尘熏灼，又值秋燥，脉细而数，正是肺阴亏虚之象，切忌辛辣温燥。应当【开润肺滋阴、生津止咳之方，嘱其暂避烟尘、多饮梨汁】，重新选一次吧。”'
  },
  {
    patient: '绣坊寡妇',
    symptom: '一位眼圈乌青的妇人轻声叹息：“民妇为了供儿子读书，日夜在灯下赶绣活。近月来一合眼便心悸多梦，稍有动静就惊醒，白日里头晕乏力、茶饭不思，照镜子见嘴唇都白得没了血色……”',
    options: [
      { label: '以补益心脾、养血安神之药调理，嘱其暂歇夜工、早卧养神', correct: true },
      { label: '施重剂通便泻下之药，荡涤胸中积热', correct: false },
      { label: '令其日夜饮浓茶提神，以防白日昏沉', correct: false }
    ],
    correctFeedback: '“思虑劳神暗耗心血，补益心脾再配以静养，正是治本之策。”',
    correction: '“大嫂劳思过度、暗耗心血，已成心脾两虚之证，哪经得起攻伐泻下或浓茶耗神？应当【以补益心脾、养血安神之药调理，嘱其暂歇夜工、早卧养神】，你再来一次。”'
  },
  {
    patient: '挑水少年',
    symptom: '一名满头大汗的瘦弱少年摇摇晃晃地扶住门框：“大夫……我顶着烈日挑了半天水，方才忽然天旋地转、恶心想吐，浑身滚烫得厉害，口渴得紧却连咽口唾沫都没力气……”',
    options: [
      { label: '先扶至阴凉处解衣散热，喂服清暑益气汤并少量多次饮淡盐水', correct: true },
      { label: '盖上厚棉被闷出大汗，以求汗透邪解', correct: false },
      { label: '趁热灌下一大碗滚烫的羊肉胡椒汤补气', correct: false }
    ],
    correctFeedback: '“处置得既快又稳，清暑生津兼补盐水，他很快就能缓过劲来！”',
    correction: '“哎呀，这小兄弟分明是烈日劳作所致的暑热伤津，若再闷汗温补怕是要昏厥过去！应当【先扶至阴凉处解衣散热，喂服清暑益气汤并少量多次饮淡盐水】，换这个吧。”'
  },
  {
    patient: '码头苦力',
    symptom: '一名精壮汉子捂着青紫高肿的右肩咧嘴吸气：“昨儿在河运码头卸货，一箱青砖没稳住砸在了肩头。摸着骨头倒没断，只是肿得老高、一碰就钻心地疼，整条胳膊都抬不起来……”',
    options: [
      { label: '先冷敷镇痛止肿，再外敷活血化瘀膏并配服行气散瘀药', correct: true },
      { label: '用力反复揉按肿块，硬生生把淤青揉散', correct: false },
      { label: '用滚烫的热水直接冲淋患处，越烫越见效', correct: false }
    ],
    correctFeedback: '“新伤切忌蛮揉热烫，先冷敷止渗再行气化瘀，少侠果然懂行！”',
    correction: '“刚砸伤不久，脉络尚在渗血肿胀，胡乱重揉或热水烫洗只会加重内出血。应当【先冷敷镇痛止肿，再外敷活血化瘀膏并配服行气散瘀药】，你再选一次。”'
  },
  {
    patient: '落魄书生',
    symptom: '一位穿着洗得发白青衫的书生紧锁眉头，按着肋下低声道：“在下今春落第，心中郁结难平。近来每逢烦闷便觉两肋胀痛、胃脘堵闷，时常长吁短叹，饭吃不下两口就泛酸嗳气……”',
    options: [
      { label: '开疏肝理气、和胃降逆之方，并宽慰开导令其舒展心怀', correct: true },
      { label: '投以大补气血的参茸峻剂，强行补足元气', correct: false },
      { label: '令其禁食三日，只饮凉井水以压胃火', correct: false }
    ],
    correctFeedback: '“心病还须心药医，疏肝和胃兼以开导，这位兄台听完眉宇都舒展了不少呢。”',
    correction: '“这位公子是情志不遂、肝气犯胃，气机郁滞不通，峻补则愈滞、饮凉则愈凝。应当【开疏肝理气、和胃降逆之方，并宽慰开导令其舒展心怀】，选这个吧。”'
  },
  {
    patient: '染坊妇人',
    symptom: '一位双袖挽起的中年妇人露出遍布红疹水疱的小臂，焦急道：“我在染坊浸了十来年靛青，这阵子两条手臂起了大片红疹，破皮渗着黄水，痒得钻心挠肺，夜里常不知不觉抓得血肉模糊……”',
    options: [
      { label: '以清热利湿、解毒止痒药汁外洗，配服除湿汤并嘱其暂避染液', correct: true },
      { label: '涂抹烈酒与辣椒末刺激创面，以毒攻毒', correct: false },
      { label: '用油脂厚厚的猪油糊死患处，隔绝空气', correct: false }
    ],
    correctFeedback: '“外洗清湿毒，内服除湿热，再断其病源，这方子开得滴水不漏。”',
    correction: '“浸染湿毒外发肌肤，最怕辛辣刺激或油腻闷盖，否则溃烂更甚。应当【以清热利湿、解毒止痒药汁外洗，配服除湿汤并嘱其暂避染液】，再试一次吧。”'
  },
  {
    patient: '茶摊老妪',
    symptom: '一位瘦小的老太太捂着小腹，声音发虚：“老身昨晚舍不得扔剩凉粥，就着几口腌菜吃了，结果半夜起肚子绞痛得厉害，跑了七八趟茅房，如今手脚冰凉、一点力气也提不起来……”',
    options: [
      { label: '温中散寒、健脾止泻，予暖腹姜枣米汤并嘱其忌食生冷', correct: true },
      { label: '服下苦寒攻下的黄连大黄丸，强行清肠', correct: false },
      { label: '多吃些生梨与冷瓜，以补回流失的水分', correct: false }
    ],
    correctFeedback: '“寒邪直中脾胃，温中止泻再以姜枣米汤护胃气，老人家喝完定能安稳许多。”',
    correction: '“老人家本就脾胃偏弱，贪食冷粥伤了中阳，再用苦寒生冷只会雪上加霜。应当【温中散寒、健脾止泻，予暖腹姜枣米汤并嘱其忌食生冷】，选这个才对。”'
  },
  {
    patient: '铁铺学徒',
    symptom: '一名脸蛋黑乎乎的小学徒举着通红起泡的手背直抽气：“师傅打铁时火星溅到炭盆边，我一时没留神手背挨了滚烫的铁钳，皮没破但起了好几个水泡，火辣辣地疼得受不了！”',
    options: [
      { label: '先用洁净凉水持续冲淋降温，再轻涂清凉生肌烫伤膏并保护水泡', correct: true },
      { label: '立刻用针把所有水泡刺破撕皮，再撒上一把草木灰', correct: false },
      { label: '抹上厚厚一层酱油和面粉，把热气封在里头', correct: false }
    ],
    correctFeedback: '“没错！先降温泄热、护住创面不染浊物，才不会留下恶疤。”',
    correction: '“可千万别乱撒草木灰或抹酱油，极易染毒化脓！水泡完好时也不必急着撕皮。应当【先用洁净凉水持续冲淋降温，再轻涂清凉生肌烫伤膏并保护水泡】，你再选一次。”'
  },
  {
    patient: '街角补鞋匠',
    symptom: '一位常年低头补鞋的老师傅歪着脖子走进来，苦笑道：“小老儿整日佝着背纳鞋底，昨夜贪凉没关窗，今早醒来这脖子便僵得转不动分毫，稍一偏头就牵得肩背一阵剧痛……”',
    options: [
      { label: '热敷颈肩松解筋脉，辅以轻柔推拿舒筋活络并嘱其避风保暖', correct: true },
      { label: '双手扳住头颅猛力左右一拧，强行把筋掰正', correct: false },
      { label: '用寒冰块紧贴脖颈，冻麻痛处便好', correct: false }
    ],
    correctFeedback: '“温敷松筋再循经轻揉，既安全又见效，老师傅这下松快多啦！”',
    correction: '“受风落枕筋脉拘急，哪能胡乱猛拧或再敷寒冰？当心伤着颈椎！应当【热敷颈肩松解筋脉，辅以轻柔推拿舒筋活络并嘱其避风保暖】，换这个吧。”'
  },
  {
    patient: '采药童子',
    symptom: '一个背着竹篓的半大小子捂着喉咙直摆手，含糊着哭腔道：“大夫救命……俺在城外荒坡认错了草药，啃了一小口带泥的生块茎，嘴里立时又麻又辣，喉咙发紧咽不下口水，差点喘不上气来……”',
    options: [
      { label: '即刻以鲜生姜汁频频含漱并煎服生姜甘草汤解毒，观察呼吸', correct: true },
      { label: '让其喝下两碗浓醋，指望酸味压住麻感', correct: false },
      { label: '再嚼几片生南星以同类药性中和毒性', correct: false }
    ],
    correctFeedback: '“生姜正克生半夏之毒！少侠连药性相畏都了然于胸，真叫青樾佩服！”',
    correction: '“这孩子怕是误尝了生半夏，生南星毒性更烈万万不可！生姜素为半夏之克星，应当【即刻以鲜生姜汁频频含漱并煎服生姜甘草汤解毒，观察呼吸】，快选这个吧。”'
  },
  {
    patient: '流浪杂耍汉',
    symptom: '一名衣衫褴褛的汉子咬着牙，指着小腿上一道生锈铁钉划出的发黑伤口道：“前日在破庙练把式，不小心被锈铁钉扎了脚脖子。没当回事，谁料今儿伤口又红又肿，人一阵阵发冷打颤，连牙关都有些发紧……”',
    options: [
      { label: '彻底清创排脓消毒，内服解毒祛风镇痉汤药并严密留观', correct: true },
      { label: '只用脏布紧紧勒住伤口，叫他回家蒙头大睡一觉', correct: false },
      { label: '敷些泥巴止血，再饮半斤烈酒发散寒气', correct: false }
    ],
    correctFeedback: '“亏得少侠识得金疮破风之险，清创祛风刻不容缓，险些酿成大祸！”',
    correction: '“锈铁入肉又见恶寒牙关发紧，这是极为凶险的破伤风之兆，绝不可敷泥草草了事！应当【彻底清创排脓消毒，内服解毒祛风镇痉汤药并严密留观】，快重新选吧。”'
  }
];

let anmintangHelpState = null;

function getAnmintangHelpCdLeft() {
  return typeof getTeachCdLeft === 'function' ? getTeachCdLeft('anmintangHelp') : 0;
}

function fmtAnmintangCd(ms) {
  const sec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}分${String(s).padStart(2, '0')}秒` : `${s}秒`;
}

function getAnmintangCurrentPatient() {
  if (!anmintangHelpState || !Array.isArray(anmintangHelpState.queue)) return null;
  return anmintangHelpState.queue[anmintangHelpState.index] || null;
}

function startAnmintangHelp() {
  const cdLeft = getAnmintangHelpCdLeft();
  if (cdLeft > 0) {
    showToast(`刚帮过忙呢，过${fmtAnmintangCd(cdLeft)}再来吧`, 1500);
    showDialogNode('anmintangMenu');
    return;
  }
  if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
  player.teachCd.anmintangHelp = Date.now() + ANMINTANG_HELP_CD_MS;

  const pool = ANMINTANG_PATIENTS.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, 5).map(p => {
    const opts = p.options.slice();
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return {
      patient: p.patient,
      symptom: p.symptom,
      correctFeedback: p.correctFeedback,
      correction: p.correction,
      shuffledOptions: opts,
      hadWrong: false
    };
  });

  anmintangHelpState = {
    queue: picked,
    index: 0,
    firstTryCorrect: 0,
    finalized: false
  };
  saveGame();
  showDialogNode('anmintangPatient');
}

function handleAnmintangAnswer(choiceIndex) {
  const cur = getAnmintangCurrentPatient();
  if (!cur || !Array.isArray(cur.shuffledOptions)) {
    showDialogNode('anmintangHelpDone');
    return;
  }
  const opt = cur.shuffledOptions[Number(choiceIndex)];
  if (!opt) return;
  if (opt.correct) {
    if (!cur.hadWrong) {
      anmintangHelpState.firstTryCorrect = (Number(anmintangHelpState.firstTryCorrect) || 0) + 1;
      player.bondHuangfuQingyue = (Number(player.bondHuangfuQingyue) || 0) + 5;
      player.medicine = (Number(player.medicine) || 0) + 5;
      addIntel(`在安民堂替${cur.patient}一次诊治成功（皇甫青樾羁绊 +5，医术 +5）。`, 'good');
      updateAttrUI();
      saveGame();
      showDialogNode('anmintangPatientCorrect');
    } else {
      showDialogNode('anmintangPatientAssisted');
    }
  } else {
    cur.hadWrong = true;
    showDialogNode('anmintangPatientWrong');
  }
}

function advanceAnmintangPatient() {
  if (!anmintangHelpState || !Array.isArray(anmintangHelpState.queue)) return 'anmintangHelpDone';
  anmintangHelpState.index += 1;
  if (anmintangHelpState.index < anmintangHelpState.queue.length) {
    return 'anmintangPatient';
  }
  return 'anmintangHelpDone';
}

function finalizeAnmintangHelp() {
  if (!anmintangHelpState || anmintangHelpState.finalized) return;
  anmintangHelpState.finalized = true;
  const total = Array.isArray(anmintangHelpState.queue) ? anmintangHelpState.queue.length : 5;
  const correct = Number(anmintangHelpState.firstTryCorrect) || 0;
  if (correct >= total) {
    player.bondHuangfuQingyue = (Number(player.bondHuangfuQingyue) || 0) + 10;
    addIntel(`在安民堂连诊五位病患皆一次诊妥，皇甫青樾格外感激（皇甫青樾羁绊额外 +10，当前 ${Math.round(player.bondHuangfuQingyue)}）。`, 'good');
  } else {
    addIntel(`在安民堂协助皇甫青樾诊治了五位病患（皇甫青樾羁绊当前 ${Math.round(Number(player.bondHuangfuQingyue) || 0)}）。`, '');
  }
  updateAttrUI();
  saveGame();
}

function getAnmintangFinishNext() {
  const bond = Number(player.bondHuangfuQingyue) || 0;
  const hasQingnang = typeof getQingnangSkill === 'function' && !!getQingnangSkill();
  if (bond >= 100 && !storyFlags.qingnangObtained && !hasQingnang) {
    return 'anmintangGiftQingnang';
  }
  return 'end';
}

function grantQingnangSkill() {
  storyFlags.qingnangObtained = true;
  if (!Array.isArray(player.skills)) player.skills = [];
  const existed = player.skills.some(s => s && s.id === 'qingnang');
  if (!existed) {
    player.skills.push({ id: 'qingnang', name: '青囊药经', type: '内功', level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 });
    if (player.trainingSelections && typeof player.trainingSelections === 'object' && !player.trainingSelections['内功']) {
      player.trainingSelections['内功'] = 'qingnang';
    }
    addIntel('皇甫青樾赠予你神农谷秘典，你学会了内功【青囊药经】。', 'good');
  }
  updateAttrUI();
  updateNeiLiDisplays();
  renderSkills();
  updateTrainingUI();
  saveGame();
  return !existed;
}

const npcAnmintangEl = $('npcAnmintang');
if (npcAnmintangEl) {
  npcAnmintangEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone) return;
    if (!storyFlags.anmintangIntroDone) {
      showDialogNode('anmintangIntro');
    } else {
      showDialogNode('anmintangMenu');
    }
  });
}

const capitalPaintBtnEl = $('capitalPaintBtn');
if (capitalPaintBtnEl) {
  capitalPaintBtnEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.danshengUnlocked) return;
    if (isPaintingActive()) stopPainting();
    else startPainting();
  });
}

const npcQingchengDiziEl = $('npcQingchengDizi');
if (npcQingchengDiziEl) {
  npcQingchengDiziEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone || storyFlags.qingchengDiziDefeated) return;
    showDialogNode('qingchengDiziIntro');
  });
}

const npcShishuEl = $('npcShishu');
if (npcShishuEl) {
  npcShishuEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.qingchengDiziDefeated || storyFlags.qingchengShishuDefeated) return;
    showDialogNode(storyFlags.qingchengShishuRan ? 'shishuRetry' : 'shishuIntro');
  });
}

const npcLaoShishuEl = $('npcLaoShishu');
if (npcLaoShishuEl) {
  npcLaoShishuEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.qingchengShishuDefeated) return;
    showDialogNode((storyFlags.daoMiaomiaoFought || storyFlags.yuxuObtained) ? 'laoShishuRematch' : 'laoShishuIntro');
  });
}

const npcWuguanEl = $('npcWuguan');
if (npcWuguanEl) {
  npcWuguanEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone) return;
    if (typeof openWuguanModal === 'function') openWuguanModal();
  });
}
const wuguanCloseBtnEl = $('wuguanCloseBtn');
if (wuguanCloseBtnEl) {
  wuguanCloseBtnEl.addEventListener('click', () => {
    if (typeof closeWuguanModal === 'function') closeWuguanModal();
  });
}
const wuguanModalEl = $('wuguanModal');
if (wuguanModalEl) {
  wuguanModalEl.addEventListener('click', e => {
    if (e.target === wuguanModalEl && typeof closeWuguanModal === 'function') closeWuguanModal();
  });
}
const wuguanDiscipleBtnEl = $('wuguanDiscipleBtn');
if (wuguanDiscipleBtnEl) {
  wuguanDiscipleBtnEl.addEventListener('click', () => {
    if (typeof startWuguanBattle === 'function') startWuguanBattle('disciple');
  });
}
const wuguanStudyBtnEl = $('wuguanStudyBtn');
if (wuguanStudyBtnEl) {
  wuguanStudyBtnEl.addEventListener('click', () => {
    if (typeof toggleWuguanWeaponPicker === 'function') toggleWuguanWeaponPicker();
  });
}
const wuguanMasterBtnEl = $('wuguanMasterBtn');
if (wuguanMasterBtnEl) {
  wuguanMasterBtnEl.addEventListener('click', () => {
    if (typeof handleWuguanMasterClick === 'function') handleWuguanMasterClick();
  });
}
const wuguanStudyCancelBtnEl = $('wuguanStudyCancelBtn');
if (wuguanStudyCancelBtnEl) {
  wuguanStudyCancelBtnEl.addEventListener('click', () => {
    if (typeof cancelWuguanStudy === 'function') cancelWuguanStudy(true, false);
  });
}

const departBtnEl = $('departBtn');
if (departBtnEl) {
  departBtnEl.addEventListener('click', openDepartModal);
}
const departConfirmBtnEl = $('departConfirmBtn');
if (departConfirmBtnEl) {
  departConfirmBtnEl.addEventListener('click', confirmDepart);
}
const departCancelBtnEl = $('departCancelBtn');
if (departCancelBtnEl) {
  departCancelBtnEl.addEventListener('click', closeDepartModal);
}
const departModalEl = $('departModal');
if (departModalEl) {
  departModalEl.addEventListener('click', (e) => {
    if (e.target === departModalEl) closeDepartModal();
  });
}

const arriveBtnEl = $('arriveBtn');
if (arriveBtnEl) {
  arriveBtnEl.addEventListener('click', openArriveModal);
}
const arriveConfirmBtnEl = $('arriveConfirmBtn');
if (arriveConfirmBtnEl) {
  arriveConfirmBtnEl.addEventListener('click', confirmArrive);
}
const arriveCancelBtnEl = $('arriveCancelBtn');
if (arriveCancelBtnEl) {
  arriveCancelBtnEl.addEventListener('click', closeArriveModal);
}
const arriveModalEl = $('arriveModal');
if (arriveModalEl) {
  arriveModalEl.addEventListener('click', (e) => {
    if (e.target === arriveModalEl) closeArriveModal();
  });
}

const npcXiaPuyingCarriageEl = $('npcXiaPuyingCarriage');
if (npcXiaPuyingCarriageEl) {
  npcXiaPuyingCarriageEl.addEventListener('click', () => {
    if (!storyFlags.leftVillage || storyFlags.arrivedCapital) return;
    showDialogNode('carriageXia');
  });
}
const npcPeiWenxiuCarriageEl = $('npcPeiWenxiuCarriage');
if (npcPeiWenxiuCarriageEl) {
  npcPeiWenxiuCarriageEl.addEventListener('click', () => {
    if (!storyFlags.leftVillage || storyFlags.arrivedCapital) return;
    showDialogNode('carriagePei');
  });
}

const npcXiaPuyingHomeEl = $('npcXiaPuyingHome');
if (npcXiaPuyingHomeEl) {
  npcXiaPuyingHomeEl.addEventListener('click', () => {
    if (!storyFlags.xuanlanLearned || storyFlags.homeTalkDone) return;
    showDialogNode('homeXuanlanIntro');
  });
}

/* 玄览通微：只作为剧情领悟标记，不占武功栏；领悟后李乾元保留在书院提供招式讲解 */
function learnXuanlan() {
  if (storyFlags.xuanlanLearned) return;
  storyFlags.xuanlanLearned = true;
  lastStudyTickAt = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  updateLiQianyuanNpc();
  updateXiaPuyingHomeNpc();
  saveGame();
  renderSkills();
  updateSkillStudyBtn();
  showToastSequence(['你领悟了《玄览通微》', '你可以钻研一门武功，以此来提升它的修炼速度，增加修炼收益']);
}

function updateShutongNpc() {
  const el = $('npcShutong');
  if (!el) return;
  el.style.display = storyFlags.liQianyuanUnlocked ? '' : 'none';
}
const npcShutongEl = $('npcShutong');
if (npcShutongEl) {
  npcShutongEl.addEventListener('click', () => {
    if (!storyFlags.liQianyuanUnlocked) return;
    showDialogNode('npcShutong');
  });
}
updateShutongNpc();

const fishingBtnEl = $('fishingBtn');
if (fishingBtnEl) {
  fishingBtnEl.addEventListener('click', () => {
    if (!storyFlags.fishingUnlocked) return;
    startFishing();
  });
}
const capitalFishingBtnEl = $('capitalFishingBtn');
if (capitalFishingBtnEl) {
  capitalFishingBtnEl.addEventListener('click', () => {
    if (!storyFlags.arrivedCapital) return;
    startFishing();
  });
}

let lastMedicineLessonExp = 0;

function getMedicineLessonCount() {
  const n = Number(player.medicineLessonCount);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function getJinzhenTechnique() {
  return (player.techniques || []).find(t => t && t.id === 'jinzhen') || null;
}

function hasJinzhenTechnique() {
  return !!getJinzhenTechnique();
}

function learnJinzhenTechnique() {
  if (!Array.isArray(player.techniques)) player.techniques = [];
  if (hasJinzhenTechnique()) return getJinzhenTechnique();
  const tech = { id: 'jinzhen', name: '金针渡穴', type: '特技' };
  player.techniques.push(tech);
  addIntel('你学会了特技【金针渡穴】。', 'good');
  renderCombatTechniques();
  saveGame();
  return tech;
}

function startMedicineLesson() {
  const npcId = 'zhaoDaifu';
  const cdLeft = getTeachCdLeft(npcId);
  if (cdLeft > 0) {
    showToast(`刚请教过医术呢，过${Math.ceil(cdLeft / 1000)}s再来吧`, 1000);
    return;
  }
  if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
  player.teachCd[npcId] = Date.now() + TEACH_CD_MS;

  player.medicineLessonCount = getMedicineLessonCount() + 1;
  const isTenthLesson = player.medicineLessonCount >= 10;
  if (isTenthLesson) learnJinzhenTechnique();

  player.medicine = (Number(player.medicine) || 0) + 5;
  if (!Array.isArray(player.skills)) player.skills = [];
  const firstLesson = !getHuomaiSkill();
  if (firstLesson) {
    player.skills.push({ id: 'huomai', name: '活脉养络法', type: '内功', level: 1, exp: 0 });
    if (!player.trainingSelections || typeof player.trainingSelections !== 'object') player.trainingSelections = {};
    if (!player.trainingSelections['内功']) player.trainingSelections['内功'] = 'huomai';
    addIntel('你向赵大夫请教医术，学会了内功【活脉养络法】。', 'good');
    renderSkills();
  }
  storyFlags.huomaiLearned = true;

  /* 请教医术额外获得医术×10 的活脉养络法经验 */
  const huomaiSkill = getHuomaiSkill();
  lastMedicineLessonExp = huomaiSkill ? Math.max(0, Math.round(getTotalMedicine() * 10)) : 0;
  if (huomaiSkill && lastMedicineLessonExp > 0) {
    addSkillExp(huomaiSkill, lastMedicineLessonExp);
    addIntel(`你向赵大夫请教医术，【活脉养络法】获得 ${lastMedicineLessonExp} 点经验。`, 'good');
  }

  updateAttrUI();
  saveGame();
  showDialogNode(firstLesson ? 'npcDaifuTeachFirst' : (isTenthLesson ? 'npcDaifuTeachTenth' : 'npcDaifuTeachRepeat'));
}

function startLiQianyuanLesson() {
  const npcId = 'liQianyuan';
  const cdLeft = getTeachCdLeft(npcId);
  if (cdLeft > 0) {
    showToast(`刚请教过招式呢，过${Math.ceil(cdLeft / 1000)}s再来吧`, 1000);
    return;
  }
  if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
  player.teachCd[npcId] = Date.now() + TEACH_CD_MS;

  player.fist = (Number(player.fist) || 0) + 2;
  player.blade = (Number(player.blade) || 0) + 2;
  player.sword = (Number(player.sword) || 0) + 2;
  player.changbing = (Number(player.changbing) || 0) + 2;
  player.qimen = (Number(player.qimen) || 0) + 2;
  player.hidden = (Number(player.hidden) || 0) + 2;

  addIntel('李乾元为你讲解了各派武功，你的全部武学属性提升了 2 点。', 'good');
  updateAttrUI();
  saveGame();
  showDialogNode('end');
  showToast('李乾元为你讲解了各派武功，你的全部武学属性提升了2点。');
}

/* makeSparEnemy / getActiveTrainingSkills 见 battle.js */
/* ================= 羁绊系统 ================= */

const BOND_CHARS = {
  xiaPuying: {
    id: 'xiaPuying',
    name: '夏扑萤',
    displayName: '夏 扑 萤',
    bondKey: 'bondXiaPuying',
    defaultBond: 50,
    defaultAttackSkillId: 'feishipo',
    defaultSkills: { qingyuan: 12, feishipo: 10, tanafa: 10 },
    skillOrder: ['qingyuan', 'feishipo', 'tanafa'],
    skillStars: { qingyuan: 2, feishipo: 1, tanafa: 0 },
    root: 12,
    comp: 20,
    luck: 16,
    con: 25,
    neiLiBase: 35,
    speed: 0.2,
    fist: 20,
    blade: 20,
    sword: 20,
    changbing: 20,
    qimen: 20,
    hiddenBase: 45,
    medicine: 0,
    poison: 0
  },
  xieXiaoju: {
    id: 'xieXiaoju',
    name: '谢小菊',
    displayName: '谢 小 菊',
    bondKey: 'bondXieXiaoju',
    defaultBond: 0,
    defaultAttackSkillId: 'shanjun',
    defaultSkills: { shanjun: 20, xiaozui: 20, yinjian: 20 },
    skillOrder: ['shanjun', 'xiaozui', 'yinjian'],
    skillStars: { shanjun: 2, xiaozui: 1, yinjian: 1 },
    root: 135,
    comp: 150,
    luck: 100,
    con: 900,
    neiLiBase: 3200,
    speed: 0.35,
    fist: 50,
    blade: 350,
    sword: 50,
    changbing: 50,
    qimen: 50,
    hiddenBase: 50,
    medicine: 200,
    poison: 0
  }
};
const BOND_CHAR_ORDER = ['xiaPuying', 'xieXiaoju'];
const BOND_CHAR = BOND_CHARS.xiaPuying;
const BOND_SKILL_DEFAULT = BOND_CHAR.defaultSkills;
const BOND_SKILL_NAMES = {
  qingyuan: '青鸢飞纵',
  feishipo: '飞石破',
  tanafa: '淬火呼吸法',
  shanjun: '山君啸月',
  xiaozui: '笑醉九溪',
  yinjian: '饮涧功'
};
const BOND_SKILL_ORDER = BOND_CHAR.skillOrder;
/* 请教时教给玩家的招式名与分类（与玩家原有招式命名保持一致） */
const BOND_SKILL_TEACH = {
  qingyuan: { name: '青鸢飞纵', type: '轻功', select: '轻功' },
  feishipo: { name: '飞石破', type: '暗器', select: '招式' },
  tanafa: { name: '淬火呼吸法', type: '内功', select: '内功' },
  zhenshan: { name: '震山拳', type: '招式', select: '招式' },
  jiusi: { name: '九思剑法', type: '剑法', select: '招式' },
  paodingDao: { name: '庖丁刀法', type: '刀法', select: '招式' },
  taiyi: { name: '太乙伏魔剑', type: '剑法', select: '招式' },
  lingxu: { name: '凌虚步', type: '轻功', select: '轻功' },
  qiangshen: { name: '泥火锤锻篇', type: '外功', select: '外功' },
  huomai: { name: '活脉养络法', type: '内功', select: '内功' },
  yuxu: { name: '玉虚功', type: '内功', select: '内功' },
  shanjun: { name: '山君啸月', type: '刀法', select: '招式' },
  xiaozui: { name: '笑醉九溪', type: '轻功', select: '轻功' },
  yinjian: { name: '饮涧功', type: '内功', select: '内功' },
  fangtian: { name: '方天画戟法', type: '长兵', select: '招式' },
  feijiang: { name: '飞将吐纳诀', type: '内功', select: '内功' },
  hulao: { name: '虎牢铁壁功', type: '外功', select: '外功' },
  longjin: { name: '龙筋虎骨功', type: '外功', select: '外功' },
  qingnang: { name: '青囊药经', type: '内功', select: '内功' }
};

const BOND_SKILL_STARS = BOND_CHAR.skillStars;
const BOND_TENDENCY_BONUS_PER_STAR = 0.2;
/* 向羁绊角色请教：1200 秒冷却 */
const BOND_TEACH_CD_MS = 1200 * 1000;
const BOND_TEACH_ID = 'xiaPuyingTeach';
/* 指点羁绊角色武功：1200 秒冷却 */
const BOND_GUIDE_CD_MS = 1200 * 1000;
const BOND_GUIDE_ID = 'xiaPuyingGuide';
const BOND_SKILL_MAX_LEVEL = 100;
const BOND_CULT_INTERVAL_MS = 60 * 60 * 1000;
const BOND_COMPANION_CULT_INTERVAL_MS = 30 * 60 * 1000;
const BOND_COMPANION_GAIN_INTERVAL_MS = 10 * 60 * 1000;
const BOND_STAT_GROW_INTERVAL_MS = 60 * 60 * 1000;
const BOND_SPAR_ID = 'xiaPuying';
/* 羁绊角色每小时自行增长 2% 的根骨/悟性/定力（最小 1） */
const BOND_GROWTH_KEYS = ['root', 'comp', 'luck'];
const BOND_GROWTH_RATIO = 0.02;

let selectedBondCharId = 'xiaPuying';

function isBondCharId(id) {
  return !!(id && BOND_CHARS[id]);
}

function getBondCharDef(charId = 'xiaPuying') {
  return BOND_CHARS[charId] || BOND_CHARS.xiaPuying;
}

function getUnlockedBondCharIds() {
  const list = ['xiaPuying'];
  if (storyFlags.xieXiaojuBondUnlocked || storyFlags.danshengUnlocked) {
    list.push('xieXiaoju');
  }
  return list;
}

function getBondValue(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  return Math.max(0, Number(player[def.bondKey]) || 0);
}

/* 每 10 羁绊提升羁绊角色 0.5% 的每重武功收益 */
function getBondPerLayerMult(charId = 'xiaPuying') {
  return 1 + Math.floor(getBondValue(charId) / 10) * 0.005;
}

function addBondValue(charId, delta) {
  const def = getBondCharDef(charId);
  const next = Math.max(0, (Number(player[def.bondKey]) || 0) + (Number(delta) || 0));
  player[def.bondKey] = next;
  return next;
}

function getActiveCompanionIds() {
  const unlocked = getUnlockedBondCharIds();
  const maxSlots = typeof getMaxCompanionSlots === 'function' ? getMaxCompanionSlots() : 1;
  let ids = Array.isArray(player.companionIds) ? player.companionIds.slice() : [];
  if (!ids.length && typeof player.companionId === 'string' && player.companionId) {
    ids = [player.companionId];
  }
  const seen = new Set();
  ids = ids.filter(id => {
    if (!unlocked.includes(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  }).slice(0, maxSlots);
  player.companionIds = ids;
  player.companionId = ids[0] || '';
  return ids;
}

function ensureBondChar(charId = 'xiaPuying') {
  const cid = isBondCharId(charId) ? charId : 'xiaPuying';
  const def = getBondCharDef(cid);
  if (!player.bonds || typeof player.bonds !== 'object') player.bonds = {};
  if (cid === 'xiaPuying' && !player.bonds.xiaPuying && player.bond && typeof player.bond === 'object') {
    player.bonds.xiaPuying = player.bond;
  }
  if (!player.bonds[cid] || typeof player.bonds[cid] !== 'object') {
    player.bonds[cid] = {};
  }
  const b = player.bonds[cid];
  const nei = Number(b.neiLi);
  if (!Number.isFinite(nei) || nei < 0) b.neiLi = 0;
  if (!b.levels || typeof b.levels !== 'object') b.levels = {};
  def.skillOrder.forEach(k => {
    const v = Number(b.levels[k]);
    b.levels[k] = Number.isFinite(v) && v > 0 ? v : def.defaultSkills[k];
  });
  Object.keys(b.levels).forEach(k => {
    if (def.skillOrder.includes(k)) return;
    const v = Number(b.levels[k]);
    if (!Number.isFinite(v) || v <= 0) delete b.levels[k];
    else b.levels[k] = Math.floor(v);
  });
  if (!b.strategyWeights || typeof b.strategyWeights !== 'object') {
    b.strategyWeights = {};
  }
  Object.keys(b.strategyWeights).forEach(k => {
    const w = Number(b.strategyWeights[k]);
    b.strategyWeights[k] = Number.isFinite(w) && w >= 0 ? w : 1;
  });
  if (!b.cultProgress || typeof b.cultProgress !== 'object') {
    b.cultProgress = {};
  }
  Object.keys(b.cultProgress).forEach(k => {
    const v = Math.floor(Number(b.cultProgress[k]));
    if (!Number.isFinite(v) || v <= 0) delete b.cultProgress[k];
    else b.cultProgress[k] = v;
  });
  if (!b.growth || typeof b.growth !== 'object') b.growth = { root: 0, comp: 0, luck: 0 };
  BOND_GROWTH_KEYS.forEach(k => {
    const v = Number(b.growth[k]);
    b.growth[k] = Number.isFinite(v) && v > 0 ? v : 0;
  });
  if (!b.martialGrowth || typeof b.martialGrowth !== 'object') {
    b.martialGrowth = { fist: 0, blade: 0, sword: 0, changbing: 0, qimen: 0, hidden: 0 };
  }
  ['fist', 'blade', 'sword', 'changbing', 'qimen', 'hidden'].forEach(k => {
    const v = Number(b.martialGrowth[k]);
    b.martialGrowth[k] = Number.isFinite(v) && v > 0 ? v : 0;
  });
  const isUnlocked = getUnlockedBondCharIds().includes(cid);
  const now = Date.now();
  if (!isUnlocked) {
    b.lastCultAt = 0;
    b.lastGrowthAt = 0;
    b.lastCompanionBondAt = 0;
  } else {
    const cult = Number(b.lastCultAt);
    if (!Number.isFinite(cult) || cult <= 0) b.lastCultAt = now;
    const growAt = Number(b.lastGrowthAt);
    if (!Number.isFinite(growAt) || growAt <= 0) b.lastGrowthAt = now;
    const compBondAt = Number(b.lastCompanionBondAt);
    if (!Number.isFinite(compBondAt) || compBondAt <= 0) b.lastCompanionBondAt = now;
  }
  if (cid === 'xiaPuying') player.bond = b;
  return b;
}

function unlockBondChar(charId) {
  if (!isBondCharId(charId)) return null;
  const b = ensureBondChar(charId);
  const now = Date.now();
  b.lastCultAt = now;
  b.lastGrowthAt = now;
  b.lastCompanionBondAt = now;
  return b;
}

function ensureAllBondChars() {
  getUnlockedBondCharIds().forEach(cid => ensureBondChar(cid));
}

function getBondSkillName(id) {
  const key = String(id);
  if (BOND_SKILL_NAMES[key]) return BOND_SKILL_NAMES[key];
  if (BOND_SKILL_TEACH[key] && BOND_SKILL_TEACH[key].name) return BOND_SKILL_TEACH[key].name;
  const mine = (Array.isArray(player.skills) ? player.skills : []).find(s => s && s.id === key);
  if (mine && mine.name) return mine.name;
  return key;
}

/* 羁绊角色已学会的武功：初始三门 + 玩家传授的额外武功 */
function getBondKnownSkillIds(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const b = ensureBondChar(charId);
  const extra = Object.keys(b.levels).filter(id =>
    !def.skillOrder.includes(id) && (Number(b.levels[id]) || 0) > 0
  );
  return def.skillOrder.concat(extra);
}

function resetBondChar() {
  const now = Date.now();
  player.bonds = {};
  const unlocked = getUnlockedBondCharIds();
  unlocked.forEach(cid => {
    const def = BOND_CHARS[cid];
    if (!def) return;
    player.bonds[cid] = {
      neiLi: 0,
      levels: Object.assign({}, def.defaultSkills),
      cultProgress: {},
      strategyWeights: {},
      growth: { root: 0, comp: 0, luck: 0 },
      martialGrowth: { fist: 0, blade: 0, sword: 0, changbing: 0, qimen: 0, hidden: 0 },
      lastCultAt: now,
      lastGrowthAt: now,
      lastCompanionBondAt: now
    };
  });
  player.bond = player.bonds.xiaPuying;
  selectedBondCharId = 'xiaPuying';
  return player.bond;
}

function getBondGrowth(charId = 'xiaPuying') {
  return ensureBondChar(charId).growth;
}
function getBondRoot(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  return def.root + getBondGrowth(charId).root + getBondExtraMartialStats(charId).root;
}
function getBondComp(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  return def.comp + getBondGrowth(charId).comp + getBondExtraMartialStats(charId).comp;
}
function getBondLuck(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  return def.luck + getBondGrowth(charId).luck + getBondExtraMartialStats(charId).luck;
}

/* 50 羁绊解锁（夏扑萤）：体魄 += 青鸢飞纵重数 */
function getBondCon(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const base = Number(def.con) || 0;
  const b = ensureBondChar(charId);
  const qyCon = (def.id === 'xiaPuying' && getBondValue('xiaPuying') >= 50)
    ? (Number(b.levels.qingyuan) || 0)
    : 0;
  const ex = getBondExtraMartialStats(charId);
  return (base + qyCon + ex.con) * ex.conMult;
}

/* 按小时推进一次成长；返回该次增长量 */
function growBondStats(hours = 1, charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const g = getBondGrowth(charId);
  const base = { root: def.root + g.root, comp: def.comp + g.comp, luck: def.luck + g.luck };
  const gains = { root: 0, comp: 0, luck: 0 };
  for (let h = 0; h < Math.max(0, hours); h++) {
    BOND_GROWTH_KEYS.forEach(k => {
      const cur = base[k] - gains[k];
      const add = Math.max(1, cur * BOND_GROWTH_RATIO);
      gains[k] += add;
      g[k] += add;
    });
  }
  return gains;
}

function getBondNeiLi(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const b = ensureBondChar(charId);
  return def.neiLiBase + (Number(b.neiLi) || 0) + getBondNeiLiBonus(charId) + getBondExtraMartialStats(charId).neili;
}

function getBondNeiLiBonus(charId = 'xiaPuying') {
  const lv = Number(ensureBondChar(charId).levels.tanafa) || 0;
  let bonus = 0;
  if (lv >= 10) bonus += 10;
  if (lv >= 50) bonus += 200;
  if (lv >= 100) bonus += 500;
  return bonus;
}

function getBondNeiLiRatePerMin(charId = 'xiaPuying') {
  const b = ensureBondChar(charId);
  const luck = getBondLuck(charId);
  const luckMult = 1 + Math.max(0, luck) * 0.025;
  const m = getBondPerLayerMult(charId);
  const over100 = lv => (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(lv) : 1);
  let perMin = 0;
  const tanafaLv = Math.floor(Number(b.levels.tanafa) || 0);
  if (tanafaLv > 0) perMin += calcNeiLiRate(tanafaLv, luck) * m;
  const huomaiLv = Math.floor(Number(b.levels.huomai) || 0);
  if (huomaiLv > 0 && typeof HUOMAI_RATE_PER_LEVEL === 'number') {
    perMin += (huomaiLv * HUOMAI_RATE_PER_LEVEL * m * over100(huomaiLv)) * luckMult;
  }
  const yuxuLv = Math.floor(Number(b.levels.yuxu) || 0);
  if (yuxuLv > 0 && typeof YUXU_RATE_PER_LEVEL === 'number') {
    perMin += (yuxuLv * YUXU_RATE_PER_LEVEL * m * over100(yuxuLv)) * luckMult;
  }
  const yinjianLv = Math.floor(Number(b.levels.yinjian) || 0);
  if (yinjianLv > 0 && typeof YINJIAN_RATE_PER_LEVEL === 'number') {
    perMin += (yinjianLv * YINJIAN_RATE_PER_LEVEL * m * over100(yinjianLv)) * luckMult;
  }
  const feijiangLv = Math.floor(Number(b.levels.feijiang) || 0);
  if (feijiangLv > 0 && typeof FEIJIANG_RATE_PER_LEVEL === 'number') {
    perMin += (feijiangLv * FEIJIANG_RATE_PER_LEVEL * m * over100(feijiangLv)) * luckMult;
  }
  const qingnangLv = Math.floor(Number(b.levels.qingnang) || 0);
  if (qingnangLv > 0 && typeof QINGNANG_RATE_PER_LEVEL === 'number') {
    perMin += (qingnangLv * QINGNANG_RATE_PER_LEVEL * m * over100(qingnangLv)) * luckMult;
  }
  return perMin * (1 + getBondValue(charId) / 500);
}

function getBondSpeed(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const b = ensureBondChar(charId);
  const lv = Number(b.levels.qingyuan) || 0;
  const m = getBondPerLayerMult(charId) * (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(lv) : 1);
  const qySpd = lv > 0 ? (lv * 0.02 * m + getQingyuanSpeedBonus(lv)) : 0;
  return def.speed + qySpd + getBondExtraMartialStats(charId).speed;
}

function getBondAccuracy(charId = 'xiaPuying') {
  const b = ensureBondChar(charId);
  const qy = Number(b.levels.qingyuan) || 0;
  const ex = getBondExtraMartialStats(charId);
  const m = getBondPerLayerMult(charId) * (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(qy) : 1);
  let acc = 0.9 + qy * 0.0075 * m + (ex.accuracy || 0);
  if (charId === 'xieXiaoju' && getBondValue('xieXiaoju') >= 120) {
    acc += (getBondBlade('xieXiaoju') / 10) / 100;
  }
  return acc;
}

function getBondEvasion(charId = 'xiaPuying') {
  const b = ensureBondChar(charId);
  const qy = Number(b.levels.qingyuan) || 0;
  const ex = getBondExtraMartialStats(charId);
  const m = getBondPerLayerMult(charId) * (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(qy) : 1);
  let eva = 0.10 + qy * 0.01 * m + (qy >= 25 ? 0.1 : 0) + (ex.evasion || 0);
  if (charId === 'xieXiaoju' && getBondValue('xieXiaoju') >= 120) {
    eva += (getBondBlade('xieXiaoju') / 10) / 100;
  }
  return eva;
}

/* 羁绊角色自身的暗器（不含玩家羁绊反哺，防止与 getTotalHidden 相互递归） */
function getBondOwnHidden(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const b = ensureBondChar(charId);
  const feiLv = Number(b.levels.feishipo) || 0;
  const m = getBondPerLayerMult(charId) * (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(feiLv) : 1);
  const feiBonus = feiLv > 0 ? (feiLv * 3 * m + (feiLv >= 20 ? 30 : 0) + (feiLv >= 100 ? 1500 : 0)) : 0;
  const mgHidden = b.martialGrowth ? (Number(b.martialGrowth.hidden) || 0) : 0;
  return def.hiddenBase + feiBonus + mgHidden;
}

/* 羁绊角色的最终暗器：夏扑萤 20 羁绊起，额外 + 玩家总暗器/10 */
function getBondHidden(charId = 'xiaPuying') {
  let hidden = getBondOwnHidden(charId);
  if (charId === 'xiaPuying' && getBondValue('xiaPuying') >= 20) {
    hidden += getTotalHidden() / 10;
  }
  return hidden;
}

/* 羁绊角色自身的刀法（不含玩家羁绊反哺，防止与 getTotalBlade 相互递归） */
function getBondOwnBlade(charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const ex = getBondExtraMartialStats(charId);
  return (Number(def.blade) || 0) + (Number(ex.blade) || 0);
}

/* 羁绊角色的最终刀法：谢小菊 50 羁绊起，额外 + 玩家总刀法/10 */
function getBondBlade(charId = 'xiaPuying') {
  let blade = getBondOwnBlade(charId);
  if (charId === 'xieXiaoju' && getBondValue('xieXiaoju') >= 50) {
    blade += getTotalBlade() / 10;
  }
  return blade;
}

/* 谢小菊 50 羁绊对玩家的刀法加成（用 getBondOwnBlade 避免递归） */
function getXieXiaojuBladeBonus() {
  if (typeof getBondValue !== 'function' || getBondValue('xieXiaoju') < 50) return 0;
  return getBondOwnBlade('xieXiaoju') / 10;
}

/* 谢小菊 120 羁绊对玩家的一击制敌加成：谢小菊刀法/50 */
function getXieXiaojuYijiBonus() {
  if (typeof getBondValue !== 'function' || getBondValue('xieXiaoju') < 120) return 0;
  return getBondBlade('xieXiaoju') / 50;
}

/* 陪伴角色给玩家附加相当于其 floor(15 + 羁绊/100)/4 % 的全属性（绝不调用 player getter，避免递归） */
function getCompanionAttrBonus(key) {
  if (!player || !player.surname) return 0;
  const ids = getActiveCompanionIds();
  if (!ids.length) return 0;
  let sum = 0;
  ids.forEach(cid => {
    const def = getBondCharDef(cid);
    const ex = getBondExtraMartialStats(cid);
    const sharePct = Math.floor(15 + getBondValue(cid) / 100) / 4;
    const ratio = sharePct / 100;
    let val = 0;
    if (key === 'root') val = getBondRoot(cid);
    else if (key === 'comp') val = getBondComp(cid);
    else if (key === 'luck') val = getBondLuck(cid);
    else if (key === 'con') val = getBondCon(cid);
    else if (key === 'neiLi') val = getBondNeiLi(cid);
    else if (key === 'fist') val = (Number(def.fist) || 0) + ex.fist;
    else if (key === 'blade') val = getBondOwnBlade(cid);
    else if (key === 'sword') val = (Number(def.sword) || 0) + ex.sword;
    else if (key === 'changbing') val = (Number(def.changbing) || 0) + ex.changbing;
    else if (key === 'qimen') val = (Number(def.qimen) || 0) + ex.qimen;
    else if (key === 'hidden') val = getBondOwnHidden(cid) + ex.hidden;
    else if (key === 'medicine') val = (Number(def.medicine) || 0) + (Number(ex.medicine) || 0);
    else if (key === 'poison') val = Number(def.poison) || 0;
    if (val > 0) sum += Math.floor(val * ratio);
  });
  return sum;
}

/* 羁绊角色修炼次数：悟性+根骨之和每到 10 的幂次加 1（10->1, 100->2, 1000->3） */
function calcBondCultTimes(root, comp) {
  const sum = (Number(root) || 0) + (Number(comp) || 0);
  if (sum < 10) return 0;
  return Math.floor(Math.log10(sum) + 1e-12);
}

/* ================= 羁绊角色修炼：未满百重优先 + 倾向/难度加权 ================= */
function getBondSkillStrategyWeight(id, charId = 'xiaPuying') {
  const w = Number((ensureBondChar(charId).strategyWeights || {})[id]);
  return Number.isFinite(w) && w >= 0 ? w : 1;
}

function getBondSkillWeight(id, charId = 'xiaPuying') {
  const def = getBondCharDef(charId);
  const stars = Number((def.skillStars || {})[id]) || 0;
  const diff = Number(SKILL_DIFFICULTY[id]);
  const base = stars * BOND_TENDENCY_BONUS_PER_STAR + (Number.isFinite(diff) ? diff : SKILL_DEFAULT_DIFFICULTY);
  return Math.max(0, base) * getBondSkillStrategyWeight(id, charId);
}

/* 羁绊角色单重升级所需修炼次数：
   - 基础为 1 次；从难度系数 1.0 开始，难度每增加 0.5，需多修炼 1 次才能升 1 重；
   - 该武功达到 50 重及以后（五十重以后），修炼效率降低 50%（即修炼次数需求翻倍）。 */
function getBondSkillCultNeed(id, currentLevel) {
  const d = Number(SKILL_DIFFICULTY[id]);
  const diff = Number.isFinite(d) && d > 0 ? d : SKILL_DEFAULT_DIFFICULTY;
  const baseNeed = 1 + Math.floor(Math.max(0, diff - 1 + 1e-9) / 0.5);
  return (Number(currentLevel) || 1) >= 50 ? baseNeed * 2 : baseNeed;
}

function applyBondSkillCultOnce(charId, skillId) {
  const b = ensureBondChar(charId);
  if (!b.cultProgress || typeof b.cultProgress !== 'object') b.cultProgress = {};
  const curLv = Math.max(1, Math.floor(Number(b.levels[skillId]) || 1));
  const need = getBondSkillCultNeed(skillId, curLv);
  const nextProg = Math.max(0, Math.floor(Number(b.cultProgress[skillId]) || 0)) + 1;
  if (nextProg >= need) {
    const remain = nextProg - need;
    if (remain > 0) b.cultProgress[skillId] = remain;
    else delete b.cultProgress[skillId];
    b.levels[skillId] = curLv + 1;
    return 1;
  }
  b.cultProgress[skillId] = nextProg;
  return 0;
}

/* 有未满百重的武功时只在其中挑选；全部未满或全部满百重时按权重随机。全部权重为 0 时返回 null。 */
function rollBondTrainingSkillId(charId = 'xiaPuying') {
  const b = ensureBondChar(charId);
  const known = getBondKnownSkillIds(charId);
  const under = known.filter(id => (Number(b.levels[id]) || 0) < BOND_SKILL_MAX_LEVEL);
  const pool = (under.length === known.length || under.length === 0)
    ? known
    : under;
  const weighted = pool
    .map(id => ({ id, weight: getBondSkillWeight(id, charId) }))
    .filter(o => o.weight > 0);
  if (!weighted.length) return null;
  const total = weighted.reduce((a, o) => a + o.weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < weighted.length; i++) {
    roll -= weighted[i].weight;
    if (roll < 0) return weighted[i].id;
  }
  return weighted[weighted.length - 1].id;
}

let lastBondNeiLiTime = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();

function bondNeiLiTick() {
  const now = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  const dt = Math.max(0, (now - lastBondNeiLiTime) / 1000);
  lastBondNeiLiTime = now;
  if (!player.surname) return;
  getUnlockedBondCharIds().forEach(cid => {
    const b = ensureBondChar(cid);
    const rate = getBondNeiLiRatePerMin(cid) / 60;
    if (rate > 0) b.neiLi += rate * dt;
  });
}

function bondCultivationTick() {
  if (!player.surname) return false;
  const now = Date.now();
  const activeCompanions = getActiveCompanionIds();
  let anyChanged = false;

  getUnlockedBondCharIds().forEach(cid => {
    const def = getBondCharDef(cid);
    const b = ensureBondChar(cid);
    const isComp = activeCompanions.includes(cid);

    /* 陪伴角色每 10 分钟 +5 羁绊 */
    if (isComp) {
      let bondTicks = Math.floor((now - b.lastCompanionBondAt) / BOND_COMPANION_GAIN_INTERVAL_MS);
      if (bondTicks < 0) bondTicks = 0;
      if (bondTicks > 24) {
        bondTicks = 24;
        b.lastCompanionBondAt = now;
      } else if (bondTicks > 0) {
        b.lastCompanionBondAt += bondTicks * BOND_COMPANION_GAIN_INTERVAL_MS;
      }
      if (bondTicks > 0) {
        addBondValue(cid, bondTicks * 5);
        anyChanged = true;
      }
    } else {
      b.lastCompanionBondAt = now;
    }

    /* 自动修炼间隔：陪伴角色半小时一次，其余一小时一次 */
    const cultInterval = isComp ? BOND_COMPANION_CULT_INTERVAL_MS : BOND_CULT_INTERVAL_MS;
    const maxTicks = isComp ? 48 : 24;
    let ticks = Math.floor((now - b.lastCultAt) / cultInterval);
    if (ticks < 0) ticks = 0;
    if (ticks > maxTicks) {
      ticks = maxTicks;
      b.lastCultAt = now;
    } else if (ticks > 0) {
      b.lastCultAt += ticks * cultInterval;
    }

    const perTick = calcBondCultTimes(getBondRoot(cid), getBondComp(cid));
    const gains = {};
    const trained = {};
    let total = 0;
    let totalCults = 0;
    for (let h = 0; h < ticks; h++) {
      for (let i = 0; i < perTick; i++) {
        const id = rollBondTrainingSkillId(cid);
        if (!id) break;
        totalCults++;
        trained[id] = (trained[id] || 0) + 1;
        const lvGain = applyBondSkillCultOnce(cid, id);
        if (lvGain > 0) {
          gains[id] = (gains[id] || 0) + lvGain;
          total += lvGain;
        }
      }
    }

    let statTicks = Math.floor((now - b.lastGrowthAt) / BOND_STAT_GROW_INTERVAL_MS);
    if (statTicks < 0) statTicks = 0;
    if (statTicks > 24) {
      statTicks = 24;
      b.lastGrowthAt = now;
    } else if (statTicks > 0) {
      b.lastGrowthAt += statTicks * BOND_STAT_GROW_INTERVAL_MS;
    }
    const statGains = { root: 0, comp: 0, luck: 0 };
    for (let i = 0; i < statTicks; i++) {
      const sg = growBondStats(1, cid);
      statGains.root += sg.root;
      statGains.comp += sg.comp;
      statGains.luck += sg.luck;
    }

    if (totalCults || total || statGains.root || statGains.comp || statGains.luck) {
      anyChanged = true;
      const parts = getBondKnownSkillIds(cid).filter(id => gains[id] || trained[id]).map(id => {
        if (gains[id]) {
          return `${getBondSkillName(id)} +${gains[id]}重（现${levelToChinese(b.levels[id])}重）`;
        }
        const need = getBondSkillCultNeed(id, b.levels[id]);
        const prog = Math.floor(Number((b.cultProgress || {})[id]) || 0);
        return `${getBondSkillName(id)} 修炼 +${trained[id]}次（进度 ${prog}/${need}）`;
      });
      const statParts = [
        statGains.root > 0 ? `根骨 +${fmtBondStat(statGains.root)}` : '',
        statGains.comp > 0 ? `悟性 +${fmtBondStat(statGains.comp)}` : '',
        statGains.luck > 0 ? `定力 +${fmtBondStat(statGains.luck)}` : ''
      ].filter(Boolean);
      addIntel(`${def.name}自行修炼了一番：${parts.join('、')}${statParts.length ? `${parts.length ? '，' : ''}${statParts.join('、')}` : ''}。`, 'good');
    }
  });

  if (!anyChanged) return false;
  updateAttrUI();
  renderBondPanel();
  saveGame();
  return true;
}

function makeBondSparEnemy(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : 'xiaPuying';
  const def = getBondCharDef(cid);
  const b = ensureBondChar(cid);
  const con = getBondCon(cid);
  const neiLi = getBondNeiLi(cid);
  const hidden = getBondHidden(cid);
  const speed = getBondSpeed(cid);
  const maxHp = Math.round(80 + con * 25);
  const extraStats = getBondExtraMartialStats(cid);
  const shanjunLv = Number(b.levels.shanjun) || 0;
  const xiaozuiLv = Number(b.levels.xiaozui) || 0;
  const yinjianLv = Number(b.levels.yinjian) || 0;
  const taiyiLv = Number(b.levels.taiyi) || 0;
  const lingxuLv = Number(b.levels.lingxu) || 0;
  const yuxuLv = Number(b.levels.yuxu) || 0;
  const qingnangLv = Number(b.levels.qingnang) || 0;
  let attack;
  if (def.defaultAttackSkillId === 'shanjun') {
    const sj = typeof getShanjunStats === 'function' ? getShanjunStats(shanjunLv || 20) : { multiplier: 0.65, hits: 3 };
    attack = { name: '山君啸月', multiplier: sj.multiplier, hits: sj.hits, stat: 'blade' };
  } else {
    const fei = getFeishipoStats(Number(b.levels.feishipo) || 1);
    attack = { name: '飞石破', multiplier: fei.multiplier, hits: fei.hits, stat: 'hidden' };
  }
  const sparFist = (Number(def.fist) || 0) + extraStats.fist;
  const sparBlade = getBondBlade(cid);
  const sparSword = (Number(def.sword) || 0) + extraStats.sword;
  const sparChangbing = (Number(def.changbing) || 0) + extraStats.changbing;
  const sparQimen = (Number(def.qimen) || 0) + extraStats.qimen;
  const sparHidden = hidden + extraStats.hidden;
  const sparMaxMartial = Math.max(sparFist, sparBlade, sparSword, sparChangbing, sparQimen, sparHidden);
  const sparRoot = getBondRoot(cid);
  const sparComp = getBondComp(cid);
  const sparLuck = getBondLuck(cid);
  return {
    name: def.name,
    npcId: cid,
    hp: maxHp,
    maxHp,
    hpRegen: Number(extraStats.hpRegen) || 0,
    atk: 0,
    speed,
    con,
    neiLi,
    fist: sparFist,
    blade: sparBlade,
    sword: sparSword,
    changbing: sparChangbing,
    qimen: sparQimen,
    hidden: sparHidden,
    medicine: (Number(def.medicine) || 0) + (Number(extraStats.medicine) || 0),
    poison: Number(def.poison) || 0,
    accuracy: getBondAccuracy(cid),
    evasion: getBondEvasion(cid),
    root: sparRoot,
    comp: sparComp,
    luck: sparLuck,
    yijiPoints: sparMaxMartial / 10 + (Number(extraStats.yijiPoints) || 0),
    xushiPoints: sparComp * 0.5 + (Number(extraStats.xushiPoints) || 0),
    mianmianPoints: sparRoot * 0.5 + ((Number(b.levels.qingyuan) || 0) >= 10 ? 5 : 0) + (Number(extraStats.mianmianPoints) || 0),
    shenningPoints: sparLuck * 0.5 + (Number(extraStats.shenningPoints) || 0),
    xiejinPoints: neiLi / 100 + (Number(extraStats.xiejinPoints) || 0),
    shanjunLevel: shanjunLv,
    shanjunLayers: 0,
    shanjunFirstCastUsed: false,
    shanjunFirstGainUsed: false,
    xiaozuiLevel: xiaozuiLv,
    yinjianLevel: yinjianLv,
    taiyiLevel: taiyiLv,
    taiyiLayers: 0,
    lingxuLevel: lingxuLv,
    fengxuLayers: 0,
    yuxuLevel: yuxuLv,
    qingnangLevel: qingnangLv,
    ningmaiLayers: 0,
    xuanhuInterval: qingnangLv >= 10 ? (qingnangLv >= 70 ? 3000 : 5000) : 0,
    xuanhuNextAt: qingnangLv >= 10 ? ((typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now()) + (qingnangLv >= 70 ? 3000 : 5000)) : 0,
    attack,
    skills: getBondKnownSkillIds(cid).map(id => `${getBondSkillName(id)}（${levelToChinese(b.levels[id])}重）`),
    memory: {},
    confused: false,
    isSpar: true,
    bondSpar: true
  };
}

function startBondSpar(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在切磋中，先分出胜负吧');
    return;
  }
  const cdLeft = getSparCdLeft(cid);
  if (cdLeft > 0) {
    showToast(`刚切磋过呢，过${Math.ceil(cdLeft / 1000)}s再来吧`, 1000);
    return;
  }

  capturePreBattleAction();
  cancelFishing();
  stopTraining();
  stopPainting(true);
  stopBattleEngine();
  battleRunning = false;

  player.maxHp = getMaxHp();
  player.hp = player.maxHp;
  battle.enemies = sealFighters('enemy', [makeBondSparEnemy(cid)]);
  battle.allies = buildAllyTeam([cid], false);
  battle.over = false;
  battle.logs = [];
  battle.pozhan = 0;
  const bondSparNow = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  battle.lastPozhanAt = bondSparNow;
  battle.jiumaiNextAt = bondSparNow + JIUMAI_DECAY_MS;
  battle.daxueNextAt = bondSparNow + (typeof DAXUE_DECAY_MS === 'number' ? DAXUE_DECAY_MS : 2000);
  battle.lastWeirdPoisonAt = 0;
  battle.sparNpcId = cid;
  battle.dreamId = '';
  battle.storyBattleId = '';
  battle.whiteRobe = null;
  battle.forfeited = false;
  if (typeof initBattleEvents === 'function') initBattleEvents(cid);
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';

  if (cid === 'xieXiaoju') {
    addLog(`【切磋】谢小菊：『嘿嘿，手痒啦？那本姑娘就不客气喽！』`, '');
  } else {
    addLog(`【切磋】夏扑萤：『${player.gender === '女' ? '姐姐' : '哥哥'}，来嘛，我陪你练练手！』`, '');
  }
  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

function handleBondSparWin(charId = BOND_SPAR_ID) {
  const cid = isBondCharId(charId) ? charId : BOND_SPAR_ID;
  const def = getBondCharDef(cid);
  if (!player.sparCd || typeof player.sparCd !== 'object') player.sparCd = {};
  player.sparCd[cid] = Date.now() + getSparCdMs(cid);

  const bond = getBondValue(cid);
  const bonus = bond * 0.005;
  const ex = getBondExtraMartialStats(cid);

  const bondMartialTotal = ((Number(def.fist) || 0) + ex.fist) +
                           getBondBlade(cid) +
                           ((Number(def.sword) || 0) + ex.sword) +
                           ((Number(def.changbing) || 0) + ex.changbing) +
                           ((Number(def.qimen) || 0) + ex.qimen) +
                           (getBondHidden(cid) + ex.hidden);
  const baseExpRaw = (getBondNeiLi(cid) * 0.75 +
                      getBondCon(cid) * 3 +
                      getBondSpeed(cid) * 300 +
                      bondMartialTotal * 3) - 500;

  const baseExp = Math.max(1, baseExpRaw);
  const expGain = Math.round(baseExp * (1 + bonus));

  const trainingSkills = getActiveTrainingSkills();
  const skillGains = trainingSkills.map(skill => ({ skill, exp: calcSparSkillExp(expGain, skill) }));
  skillGains.forEach(({ skill, exp }) => addSkillExp(skill, exp));
  if (skillGains.length) {
    addLog(`切磋所得：${skillGains.map(({ skill, exp }) => `${skill.name} +${exp}`).join('，')}`, 'win');
    addIntel(`与${def.name}切磋得胜，羁绊加成 ${formatPercent(bonus)}，${skillGains.map(({ skill, exp }) => `【${skill.name}】+${exp}经验`).join('、')}。`, 'good');
  } else {
    addLog('切磋所得：当前没有正在修炼的武功，经验散于无形。', '');
    addIntel(`与${def.name}切磋得胜，但她只笑你偷懒，你并无正在修炼的武功，未得经验。`, '');
  }

  /* 羁绊角色在切磋中同样有所精进（与自动修炼统一为 10 的幂次次数） */
  const bondChar = ensureBondChar(cid);
  const bondTimes = calcBondCultTimes(getBondRoot(cid), getBondComp(cid));
  const sparLvGains = {};
  const sparCultGains = {};
  for (let i = 0; i < bondTimes; i++) {
    const id = rollBondTrainingSkillId(cid);
    if (!id) break;
    sparCultGains[id] = (sparCultGains[id] || 0) + 1;
    const lvUp = applyBondSkillCultOnce(cid, id);
    if (lvUp > 0) {
      sparLvGains[id] = (sparLvGains[id] || 0) + lvUp;
    }
  }
  const bondGains = getBondKnownSkillIds(cid).filter(id => sparLvGains[id] || sparCultGains[id]).map(id => {
    if (sparLvGains[id]) {
      return `${getBondSkillName(id)}至${levelToChinese(bondChar.levels[id])}重`;
    }
    const need = getBondSkillCultNeed(id, bondChar.levels[id]);
    const prog = Math.floor(Number((bondChar.cultProgress || {})[id]) || 0);
    return `${getBondSkillName(id)}修炼 +${sparCultGains[id]}次（${prog}/${need}）`;
  });
  if (bondGains.length) {
    addLog(`${def.name} 修行有成：${bondGains.join('、')}。`, 'crit');
    addIntel(`${def.name}与你切磋后有所悟：${bondGains.join('、')}。`, 'good');
  }

  const growth = getBondGrowth(cid);
  growth.root += 1;
  growth.luck += 1;
  growth.comp += 1;

  /* 切磋胜利后，羁绊角色的最高武学数值提升 2.5%（单次提升上限不超过玩家最高武学数值的 5%） */
  const bestMartial = getBondBestMartial(cid);
  const playerMaxMartial = typeof getPlayerMartialMax === 'function' ? getPlayerMartialMax() : 0;
  const rawMartialGain = bestMartial.value * 0.025;
  const maxMartialCap = playerMaxMartial * 0.05;
  const martialGain = Math.max(0, Math.min(rawMartialGain, maxMartialCap));
  if (martialGain > 0) {
    if (!bondChar.martialGrowth || typeof bondChar.martialGrowth !== 'object') {
      bondChar.martialGrowth = { fist: 0, blade: 0, sword: 0, changbing: 0, qimen: 0, hidden: 0 };
    }
    bondChar.martialGrowth[bestMartial.key] = (Number(bondChar.martialGrowth[bestMartial.key]) || 0) + martialGain;
  }
  const martialGainTxt = martialGain > 0 ? `、${bestMartial.label} +${fmtBondStat(martialGain)}` : '';
  addLog(`${def.name}在与你的切磋中砥砺根基：根骨 +1、定力 +1、悟性 +1${martialGainTxt}。`, 'win');
  addIntel(`${def.name}在与你的切磋中砥砺根基：根骨 +1、定力 +1、悟性 +1${martialGainTxt}。`, 'good');

  addBondValue(cid, 5);
  addLog(`与${def.name}切磋得胜，羁绊 +5。`, 'win');
  addIntel(`与${def.name}切磋得胜，羁绊 +5。`, 'good');

  updateAttrUI();
  renderSkills();
  renderIntel();
  renderBondPanel();
  saveGame();
}

/* ================= 剧情战斗：裴文秀切磋 / 白衣怪人围攻 ================= */

/* 裴文秀：剧情切磋的固定属性，不进入 NPC 成长系统 */
const PEI_WENXIU_STATS = {
  root: 900,
  comp: 1200,
  luck: 1000,
  con: 7500,
  neiLi: 35000,
  speed: 12,
  fist: 3000,
  blade: 3000,
  sword: 9000,
  changbing: 3000,
  qimen: 3000,
  hidden: 3000,
  accuracy: 3.5,
  evasion: 3.35
};

function makePeiWenxiuEnemy() {
  const s = PEI_WENXIU_STATS;
  const maxHp = Math.round(80 + s.con * 25);
  return {
    name: '裴文秀',
    npcId: 'peiWenxiu',
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: s.speed,
    con: s.con,
    neiLi: s.neiLi,
    fist: s.fist,
    blade: s.blade,
    sword: s.sword,
    changbing: s.changbing,
    qimen: s.qimen,
    hidden: s.hidden,
    medicine: 0,
    accuracy: s.accuracy,
    evasion: s.evasion,
    root: s.root,
    comp: s.comp,
    luck: s.luck,
    attack: { name: '莫问三剑', multiplier: 1.25, hits: 3, stat: 'sword' },
    skills: ['莫问三剑（三十五重）', '云斟夕露（二十七重）', '一点惊鸿（三十重）'],
    memory: {},
    confused: false,
    isSpar: true,
    peiTurnCount: 0,
    peiFirstDone: false
  };
}

/* 白衣怪人相关事件见 battle-events.js */

function prepareStoryBattle() {
  clearStoryBattleEndTimer();
  capturePreBattleAction();
  cancelFishing();
  stopTraining();
  if (typeof stopPainting === 'function') stopPainting(true);
  if (typeof cancelWuguanStudy === 'function') cancelWuguanStudy(false, true);
  stopBattleEngine();
  battleRunning = false;
  player.maxHp = getMaxHp();
  player.hp = player.maxHp;
  battle.over = false;
  battle.logs = [];
  battle.pozhan = 0;
  const storyBattleNow = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  battle.lastPozhanAt = storyBattleNow;
  battle.jiumaiNextAt = storyBattleNow + JIUMAI_DECAY_MS;
  battle.daxueNextAt = storyBattleNow + (typeof DAXUE_DECAY_MS === 'number' ? DAXUE_DECAY_MS : 2000);
  battle.lastWeirdPoisonAt = 0;
  battle.sparNpcId = '';
  battle.dreamId = '';
  battle.wuguanKind = '';
  battle.forfeited = false;
  battle.pausedAt = 0;
  if (typeof forfeitConfirmAt !== 'undefined') forfeitConfirmAt = 0;
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';
}

function startPeiWenxiuStoryBattle() {
  if (battleActive()) {
    showToast('正在战斗中，先分出胜负吧');
    return;
  }
  prepareStoryBattle();
  battle.enemies = sealFighters('enemy', [makePeiWenxiuEnemy()]);
  battle.allies = buildAllyTeam(null, false);
  battle.storyBattleId = 'peiWenxiu';
  battle.whiteRobe = null;
  if (typeof initBattleEvents === 'function') initBattleEvents('');
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';
  addLog('【裴文秀】“兄长，得罪了。”', '');
  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

/* battle.js 在敌方行动时调用；返回 true 表示已由剧情战斗接管 */
function storyBattleEnemyAction(e) {
  if (!e) return false;
  if (battle.storyBattleId === 'peiWenxiu' && e.npcId === 'peiWenxiu') {
    if (e.hp <= 0 || battle.over) return true;
    peiWenxiuTurn(e);
    return true;
  }
  if (battle.storyBattleId === 'xieXiaoju' && e.npcId === 'xieXiaoju') {
    if (e.hp <= 0 || battle.over) return true;
    if (e.xiePigWasteTurn) {
      e.xiePigWasteTurn = false;
      addLog('【小偷少女】谢小菊扭头朝天上张望了半天：“咦？飞天的猪在哪儿呢……哇！你居然趁机偷袭！”（浪费一回合）', '');
      return true;
    }
    return false;
  }
  if (battle.storyBattleId === 'daoMiaomiao' && e.npcId === 'daoMiaomiao') {
    if (e.hp <= 0 || battle.over) return true;
    return daoMiaomiaoTurn(e);
  }
  return false;
}

function daoMiaomiaoTurn(e) {
  if (!e || e.hp <= 0 || battle.over || e.confused) return false;
  e.daoTurnCount = (Number(e.daoTurnCount) || 0) + 1;
  const target = pickWeightedTarget((battle.allies || []).filter(f => f && f.hp > 0));
  if (!target) return true;
  if (e.taiyiJianqiBuff || (Number(e.taiyiLayers) || 0) >= 9) {
    addLog('【太乙伏魔剑】九层清辉绕身流转，女孩轻叹一声，袖底寒芒骤如天河倾泻，七道剑影夹裹森然罡风朝你压落。', 'crit');
  } else if (e.daoTurnCount === 1) {
    addLog('【太乙伏魔剑】她宽袖一拂，身形却仍如倦鸟般慵懒微垂，剑光自袖底悄然吐露，一化七影，看似漫不经心，实则封死了你周身退路。', '');
  } else if (e.daoTurnCount % 2 === 0) {
    addLog('【太乙伏魔剑】道渺渺足尖未曾沾地，宽袍在半空中轻轻一荡，七道清冽剑光已如流萤掠水般无声刺至。', '');
  } else {
    addLog('【太乙伏魔剑】她睡眼惺忪地偏了偏头，袖中剑意却随心而动，剑势绵密若云海翻涌，一剑未绝、七影已生。', '');
  }
  if (typeof executeEnemyAttackWithSpec === 'function') {
    executeEnemyAttackWithSpec(e, target, e.attack, null);
  }
  return true;
}

function peiWenxiuTurn(e) {
  e.peiTurnCount = (Number(e.peiTurnCount) || 0) + 1;
  if (e.peiTurnCount <= 2) {
    addLog(`【裴文秀】${e.name}负剑而立，静观你的招式，并未出手。`, '');
    return;
  }
  if (e.peiTurnCount === 3 || !e.peiFirstDone) {
    e.peiFirstDone = true;
    addLog('【一点惊鸿】只见她虚拉弓弦，下一瞬，随着一声长啸，滔天气浪喷薄而出，却又于半空之中凝缩一点，朝你飞掠而来。', 'crit');
    addLog('霎时间，只听天地震荡，山川惊泣。', '');
    peiWenxiuStrike(e, {
      name: '一点惊鸿',
      stat: 'neiLi',
      multiplier: 7,
      hits: 1,
      guaranteed: true,
      damageBonus: 0.35
    });
    return;
  }
  addLog('【莫问三剑】她连刺三剑，招招直指命门，角度之刁钻、剑势之凌厉，生平未见，然而你隐隐能感觉到，这一招尚未完善。', '');
  peiWenxiuStrike(e, {
    name: '莫问三剑',
    stat: 'sword',
    multiplier: 1.25,
    hits: 3
  });
}

function peiWenxiuStrike(e, opts) {
  const initialTarget = pickWeightedTarget((battle.allies || []).filter(f => f && f.hp > 0));
  if (!initialTarget) return;

  const own = fighterAttackValue(e, opts.stat);
  const hitsPer = Math.max(1, Number(opts.hits) || 1);
  const bonus = 1 + (Number(opts.damageBonus) || 0);
  const atkNeiLi = fighterNeiLi(e);
  const atkCon = Number(e.con) || 0;
  const dealMult = Number(e.damageDealtMult) > 0 ? Number(e.damageDealtMult) : 1;

  let remainingHits = hitsPer;
  let cur = initialTarget;

  while (remainingHits > 0 && !battle.over && e.hp > 0) {
    const alive = (battle.allies || []).filter(f => f && f.hp > 0);
    if (!alive.length) break;
    if (!cur || cur.hp <= 0) cur = pickWeightedTarget(alive);
    if (!cur) break;
    const target = cur;
    const who = target.isPlayer ? '你' : target.name;
    const defenderHadEvaBuff = !!target.taiyiEvaBuff;
    const defenderHadYuxuShield = (Number(target.yuxuShield) || 0) > 0;
    const defenderHadLubuJinshen = !!target.lubuJinshen;

    if (!opts.guaranteed && typeof consumeLingxuFirstDodge === 'function' && consumeLingxuFirstDodge(target, e, remainingHits)) {
      return;
    }

    const perHitRaw = calcUnifiedPerSegBase({
      atkNeiLi,
      defNeiLi: fighterNeiLi(target),
      atkCon,
      defCon: Number(target.con) || 0,
      atkMartial: own,
      defMaxMartial: fighterDefenseValue(target),
      multiplier: Number(opts.multiplier) || 1
    });

    const drAmount = fighterDR(target);
    const xiejin = typeof resolveAttackXiejin === 'function' ? resolveAttackXiejin(target, e) : { triggered: false, reduce: 0 };
    const xiejinReduce = xiejin.triggered ? xiejin.reduce : 0;
    const neiMult = typeof getNeiLiDamageMultiplier === 'function' ? getNeiLiDamageMultiplier(e, target) : 1;
    const yiji = typeof resolveAttackYiji === 'function' ? resolveAttackYiji(e, target) : { triggered: false, mult: 1 };
    const zhuxieCut = !!(yiji.triggered && target.zhuXieBiYi);
    const takenMult = typeof getFighterEffectiveDamageTakenMult === 'function'
      ? getFighterEffectiveDamageTakenMult(target)
      : (Number(target.damageTakenMult) > 0 ? Number(target.damageTakenMult) : 1);
    let otherMult = bonus * neiMult * dealMult * takenMult;
    if (yiji.triggered) otherMult *= yiji.mult;
    if (zhuxieCut) otherMult *= 0.5;
    const effectivePool = typeof getFighterEffectiveHpPool === 'function'
      ? getFighterEffectiveHpPool(target)
      : (Math.max(0, Number(target.hp) || 0) + Math.max(0, Number(target.yuxuShield) || 0));

    let hitCount = 0;
    let evadedCount = 0;
    let segmentSum = 0;
    let batchCalc = { finalDmg: 0, drCut: 0, xiejinCut: 0 };

    while (remainingHits > 0) {
      remainingHits--;
      if (!opts.guaranteed) {
        const dodge = resolveAllyDodge(e, target);
        if (dodge.dodged) { evadedCount++; continue; }
      }
      hitCount++;
      segmentSum += perHitRaw;
      batchCalc = calcUnifiedAttackFinalDamage({
        segmentSum,
        drAmount,
        xiejinReduce,
        otherMult
      });
      if (batchCalc.finalDmg >= effectivePool) break;
    }

    if (hitCount <= 0) {
      addLog(`${who}侧身避开了${e.name}的【${opts.name}】。`, 'win');
      if (typeof applyCompleteAttackDefenseReactions === 'function') {
        applyCompleteAttackDefenseReactions({ attacker: e, defender: target, defenderHadEvaBuff, defenderHadYuxuShield, defenderHadLubuJinshen, hitSegments: 0, missSegments: evadedCount, damageApplied: 0 });
      }
      if (evadedCount > 0 && typeof tryPlayerJiusiCounter === 'function') {
        tryPlayerJiusiCounter(e, target, evadedCount);
      }
      break;
    }

    const res = typeof applyUnifiedDamageToSingleTarget === 'function'
      ? applyUnifiedDamageToSingleTarget(target, batchCalc.finalDmg)
      : (() => { target.hp -= batchCalc.finalDmg; const k = target.hp <= 0; if (k) target.hp = 0; return { applied: batchCalc.finalDmg, yuxuAbsorbed: 0, killed: k }; })();

    const notes = [];
    if (hitsPer > 1) notes.push(`${hitCount}段命中`);
    if (opts.guaranteed) notes.push('必定命中');
    if (opts.damageBonus) notes.push(`伤害 +${Math.round(opts.damageBonus * 100)}%`);
    if (evadedCount > 0) notes.push(`${evadedCount}段被闪避`);
    if (yiji.triggered) notes.push(`一击制敌${zhuxieCut ? '（诸邪辟易：受伤 -50%）' : ''} ×${yiji.mult.toFixed(2)}`);
    if (batchCalc.drCut > 0) notes.push(`减伤抵扣 ${fmtNum(Math.round(batchCalc.drCut * 10) / 10)} 点`);
    if (batchCalc.xiejinCut > 0) notes.push(`卸劲归元减免 ${fmtNum(Math.round(batchCalc.xiejinCut * 10) / 10)} 点`);
    if (res.yuxuAbsorbed > 0) notes.push(`先天罡气抵消 ${fmtNum(Math.round(res.yuxuAbsorbed * 10) / 10)} 点`);
    if (res.killed) notes.push(`击倒 ${who}`);
    addLog(`${e.name} 施展【${opts.name}】，对${who}造成 ${fmtNum(Math.round(res.applied * 10) / 10)} 点伤害${notes.length ? `（${notes.join('，')}）` : ''}`, 'dmg');
    shakeCard(target);

    if (typeof applyCompleteAttackDefenseReactions === 'function') {
      applyCompleteAttackDefenseReactions({ attacker: e, defender: target, defenderHadEvaBuff, defenderHadYuxuShield, defenderHadLubuJinshen, hitSegments: hitCount, missSegments: evadedCount, damageApplied: res.applied });
    }

    if (res.killed) {
      addLog(`${who} 倒下了！`, 'dmg');
      cur = null;
    } else if (evadedCount > 0 && typeof tryPlayerJiusiCounter === 'function') {
      tryPlayerJiusiCounter(e, target, evadedCount);
    }
  }
}

/* battle.js 在玩家/同伴攻击后调用 */
function storyBattleAfterAttack(info) {
  if (battle.over || !info || !info.target) return;
  if (battle.storyBattleId === 'peiWenxiu' && info.target.npcId === 'peiWenxiu') {
    if ((Number(info.target.peiTurnCount) || 0) < 3) return;
    if (info.hitSegments > 0 || info.missSegments <= 0) return;
    peiWenxiuCounter(info.attacker);
    return;
  }
  if (battle.storyBattleId === 'xieXiaoju' && info.target.npcId === 'xieXiaoju') {
    if (info.target.hp <= 0 || !info.attacker || info.attacker.hp <= 0) return;
    const dodgedHits = Math.max(0, Math.floor(Number(info.missSegments) || 0));
    if (dodgedHits <= 0) return;
    if (typeof executeEnemyAttackWithSpec === 'function') {
      executeEnemyAttackWithSpec(info.target, info.attacker, info.target.attack, {
        hits: dodgedHits,
        scale: 0.2,
        isCounter: true,
        prefix: '【通明·反击】'
      });
      if (!battle.over && typeof checkBattleEnd === 'function') checkBattleEnd();
    }
  }
}

function peiWenxiuCounter(attacker) {
  const e = (battle.enemies || []).find(f => f && f.npcId === 'peiWenxiu' && f.hp > 0);
  if (!e || !attacker || attacker.hp <= 0 || battle.over) return;
  const who = attacker.isPlayer ? '你' : attacker.name;
  const defenderHadEvaBuff = !!attacker.taiyiEvaBuff;
  const defenderHadYuxuShield = (Number(attacker.yuxuShield) || 0) > 0;
  const defenderHadLubuJinshen = !!attacker.lubuJinshen;
  addLog(`【云斟夕露】以云为盏，与夕作露，她立于实地，足尖却好似在云雾之中翩然起舞，${who}一击未中，反遭其连刺数下。`, 'crit');

  const own = fighterAttackValue(e, 'sword');
  const against = fighterDefenseValue(attacker);
  const perHit = calcUnifiedPerSegBase({
    atkNeiLi: fighterNeiLi(e),
    defNeiLi: fighterNeiLi(attacker),
    atkCon: Number(e.con) || 0,
    defCon: Number(attacker.con) || 0,
    atkMartial: own,
    defMaxMartial: against,
    multiplier: 1.25
  });
  const xiejin = typeof resolveAttackXiejin === 'function' ? resolveAttackXiejin(attacker, e) : { triggered: false, reduce: 0 };
  const neiMult = typeof getNeiLiDamageMultiplier === 'function' ? getNeiLiDamageMultiplier(e, attacker) : 1;
  const yiji = typeof resolveAttackYiji === 'function' ? resolveAttackYiji(e, attacker) : { triggered: false, mult: 1 };
  const zhuxieCut = !!(yiji.triggered && attacker.zhuXieBiYi);
  const takenMult = typeof getFighterEffectiveDamageTakenMult === 'function'
    ? getFighterEffectiveDamageTakenMult(attacker)
    : (Number(attacker.damageTakenMult) > 0 ? Number(attacker.damageTakenMult) : 1);
  let otherMult = neiMult * (Number(e.damageDealtMult) > 0 ? Number(e.damageDealtMult) : 1) * takenMult;
  if (yiji.triggered) otherMult *= yiji.mult;
  if (zhuxieCut) otherMult *= 0.5;
  const calc = calcUnifiedAttackFinalDamage({
    segmentSum: perHit * 3,
    drAmount: fighterDR(attacker),
    xiejinReduce: xiejin.triggered ? xiejin.reduce : 0,
    otherMult
  });

  const res = typeof applyUnifiedDamageToSingleTarget === 'function'
    ? applyUnifiedDamageToSingleTarget(attacker, calc.finalDmg)
    : (() => { attacker.hp -= calc.finalDmg; const k = attacker.hp <= 0; if (k) attacker.hp = 0; return { applied: calc.finalDmg, yuxuAbsorbed: 0, killed: k }; })();
  const notes = ['必定命中', '3段'];
  if (yiji.triggered) notes.push(`一击制敌${zhuxieCut ? '（诸邪辟易：受伤 -50%）' : ''} ×${yiji.mult.toFixed(2)}`);
  if (calc.drCut > 0) notes.push(`减伤抵扣 ${fmtNum(Math.round(calc.drCut * 10) / 10)} 点`);
  if (calc.xiejinCut > 0) notes.push(`卸劲归元减免 ${fmtNum(Math.round(calc.xiejinCut * 10) / 10)} 点`);
  if (res.yuxuAbsorbed > 0) notes.push(`先天罡气抵消 ${fmtNum(Math.round(res.yuxuAbsorbed * 10) / 10)} 点`);
  addLog(`【反击】${e.name} 剑光连闪，对${who}造成 ${fmtNum(Math.round(res.applied * 10) / 10)} 点伤害（${notes.join('，')}）`, 'dmg');
  shakeCard(attacker);
  if (typeof applyCompleteAttackDefenseReactions === 'function') {
    applyCompleteAttackDefenseReactions({ attacker: e, defender: attacker, defenderHadEvaBuff, defenderHadYuxuShield, defenderHadLubuJinshen, hitSegments: 1, missSegments: 0, damageApplied: res.applied });
  }
  if (res.killed) {
    addLog(`${who} 倒下了！`, 'dmg');
  }
  if (!battle.over) checkBattleEnd();
}

/* ================= 京城西巷剧情战：青城弟子 / 青城壮汉 / 道渺渺 ================= */
const WEST_ALLEY_SKILL_DEFS = {
  taiyi: { id: 'taiyi', name: '太乙伏魔剑', type: '剑法', select: '招式' },
  lingxu: { id: 'lingxu', name: '凌虚步', type: '轻功', select: '轻功' },
  yuxu: { id: 'yuxu', name: '玉虚功', type: '内功', select: '内功' }
};

function grantWestAlleySkill(skillId) {
  const def = WEST_ALLEY_SKILL_DEFS[skillId];
  if (!def) return false;
  if (!Array.isArray(player.skills)) player.skills = [];
  const existed = player.skills.some(s => s && s.id === def.id);
  if (!existed) {
    player.skills.push({ id: def.id, name: def.name, type: def.type, level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 });
    if (player.trainingSelections && typeof player.trainingSelections === 'object' && !player.trainingSelections[def.select]) {
      player.trainingSelections[def.select] = def.id;
    }
    addIntel(`你学会了${def.type}【${def.name}】。`, 'good');
  }
  updateAttrUI();
  updateNeiLiDisplays();
  renderSkills();
  updateTrainingUI();
  saveGame();
  return !existed;
}

function completeShishuStage(spared) {
  storyFlags.qingchengShishuDefeated = true;
  storyFlags.shishuSpared = !!spared;
  grantWestAlleySkill('lingxu');
  if (spared) {
    player.bondDaoMiaomiao = (Number(player.bondDaoMiaomiao) || 0) + 20;
    addIntel(`你放过了青城壮汉。（道渺渺羁绊 +20，当前 ${Math.round(player.bondDaoMiaomiao)}）`, 'good');
  }
  updateCapitalNpcs();
  renderIntel();
  saveGame();
}

function makeWestAlleyNpcEnemy(spec) {
  const taiyiLv = Math.max(0, Number(spec.taiyiLevel) || 0);
  const lingxuLv = Math.max(0, Number(spec.lingxuLevel) || 0);
  const yuxuLv = Math.max(0, Number(spec.yuxuLevel) || 0);

  const root = Number(spec.root) || 0;
  const comp = Number(spec.comp) || 0;
  const luck = Number(spec.luck) || 0;
  const neiLi = Number(spec.neiLi) || 0;

  const con = (Number(spec.con) || 0) + yuxuLv * 20;
  const sword = (Number(spec.sword) || 0) + taiyiLv * 15;
  const fist = Number(spec.fist) || 0;
  const blade = Number(spec.blade) || 0;
  const changbing = Number(spec.changbing) || 0;
  const qimen = Number(spec.qimen) || 0;
  const hidden = Number(spec.hidden) || 0;
  const maxMartial = Math.max(fist, blade, sword, changbing, qimen, hidden);

  const speed = (Number(spec.speed) || 0)
    + lingxuLv * 0.07 + (lingxuLv >= 10 ? 0.3 : 0) + (lingxuLv >= 30 ? 1 : 0);
  const accuracy = (Number(spec.accuracy) || 0)
    + taiyiLv * 0.01 + lingxuLv * 0.03 + (yuxuLv >= 100 ? 1 : 0);
  const evasion = (Number(spec.evasion) || 0)
    + lingxuLv * 0.025 + (lingxuLv >= 10 ? 0.15 : 0) + (lingxuLv >= 30 ? 0.35 : 0) + (yuxuLv >= 100 ? 1 : 0);

  const yijiPoints = maxMartial / 10 + taiyiLv + (taiyiLv >= 10 ? 10 : 0) + (taiyiLv >= 35 ? 20 : 0);
  const xushiPoints = comp * 0.5 + lingxuLv + (lingxuLv >= 10 ? 10 : 0) + (lingxuLv >= 30 ? 30 : 0);
  const mianmianPoints = root * 0.5 + yuxuLv;
  const xiejinPoints = neiLi / 100 + yuxuLv;

  const taiyiSt = typeof getTaiyiStats === 'function' ? getTaiyiStats(taiyiLv) : { hits: 7, multiplier: 0.25 };
  const yuxuShieldAmt = typeof getYuxuShieldAmount === 'function' ? getYuxuShieldAmount(neiLi, yuxuLv) : 0;
  const maxHp = Math.round(80 + con * 25);

  return {
    name: spec.name,
    npcId: spec.npcId,
    hp: maxHp,
    maxHp,
    atk: 0,
    speed,
    con,
    neiLi,
    fist,
    blade,
    sword,
    changbing,
    qimen,
    hidden,
    medicine: Number(spec.medicine) || 0,
    poison: Number(spec.poison) || 0,
    accuracy,
    evasion,
    root,
    comp,
    luck,
    yijiPoints,
    xushiPoints,
    mianmianPoints,
    xiejinPoints,
    taiyiLevel: taiyiLv,
    taiyiLayers: Math.max(0, Number(spec.taiyiLayers) || 0),
    taiyiEvaBuff: false,
    taiyiJianqiBuff: false,
    lingxuLevel: lingxuLv,
    lingxuFirstDodge: lingxuLv >= 70,
    lingxuRegenNextAt: 0,
    fengxuLayers: Math.max(0, Number(spec.fengxuLayers) || 0),
    yuxuLevel: yuxuLv,
    yuxuShield: yuxuShieldAmt,
    yuxuMaxShield: yuxuShieldAmt,
    damageDealtMult: yuxuLv >= 100 ? 1.3 : 1,
    damageTakenMult: yuxuLv >= 100 ? 0.8 : 1,
    zhuXieBiYi: !!spec.zhuXieBiYi,
    lastZhuXieAt: 0,
    attack: { name: '太乙伏魔剑', multiplier: taiyiSt.multiplier, hits: taiyiSt.hits, stat: 'sword' },
    skills: [
      `太乙伏魔剑（${levelToChinese(taiyiLv)}重）`,
      `凌虚步（${levelToChinese(lingxuLv)}重）`,
      `玉虚功（${levelToChinese(yuxuLv)}重）`
    ].concat(spec.zhuXieBiYi ? ['诸邪辟易'] : []),
    memory: {},
    confused: false,
    isSpar: true
  };
}

function makeQingchengDiziEnemy() {
  return makeWestAlleyNpcEnemy({
    npcId: 'qingchengDizi',
    name: '青城弟子',
    root: 63, comp: 63, luck: 63, con: 180, neiLi: 2250,
    fist: 135, blade: 135, sword: 135, changbing: 135, qimen: 135, hidden: 135,
    medicine: 180, poison: 90,
    speed: 0.45, accuracy: 0.945, evasion: 0.27,
    taiyiLevel: 12, lingxuLevel: 12, yuxuLevel: 7
  });
}

function makeQingchengZhuanghanEnemy() {
  return makeWestAlleyNpcEnemy({
    npcId: 'qingchengZhuanghan',
    name: '青城壮汉',
    root: 169, comp: 130, luck: 130, con: 1300, neiLi: 9750,
    fist: 325, blade: 325, sword: 325, changbing: 325, qimen: 325, hidden: 325,
    medicine: 715, poison: 260,
    speed: 1.3, accuracy: 1.625, evasion: 0.65,
    taiyiLevel: 17, lingxuLevel: 15, yuxuLevel: 15
  });
}

function makeDaoMiaomiaoEnemy() {
  return makeWestAlleyNpcEnemy({
    npcId: 'daoMiaomiao',
    name: '道渺渺',
    root: 700, comp: 900, luck: 900, con: 7000, neiLi: 90000,
    fist: 1000, blade: 1000, sword: 1000, changbing: 1000, qimen: 1000, hidden: 1000,
    medicine: 3000, poison: 2500,
    speed: 10, accuracy: 2.0, evasion: 2.0,
    taiyiLevel: 75, lingxuLevel: 75, yuxuLevel: 100,
    taiyiLayers: 3, fengxuLayers: 3,
    zhuXieBiYi: true
  });
}

function startWestAlleyStoryBattle(kind) {
  if (battleActive()) {
    showToast('正在战斗中，先分出胜负吧');
    return;
  }
  let enemy = null;
  let introLogs = [];
  if (kind === 'qingchengDizi') {
    enemy = makeQingchengDiziEnemy();
    introLogs = ['【青城弟子】“喂喂喂？！你谁啊！干嘛上来就打？！”'];
  } else if (kind === 'qingchengZhuanghan') {
    enemy = makeQingchengZhuanghanEnemy();
    introLogs = ['【青城壮汉】“废话少说，看拳！”'];
  } else if (kind === 'daoMiaomiao') {
    enemy = makeDaoMiaomiaoEnemy();
    introLogs = [
      { text: '【道渺渺】宽大的道袍无风自动，下摆与袖口仍离地悬空寸许。小女孩懒洋洋地抬了抬眼，宽袖微垂，指尖已并作剑诀。', cls: '' },
      { text: '【道渺渺】“打。”', cls: '' },
      { text: '【诸邪辟易】清气无声荡开，道渺渺周身已凝起 3 层【太乙】与 3 层【冯虚御风】。', cls: 'crit' }
    ];
  }
  if (!enemy) return;

  prepareStoryBattle();
  battle.enemies = sealFighters('enemy', [enemy]);
  battle.allies = buildAllyTeam(null, false);
  battle.storyBattleId = kind;
  battle.whiteRobe = null;
  if (typeof initBattleEvents === 'function') initBattleEvents('');
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';
  introLogs.forEach(entry => {
    if (typeof entry === 'string') addLog(entry, '');
    else addLog(entry.text, entry.cls || '');
  });
  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

/* ================= 京城住处 · 谢小菊战 ================= */
function makeXieXiaojuEnemy() {
  const shanjunLv = 20;
  const xiaozuiLv = 20;
  const yinjianLv = 20;

  const root = 135 + 10; // 饮涧功 10 重额外 +10 根骨 -> 145
  const comp = 150;
  const luck = 100;
  const con = 900 + yinjianLv * 20; // 900 + 400 = 1300
  const neiLi = 3200 + 500; // 饮涧功 10 重额外 +500 内力 -> 3700
  const hpRegen = 150; // 饮涧功 10 重每秒气血恢复 +150

  const blade = 350 + shanjunLv * 20; // 350 + 400 = 750
  const fist = 50;
  const sword = 50;
  const changbing = 50;
  const qimen = 50;
  const hidden = 50;
  const maxMartial = Math.max(fist, blade, sword, changbing, qimen, hidden);

  const speed = 0.35 + xiaozuiLv * 0.09 + 0.25; // 2.40
  const accuracy = 0.9 + shanjunLv * 0.006 + xiaozuiLv * 0.02 + 0.20; // 饮涧功 20 重 +20% 命中 -> 1.62
  const evasion = 0.1 + shanjunLv * 0.006 + 0.20 + xiaozuiLv * 0.02 + 0.20; // 山君/饮涧 20 重各 +20% 闪避 -> 1.02

  const yijiPoints = maxMartial / 10 + shanjunLv * 0.5 + 5 + yinjianLv * 0.5;
  const xushiPoints = comp * 0.5 + shanjunLv * 0.5 + 5 + xiaozuiLv * 0.5 + 10;
  const mianmianPoints = root * 0.5 + xiaozuiLv * 0.5 + 10 + yinjianLv * 1;
  const shenningPoints = luck * 0.5 + 15; // 饮涧功 20 重 +15 神宁气静
  const xiejinPoints = neiLi / 100;

  const shanjunSt = typeof getShanjunStats === 'function' ? getShanjunStats(shanjunLv) : { hits: 3, multiplier: 0.70 };
  const maxHp = Math.round(80 + con * 25);

  return {
    name: '谢小菊',
    npcId: 'xieXiaoju',
    hp: maxHp,
    maxHp,
    hpRegen,
    atk: 0,
    speed,
    con,
    neiLi,
    fist,
    blade,
    sword,
    changbing,
    qimen,
    hidden,
    medicine: 200,
    poison: 0,
    accuracy,
    evasion,
    root,
    comp,
    luck,
    yijiPoints,
    xushiPoints,
    mianmianPoints,
    shenningPoints,
    xiejinPoints,
    shanjunLevel: shanjunLv,
    shanjunLayers: 0,
    shanjunFirstCastUsed: false,
    shanjunFirstGainUsed: false,
    xiaozuiLevel: xiaozuiLv,
    yinjianLevel: yinjianLv,
    xiePigWasteTurn: false,
    attack: { name: '山君啸月', multiplier: shanjunSt.multiplier, hits: shanjunSt.hits, stat: 'blade' },
    skills: [
      `山君啸月（${levelToChinese(shanjunLv)}重）`,
      `笑醉九溪（${levelToChinese(xiaozuiLv)}重）`,
      `饮涧功（${levelToChinese(yinjianLv)}重）`,
      '通明'
    ],
    memory: {},
    confused: false,
    isSpar: true
  };
}

function startXieXiaojuBattle(preempt) {
  if (battleActive()) {
    showToast('正在战斗中，先分出胜负吧');
    return;
  }
  const enemy = makeXieXiaojuEnemy();
  enemy.xiePigWasteTurn = !!preempt;
  storyFlags.xieXiaojuPreempt = !!preempt;

  prepareStoryBattle();
  battle.enemies = sealFighters('enemy', [enemy]);
  battle.allies = buildAllyTeam(null, false);
  battle.storyBattleId = 'xieXiaoju';
  battle.whiteRobe = null;
  if (typeof initBattleEvents === 'function') initBattleEvents('');
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';
  addLog(preempt ? '【先手必胜】你猛然发难，谢小菊还在朝身后张望！' : '【谢小菊】“可恶，那我就不客气了！”', '');
  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

let storyBattleEndTimer = null;

function clearStoryBattleEndTimer() {
  if (storyBattleEndTimer) {
    clearTimeout(storyBattleEndTimer);
    storyBattleEndTimer = null;
  }
}

function completeStoryBattleEnd(id, result) {
  clearStoryBattleEndTimer();
  const wasForfeited = !!battle.forfeited;
  battle.storyBattleId = '';
  const whiteRobeWin = id === 'whiteRobe' && result === 'win';
  battle.whiteRobe = null;
  pauseBattle();
  battle.enemies = [];
  battle.allies = [];
  battle.over = false;
  battle.forfeited = false;
  battle.pausedAt = 0;
  battle.sparNpcId = '';
  battle.dreamId = '';
  battle.lastWeirdPoisonAt = 0;
  battle.pozhan = 0;
  player.hp = player.maxHp;
  renderBattleIdle();
  switchTab('main');
  if (id === 'peiWenxiu') {
    storyFlags.peiSparDone = true;
    showDialogNode(result === 'win' ? 'peiSparWin' : 'peiSparLose');
  } else if (id === 'qingchengDizi') {
    showDialogNode(result === 'win' ? 'qingchengDiziWin' : 'qingchengDiziLose');
  } else if (id === 'qingchengZhuanghan') {
    if (result === 'win') {
      showDialogNode('shishuWin');
    } else {
      showDialogNode('shishuLose');
    }
  } else if (id === 'daoMiaomiao') {
    storyFlags.daoMiaomiaoFought = true;
    if (result === 'win') {
      storyFlags.daoMiaomiaoDefeated = true;
      showDialogNode(!storyFlags.yuxuObtained ? 'laoShishuWin' : 'laoShishuWinRepeat');
    } else if (!wasForfeited && !storyFlags.yuxuObtained) {
      showDialogNode('laoShishuLoseFirst');
    } else {
      showDialogNode('laoShishuLoseRepeat');
    }
    updateCapitalNpcs();
  } else if (id === 'xieXiaoju') {
    if (result === 'win') {
      showDialogNode('xieXiaojuWin');
    } else {
      showDialogNode('end');
      showToast('你输啦，回去再练练吧~');
    }
  } else if (whiteRobeWin) {
    showDialogNode('baiYiVictory');
  } else {
    storyFlags.whiteRobeRetryReady = true;
    showDialogNode('end');
    addIntel('不敌白衣怪人围攻，你暂时退回屋中调息，门外白衣怪人仍虎视眈眈。', 'bad');
    showToast(wasForfeited ? '暂避锋芒，可点击【白衣怪人】再次迎战' : '你战败了，可点击住处的【白衣怪人】重新迎战');
  }
  saveGame();
}

/* battle.js 在胜/负结算后调用，自动从战斗界面返回剧情 */
function handleStoryBattleEnd(result) {
  const id = battle.storyBattleId;
  if (!id) return;
  if (!battle.forfeited && ((id === 'peiWenxiu' && result === 'lose') || (id === 'xieXiaoju' && result === 'win'))) {
    if (storyBattleEndTimer) return;
    addLog(id === 'xieXiaoju' ? '2 秒后将进入剧情……' : '2 秒后将自动返回剧情界面……', '');
    updateBattleUI();
    storyBattleEndTimer = setTimeout(() => {
      storyBattleEndTimer = null;
      if (battle.storyBattleId !== id) return;
      completeStoryBattleEnd(id, result);
    }, 2000);
    return;
  }
  completeStoryBattleEnd(id, result);
}

/* ================= 京城西巷 · 武馆 ================= */
const WUGUAN_DISCIPLE_CD_MS = 10 * 60 * 1000;
const WUGUAN_STUDY_DURATION_MS = 2 * 60 * 1000;
const WUGUAN_STUDY_CD_MS = 15 * 60 * 1000;
const WUGUAN_STUDY_GAIN = 10;
const WUGUAN_DISCIPLE_SPAR_EXP_BASE = 1650 * 2; // 赵大夫切磋经验(1650)的200%

/* 敌人专用武功：无特效、无突破收益；仅提供每重基础属性加成，招式另带固定伤害倍率与段数；
   敌人专用内功每重不增加内力增速，而是固定增加内力属性。整体强弱严格弱于赵家村玩家武功。 */
const WUGUAN_ENEMY_SKILLS = [
  { id: 'xunfengGun',     name: '行者棒法',   type: '招式（棍法长兵）', stat: 'changbing', perLevel: 2,     multiplier: 0.08, hits: 2 },
  { id: 'cuqianYinggong', name: '粗浅硬功',   type: '外功',             stat: 'con',       perLevel: 1.5 },
  { id: 'shunfengBu',     name: '顺风步',     type: '轻功',             speedPer: 0.015, accPer: 0.005, evaPer: 0.006 },
  { id: 'cuqianTuna',     name: '粗浅吐纳术', type: '内功',             stat: 'neiLi',     perLevel: 2.5 }
];

const WUGUAN_MASTER_TAUNTS = [
  '“哟呵，就这两下子还学人家踢馆，少看点小说吧。”',
  '“哈欠——打得我都困了，去去去，再回去练练吧你。”',
  '“就这？”'
];

function defaultWuguanState() {
  return {
    discipleWins: 0,
    discipleCdAt: 0,
    discipleLevels: { xunfengGun: 1, cuqianYinggong: 1, shunfengBu: 1, cuqianTuna: 1 },
    masterDefeated: false,
    longjinGifted: false,
    studyCdAt: 0,
    study: { active: false, weaponKey: '', progressMs: 0, lastTickAt: 0 }
  };
}

function ensureWuguanState() {
  if (!player.wuguan || typeof player.wuguan !== 'object') {
    player.wuguan = defaultWuguanState();
  }
  const wg = player.wuguan;
  wg.discipleWins = Math.max(0, Math.floor(Number(wg.discipleWins) || 0));
  wg.discipleCdAt = Number.isFinite(Number(wg.discipleCdAt)) && Number(wg.discipleCdAt) > 0 ? Number(wg.discipleCdAt) : 0;
  if (!wg.discipleLevels || typeof wg.discipleLevels !== 'object') wg.discipleLevels = {};
  WUGUAN_ENEMY_SKILLS.forEach(sk => {
    const lv = Math.floor(Number(wg.discipleLevels[sk.id]) || 0);
    wg.discipleLevels[sk.id] = lv >= 1 ? lv : 1;
  });
  wg.masterDefeated = !!wg.masterDefeated;
  wg.longjinGifted = !!wg.longjinGifted;
  wg.studyCdAt = Number.isFinite(Number(wg.studyCdAt)) && Number(wg.studyCdAt) > 0 ? Number(wg.studyCdAt) : 0;
  if (!wg.study || typeof wg.study !== 'object') {
    wg.study = { active: false, weaponKey: '', progressMs: 0, lastTickAt: 0 };
  }
  wg.study.active = !!wg.study.active;
  wg.study.weaponKey = typeof wg.study.weaponKey === 'string' && MARTIAL_KEYS.includes(wg.study.weaponKey) ? wg.study.weaponKey : '';
  wg.study.progressMs = Math.max(0, Number(wg.study.progressMs) || 0);
  wg.study.lastTickAt = Math.max(0, Number(wg.study.lastTickAt) || 0);
  if (!wg.study.weaponKey) wg.study.active = false;
  return wg;
}

function getWuguanDiscipleCdLeft() {
  const wg = ensureWuguanState();
  return Math.max(0, (Number(wg.discipleCdAt) || 0) - Date.now());
}

function getWuguanStudyCdLeft() {
  const wg = ensureWuguanState();
  return Math.max(0, (Number(wg.studyCdAt) || 0) - Date.now());
}

/* 武馆弟子初始（全一重）按入梦《超大型白衣怪人》40% 数值，不附带任何特质；后续按敌人专用武功重数成长 */
function getWuguanDiscipleStats() {
  const wg = ensureWuguanState();
  const lv = wg.discipleLevels;
  const over100 = n => (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(n) : 1);
  const lvGun = Math.max(1, Number(lv.xunfengGun) || 1);
  const lvYing = Math.max(1, Number(lv.cuqianYinggong) || 1);
  const lvBu = Math.max(1, Number(lv.shunfengBu) || 1);
  const lvTuna = Math.max(1, Number(lv.cuqianTuna) || 1);
  const gGun = Math.max(0, lvGun - 1) * over100(lvGun);
  const gYing = Math.max(0, lvYing - 1) * over100(lvYing);
  const gBu = Math.max(0, lvBu - 1) * over100(lvBu);
  const gTuna = Math.max(0, lvTuna - 1) * over100(lvTuna);

  return {
    con: 126 + gYing * 1.5,
    neiLi: 320 + gTuna * 2.5,
    root: 36,
    comp: 36,
    luck: 36,
    fist: 0,
    blade: 0,
    sword: 0,
    changbing: 252 + gGun * 2,
    qimen: 0,
    hidden: 0,
    medicine: 0,
    speed: 0.6 + gBu * 0.015,
    accuracy: 0.7 + gBu * 0.005,
    evasion: 0.24 + gBu * 0.006,
    flatDR: 120,
    bonusDR: 120,
    levels: Object.assign({}, lv)
  };
}

function makeWuguanDiscipleEnemy() {
  const st = getWuguanDiscipleStats();
  const maxHp = Math.round(80 + st.con * 25);
  return {
    name: '武馆弟子',
    npcId: 'wuguanDisciple',
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: st.speed,
    con: st.con,
    neiLi: st.neiLi,
    root: st.root,
    comp: st.comp,
    luck: st.luck,
    fist: st.fist,
    blade: st.blade,
    sword: st.sword,
    changbing: st.changbing,
    qimen: st.qimen,
    hidden: st.hidden,
    medicine: st.medicine,
    accuracy: st.accuracy,
    evasion: st.evasion,
    flatDR: st.flatDR,
    bonusDR: st.bonusDR,
    attack: { name: '行者棒法', multiplier: 0.08, hits: 2, stat: 'changbing' },
    skills: WUGUAN_ENEMY_SKILLS.map(sk => `${sk.name}（${levelToChinese(st.levels[sk.id])}重）`),
    memory: {},
    confused: false,
    isSpar: true
  };
}

/* 武馆馆主：强度为武馆弟子的 250%，同样不附加特质 */
function makeWuguanMasterEnemy() {
  const d = getWuguanDiscipleStats();
  const scale = 2.5;
  const con = d.con * scale;
  const maxHp = Math.round(80 + con * 25);
  return {
    name: '武馆馆主',
    npcId: 'wuguanMaster',
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: d.speed * scale,
    con,
    neiLi: d.neiLi * scale,
    root: d.root * scale,
    comp: d.comp * scale,
    luck: d.luck * scale,
    fist: d.fist * scale,
    blade: d.blade * scale,
    sword: d.sword * scale,
    changbing: d.changbing * scale,
    qimen: d.qimen * scale,
    hidden: d.hidden * scale,
    medicine: d.medicine * scale,
    accuracy: d.accuracy * scale,
    evasion: d.evasion * scale,
    flatDR: d.flatDR * scale,
    bonusDR: d.bonusDR * scale,
    attack: { name: '行者棒法', multiplier: 0.08, hits: 2, stat: 'changbing' },
    skills: WUGUAN_ENEMY_SKILLS.map(sk => `${sk.name}（馆主火候）`),
    memory: {},
    confused: false,
    isSpar: true
  };
}

function getWuguanDiscipleExpGain(wins = ensureWuguanState().discipleWins) {
  return Math.round(WUGUAN_DISCIPLE_SPAR_EXP_BASE * (1 + 0.05 * Math.max(0, Math.floor(Number(wins) || 0))));
}

function startWuguanBattle(kind) {
  if (!player.surname || !storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone) return;
  const wg = ensureWuguanState();
  if (kind === 'master' && wg.masterDefeated) {
    handleWuguanMasterClick();
    return;
  }
  if (battleActive()) {
    showToast('正在战斗中，先分出胜负吧');
    return;
  }
  if (kind === 'disciple') {
    const cdLeft = getWuguanDiscipleCdLeft();
    if (cdLeft > 0) {
      const cdText = typeof fmtDurationCN === 'function' ? fmtDurationCN(Math.ceil(cdLeft / 1000)) : `${Math.ceil(cdLeft / 1000)}秒`;
      showToast(`武馆弟子正在调息，还需 ${cdText}`);
      return;
    }
  }

  closeWuguanModal();
  if (typeof capturePreBattleAction === 'function') capturePreBattleAction();
  cancelFishing();
  stopTraining();
  if (typeof stopPainting === 'function') stopPainting(true);
  cancelWuguanStudy(false, true);
  stopBattleEngine();
  battleRunning = false;

  player.maxHp = getMaxHp();
  player.hp = player.maxHp;
  const enemy = kind === 'master' ? makeWuguanMasterEnemy() : makeWuguanDiscipleEnemy();
  battle.enemies = sealFighters('enemy', [enemy]);
  battle.allies = buildAllyTeam(null, false);
  battle.over = false;
  battle.logs = [];
  battle.keepLogs = false;
  battle.pozhan = 0;
  const nowClk = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  battle.lastPozhanAt = nowClk;
  battle.jiumaiNextAt = nowClk + JIUMAI_DECAY_MS;
  battle.daxueNextAt = nowClk + (typeof DAXUE_DECAY_MS === 'number' ? DAXUE_DECAY_MS : 2000);
  battle.lastWeirdPoisonAt = 0;
  battle.sparNpcId = '';
  battle.dreamId = '';
  battle.storyBattleId = '';
  battle.wuguanKind = kind;
  battle.whiteRobe = null;
  battle.forfeited = false;
  if (typeof initBattleEvents === 'function') initBattleEvents('');
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';

  addLog(kind === 'master'
    ? '【踢馆】武馆馆主把茶盏往石桌上一搁，叹了口气：“现在的小年轻真是，连西巷馆主都要欺负......”'
    : '【对练】武馆弟子抱了抱拳，横棍当胸：“请指教！”', '');

  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

function handleWuguanBattleEnd(kind, outcome) {
  const wg = ensureWuguanState();
  if (kind === 'disciple') {
    if (outcome === 'win') {
      const expGain = getWuguanDiscipleExpGain(wg.discipleWins);
      wg.discipleWins += 1;
      wg.discipleCdAt = Date.now() + WUGUAN_DISCIPLE_CD_MS;

      const trainingSkills = typeof getActiveTrainingSkills === 'function' ? getActiveTrainingSkills() : [];
      const skillGains = trainingSkills.map(skill => ({ skill, exp: calcSparSkillExp(expGain, skill) }));
      skillGains.forEach(({ skill, exp }) => addSkillExp(skill, exp));
      if (skillGains.length) {
        addLog(`对练所得：${skillGains.map(({ skill, exp }) => `${skill.name} +${exp}`).join('，')}`, 'win');
        addIntel(`与武馆弟子对练获胜，${skillGains.map(({ skill, exp }) => `【${skill.name}】+${exp}经验`).join('、')}。`, 'good');
      } else {
        addLog('对练所得：当前没有正在修炼的武功，经验散于无形。', '');
        addIntel('与武馆弟子对练获胜，但你并无正在修炼的武功，未得经验。', '');
      }

      const pool = WUGUAN_ENEMY_SKILLS.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      const boostCount = Math.random() < 0.5 ? 1 : 2;
      const picked = pool.slice(0, boostCount);
      const upgrades = [];
      picked.forEach(sk => {
        wg.discipleLevels[sk.id] = Math.max(1, (Number(wg.discipleLevels[sk.id]) || 1)) + 1;
        upgrades.push(`${sk.name}至${levelToChinese(wg.discipleLevels[sk.id])}重`);
      });
      if (upgrades.length) {
        addLog(`武馆弟子课后加紧操练：${upgrades.join('、')}。`, 'crit');
        addIntel(`武馆弟子吸取对练教训，修炼精进：${upgrades.join('、')}。`, '');
      }
      renderSkills();
      renderIntel();
      updateWuguanUI();
      saveGame();
      if (!isBattleTabVisible()) showToast('与武馆弟子对练获胜');
      return;
    }
    addLog(outcome === 'forfeit'
      ? '你收棍退步，暂且歇手。（对练未分胜负，不进入冷却）'
      : '你招架不及被武馆弟子逼退。（对练失败不进入冷却）', '');
    if (outcome === 'forfeit') addIntel('你放弃了与武馆弟子的对练。', '');
    if (!isBattleTabVisible()) showToast(outcome === 'forfeit' ? '已中止与武馆弟子对练' : '你败给了武馆弟子');
    return;
  }

  if (kind === 'master') {
    if (outcome === 'win') {
      wg.masterDefeated = true;
      player.root = (Number(player.root) || 0) + 5;
      player.comp = (Number(player.comp) || 0) + 5;
      player.luck = (Number(player.luck) || 0) + 5;

      const beatText = '你把馆主按在茶桌底下对着他油光澄亮的脑门哐哐猛捶，发出DuangDuang的声音，打得他眼冒金星，尿都出来了。\n“错了错了，小祖宗，饶了我吧！”\n他一把鼻涕一把泪地抱住你的大腿，毫无骨气地求饶道。\n你最终决定得饶人处且饶人，放他一马。\n——主要是他现在的样子太恶心了.....';
      addLog(beatText, 'win');
      addLog('你揍了一顿馆主后感觉神清气爽！根骨+5、悟性+5、定力+5。', 'win');
      addIntel(`${beatText} 你揍了一顿馆主后感觉神清气爽，根骨+5、悟性+5、定力+5。`, 'good');
      updateAttrUI();
      renderIntel();
      updateWuguanUI();
      saveGame();
      showToastSequence(['你揍了一顿馆主后感觉神清气爽', '根骨+5、悟性+5、定力+5']);
      return;
    }

    const taunt = WUGUAN_MASTER_TAUNTS[Math.floor(Math.random() * WUGUAN_MASTER_TAUNTS.length)];
    addLog(taunt, 'dmg');
    addIntel(taunt, '');
    renderIntel();
    showToast(taunt, 2600);
  }
}

function grantWuguanLongjinSkill() {
  const wg = ensureWuguanState();
  if (!Array.isArray(player.skills)) player.skills = [];
  const existed = player.skills.some(s => s && s.id === 'longjin');
  if (!existed) {
    player.skills.push({
      id: 'longjin',
      name: '龙筋虎骨功',
      type: '外功',
      level: 1,
      exp: 0,
      jianweizhizhuBase: 0,
      studyMinutes: 0
    });
    if (player.trainingSelections && typeof player.trainingSelections === 'object' && !player.trainingSelections['外功']) {
      player.trainingSelections['外功'] = 'longjin';
    }
  }
  wg.longjinGifted = true;
  addIntel('学会了《龙筋虎骨功》！', 'good');
  updateAttrUI();
  renderSkills();
  updateTrainingUI();
  updateWuguanUI();
  saveGame();
  showToast('学会了《龙筋虎骨功》');
}

function handleWuguanMasterClick() {
  const wg = ensureWuguanState();
  if (wg.longjinGifted) return;
  if (!wg.masterDefeated) {
    startWuguanBattle('master');
    return;
  }
  closeWuguanModal();
  showDialogNode('wuguanMasterMercy');
}

function isWuguanStudyActive() {
  const wg = ensureWuguanState();
  return !!(wg.study && wg.study.active && wg.study.weaponKey);
}

function getWuguanStudyStatusText() {
  const wg = ensureWuguanState();
  if (!wg.study || !wg.study.active || !wg.study.weaponKey) return '';
  const label = (typeof MARTIAL_LABELS === 'object' && MARTIAL_LABELS[wg.study.weaponKey]) || wg.study.weaponKey;
  const pct = Math.min(99, Math.floor((wg.study.progressMs / WUGUAN_STUDY_DURATION_MS) * 100));
  const leftSec = Math.max(1, Math.ceil((WUGUAN_STUDY_DURATION_MS - wg.study.progressMs) / 1000));
  const leftText = typeof fmtDurationCN === 'function' ? fmtDurationCN(leftSec) : `${leftSec} 秒`;
  return `正在武馆研习【${label}】｜进度 ${pct}%（约剩 ${leftText}）`;
}

let preWuguanStudyAction = null;

function capturePreWuguanStudyAction() {
  preWuguanStudyAction = {
    trainingActivity: player.trainingActivity || '',
    fishingActive: !!(typeof fishing === 'object' && (fishing.running || fishing.nextStartAt)),
    paintingActive: !!(typeof isPaintingActive === 'function' && isPaintingActive())
  };
}

function restorePreWuguanStudyAction() {
  const pre = preWuguanStudyAction;
  preWuguanStudyAction = null;
  if (!pre) return;
  if (typeof battleActive === 'function' && battleActive()) return;
  /* 若此时玩家已手动开始其他行动，不要覆盖 */
  if (player.trainingActivity || (typeof fishing === 'object' && fishing.running) || (typeof isPaintingActive === 'function' && isPaintingActive())) return;
  if (pre.trainingActivity && typeof TRAINING_ACTIVITY === 'object' && TRAINING_ACTIVITY[pre.trainingActivity] && typeof startTraining === 'function') {
    startTraining(pre.trainingActivity);
  } else if (pre.paintingActive && typeof startPainting === 'function') {
    startPainting(true);
  }
  if (pre.fishingActive && (storyFlags.fishingUnlocked || storyFlags.arrivedCapital) && typeof fishing === 'object' && !fishing.running && typeof startFishing === 'function') {
    startFishing();
  }
}

function cancelWuguanStudy(showMsg = false, silent = false) {
  const wg = ensureWuguanState();
  if (!wg.study.active) {
    preWuguanStudyAction = null;
    return false;
  }
  preWuguanStudyAction = null;
  wg.study.active = false;
  wg.study.weaponKey = '';
  wg.study.progressMs = 0;
  wg.study.lastTickAt = 0;
  updateWuguanUI();
  updateTrainingUI();
  if (showMsg && !silent) {
    showToast('兵器研习已取消，本次未进入冷却');
  }
  return true;
}

function startWuguanStudy(weaponKey) {
  if (!player.surname || !storyFlags.arrivedCapital || !storyFlags.capitalPeiTalkDone) return false;
  if (!MARTIAL_KEYS.includes(weaponKey)) return false;
  if (battleActive()) {
    showToast('战斗中无法研习兵器');
    return false;
  }
  const cdLeft = getWuguanStudyCdLeft();
  if (cdLeft > 0) {
    const cdText = typeof fmtDurationCN === 'function' ? fmtDurationCN(Math.ceil(cdLeft / 1000)) : `${Math.ceil(cdLeft / 1000)}秒`;
    showToast(`研习兵器冷却中，还需 ${cdText}`);
    return false;
  }

  capturePreWuguanStudyAction();
  stopTraining();
  if (typeof stopPainting === 'function') stopPainting(true);
  cancelFishing();

  const wg = ensureWuguanState();
  wg.study = {
    active: true,
    weaponKey,
    progressMs: 0,
    lastTickAt: typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now()
  };

  closeWuguanModal();
  updateWuguanUI();
  updateTrainingUI();
  saveGame();

  const label = MARTIAL_LABELS[weaponKey] || weaponKey;
  showToast(`开始在武馆研习【${label}】，需时 2 分钟`);
  return true;
}

function wuguanStudyTick() {
  if (!player.surname) return;
  const wg = ensureWuguanState();
  if (!wg.study.active || !wg.study.weaponKey) return;
  const now = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  if (!wg.study.lastTickAt) {
    wg.study.lastTickAt = now;
    return;
  }
  const dt = Math.max(0, now - wg.study.lastTickAt);
  wg.study.lastTickAt = now;
  if (dt <= 0) return;

  wg.study.progressMs += dt;
  if (wg.study.progressMs >= WUGUAN_STUDY_DURATION_MS) {
    const key = wg.study.weaponKey;
    wg.study = { active: false, weaponKey: '', progressMs: 0, lastTickAt: 0 };
    wg.studyCdAt = Date.now() + WUGUAN_STUDY_CD_MS;
    player[key] = (Number(player[key]) || 0) + WUGUAN_STUDY_GAIN;
    const label = MARTIAL_LABELS[key] || key;
    const msg = `在武馆研习【${label}】有得，${label} +${WUGUAN_STUDY_GAIN}`;
    addIntel(`${msg}。`, 'good');
    updateAttrUI();
    renderSkills();
    restorePreWuguanStudyAction();
    updateTrainingUI();
    updateWuguanUI();
    saveGame();
    showToast(msg);
    return;
  }
  updateWuguanUI();
}

function toggleWuguanWeaponPicker() {
  const picker = $('wuguanWeaponPicker');
  if (!picker) return;
  if (isWuguanStudyActive()) {
    showToast('当前正在研习兵器，若想更换请先在西巷中止研习');
    return;
  }
  const cdLeft = getWuguanStudyCdLeft();
  if (cdLeft > 0) {
    const cdText = typeof fmtDurationCN === 'function' ? fmtDurationCN(Math.ceil(cdLeft / 1000)) : `${Math.ceil(cdLeft / 1000)}秒`;
    showToast(`研习兵器冷却中，还需 ${cdText}`);
    return;
  }
  const show = picker.style.display === 'none';
  picker.style.display = show ? '' : 'none';
}

function updateWuguanUI() {
  const wg = ensureWuguanState();
  const barWrap = $('wuguanStudyBarWrap');
  if (barWrap) {
    const showBar = !!(storyFlags.arrivedCapital && storyFlags.capitalPeiTalkDone && wg.study.active && wg.study.weaponKey);
    barWrap.style.display = showBar ? '' : 'none';
    if (showBar) {
      const label = MARTIAL_LABELS[wg.study.weaponKey] || wg.study.weaponKey;
      const pct = Math.min(100, Math.max(0, (wg.study.progressMs / WUGUAN_STUDY_DURATION_MS) * 100));
      const leftSec = Math.max(1, Math.ceil((WUGUAN_STUDY_DURATION_MS - wg.study.progressMs) / 1000));
      const leftText = typeof fmtDurationCN === 'function' ? fmtDurationCN(leftSec) : `${leftSec} 秒`;
      const txtEl = $('wuguanStudyText');
      if (txtEl) txtEl.textContent = `正在研习【${label}】 · ${Math.floor(pct)}%（约剩 ${leftText}）`;
      const fillEl = $('wuguanStudyFill');
      if (fillEl) fillEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  const mBtn = $('wuguanMasterBtn');
  if (mBtn) mBtn.style.display = wg.longjinGifted ? 'none' : '';

  const modal = $('wuguanModal');
  if (!modal || !modal.classList.contains('show')) return;

  const expNext = getWuguanDiscipleExpGain(wg.discipleWins);
  const statusEl = $('wuguanModalStatus');
  if (statusEl) {
    statusEl.textContent = `已胜武馆弟子 ${wg.discipleWins} 次（下次获胜基础经验：${expNext}，将按修炼效率结算给当前选修武功）。`;
  }

  const dCd = getWuguanDiscipleCdLeft();
  const dMeta = $('wuguanDiscipleMeta');
  if (dMeta) {
    if (dCd > 0) {
      const t = typeof fmtDurationCN === 'function' ? fmtDurationCN(Math.ceil(dCd / 1000)) : `${Math.ceil(dCd / 1000)}秒`;
      dMeta.textContent = `冷却中：还剩 ${t}`;
    } else {
      dMeta.textContent = '冷却：就绪（冷却 10 分钟，胜后弟子会变强）';
    }
  }

  const sCd = getWuguanStudyCdLeft();
  const sMeta = $('wuguanStudyMeta');
  if (sMeta) {
    if (wg.study.active) {
      const label = MARTIAL_LABELS[wg.study.weaponKey] || wg.study.weaponKey;
      const leftSec = Math.max(1, Math.ceil((WUGUAN_STUDY_DURATION_MS - wg.study.progressMs) / 1000));
      const t = typeof fmtDurationCN === 'function' ? fmtDurationCN(leftSec) : `${leftSec}秒`;
      sMeta.textContent = `正在研习【${label}】，约剩 ${t}`;
    } else if (sCd > 0) {
      const t = typeof fmtDurationCN === 'function' ? fmtDurationCN(Math.ceil(sCd / 1000)) : `${Math.ceil(sCd / 1000)}秒`;
      sMeta.textContent = `冷却中：还剩 ${t}`;
    } else {
      sMeta.textContent = '耗时 2 分钟 · 自选一门武学 +10 · 冷却 15 分钟';
    }
  }

  const mTitle = $('wuguanMasterTitle');
  const mMeta = $('wuguanMasterMeta');
  if (mTitle) mTitle.textContent = '踢馆';
  if (mMeta) {
    if (!wg.masterDefeated) {
      mMeta.textContent = '挑战武馆馆主（实力为弟子的 250%）';
    } else {
      mMeta.textContent = '再次前往踢馆';
    }
  }
}

function openWuguanModal() {
  const modal = $('wuguanModal');
  if (!modal) return;
  const picker = $('wuguanWeaponPicker');
  if (picker) picker.style.display = 'none';
  const grid = $('wuguanWeaponGrid');
  if (grid && !grid.dataset.built) {
    grid.innerHTML = MARTIAL_KEYS.map(k =>
      `<button type="button" class="wuguan-weapon-btn" data-wg-weapon="${k}">${escapeHtml(MARTIAL_LABELS[k])}</button>`
    ).join('');
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-wg-weapon]');
      if (!btn) return;
      startWuguanStudy(btn.dataset.wgWeapon);
    });
    grid.dataset.built = '1';
  }
  modal.classList.add('show');
  updateWuguanUI();
}

function closeWuguanModal() {
  const modal = $('wuguanModal');
  if (modal) modal.classList.remove('show');
}

function getBondBestMartial(charId = 'xiaPuying') {
  const cid = isBondCharId(charId) ? charId : 'xiaPuying';
  const def = getBondCharDef(cid);
  const ex = getBondExtraMartialStats(cid);
  const values = {
    fist: (Number(def.fist) || 0) + ex.fist,
    blade: getBondBlade(cid),
    sword: (Number(def.sword) || 0) + ex.sword,
    changbing: (Number(def.changbing) || 0) + ex.changbing,
    qimen: (Number(def.qimen) || 0) + ex.qimen,
    hidden: getBondHidden(cid) + ex.hidden
  };
  let key = def.defaultAttackSkillId === 'shanjun' ? 'blade' : 'hidden';
  const keys = typeof MARTIAL_KEYS !== 'undefined' ? MARTIAL_KEYS : ['fist', 'blade', 'sword', 'changbing', 'qimen', 'hidden'];
  const labels = typeof MARTIAL_LABELS !== 'undefined' ? MARTIAL_LABELS : { fist: '拳掌', blade: '刀法', sword: '剑法', changbing: '长兵', qimen: '奇门', hidden: '暗器' };
  for (const k of keys) {
    if (values[k] > values[key]) key = k;
  }
  return { key, label: labels[key] || key, value: values[key] };
}

/* 计算羁绊角色通过武功获得的属性加成（不吃玩家见微知著倍率；每 10 羁绊提升 0.5% 每重武功收益；青鸢/飞石破/淬火呼吸法在各自专用 getter 中统一计算，此处跳过以免重复） */
function getBondExtraMartialStats(charId = 'xiaPuying') {
  const b = ensureBondChar(charId);
  const baseMult = getBondPerLayerMult(charId);
  const mg = b.martialGrowth || {};
  const extra = {
    fist: Number(mg.fist) || 0,
    sword: Number(mg.sword) || 0,
    blade: Number(mg.blade) || 0,
    changbing: Number(mg.changbing) || 0,
    qimen: Number(mg.qimen) || 0,
    hidden: 0,
    neili: 0, con: 0, root: 0, comp: 0, luck: 0, speed: 0, accuracy: 0, evasion: 0, conMult: 1,
    medicine: 0, hpRegen: 0, bonusDR: 0, yijiPoints: 0, xushiPoints: 0, mianmianPoints: 0, shenningPoints: 0, xiejinPoints: 0
  };
  const mine = Array.isArray(player.skills) ? player.skills : [];

  Object.keys(b.levels).forEach(id => {
    if (id === 'qingyuan' || id === 'feishipo' || id === 'tanafa') return;
    const lv = Math.floor(Number(b.levels[id]) || 0);
    if (lv <= 0) return;
    const m = baseMult * (typeof getSkillOver100LayerMult === 'function' ? getSkillOver100LayerMult(lv) : 1);

    if (id === 'zhenshan') {
      extra.fist += lv * 3 * m + (lv >= 100 ? 1000 : 0);
      if (typeof getWangbaConBonus === 'function') extra.con += getWangbaConBonus(lv);
      if (typeof getWangbaRootBonus === 'function') extra.root += getWangbaRootBonus(lv);
      return;
    }
    if (id === 'jiusi') {
      extra.sword += lv * 3 * m + (lv >= 5 ? 10 : 0) + (lv >= 10 ? 20 : 0) + (lv >= 50 ? 120 : 0) + (lv >= 100 ? 1000 : 0);
      if (typeof getJiusiCompBonus === 'function') extra.comp += getJiusiCompBonus(lv);
      if (typeof getJiusiNeiLiBonus === 'function') extra.neili += getJiusiNeiLiBonus(lv);
      if (typeof getJiusiShenningBonus === 'function') extra.shenningPoints += getJiusiShenningBonus(lv);
      return;
    }
    if (id === 'paodingDao') {
      extra.blade += lv * 3 * m + (lv >= 5 ? 15 : 0) + (lv >= 50 ? 50 : 0) + (lv >= 100 ? 1000 : 0);
      if (typeof getPaodingDaoConBonus === 'function') extra.con += getPaodingDaoConBonus(lv);
      if (typeof getPaodingDaoCompBonus === 'function') extra.comp += getPaodingDaoCompBonus(lv);
      if (typeof getPaodingDaoSpeedBonus === 'function') extra.speed += getPaodingDaoSpeedBonus(lv);
      return;
    }
    if (id === 'taiyi') {
      extra.sword += lv * 15 * m;
      extra.accuracy += lv * 0.01 * m;
      extra.yijiPoints += lv * m + (lv >= 10 ? 10 : 0) + (lv >= 35 ? 20 : 0);
      return;
    }
    if (id === 'lingxu') {
      extra.speed += lv * 0.07 * m + (lv >= 10 ? 0.3 : 0) + (lv >= 30 ? 1 : 0);
      extra.accuracy += lv * 0.03 * m;
      extra.evasion += lv * 0.025 * m + (lv >= 10 ? 0.15 : 0) + (lv >= 30 ? 0.35 : 0);
      extra.xushiPoints += lv * m + (lv >= 10 ? 10 : 0) + (lv >= 30 ? 30 : 0);
      return;
    }
    if (id === 'qiangshen') {
      extra.con += 2 + lv * 2 * m + (lv >= 10 ? 10 : 0) + (lv >= 30 ? 100 : 0) + (lv > 50 ? (lv - 50) * 10 : 0);
      if (typeof getQiangshenRootBonus === 'function') extra.root += getQiangshenRootBonus(lv);
      if (lv >= 50) extra.bonusDR += 500;
      if (lv >= 100) extra.conMult *= 1.2;
      return;
    }
    if (id === 'huomai') {
      extra.root += Math.floor(lv / 5) * m;
      extra.medicine += lv * 5 * m + (lv >= 20 ? 100 : 0) + (lv >= 50 ? 500 : 0) + (lv >= 100 ? 1000 : 0);
      return;
    }
    if (id === 'yuxu') {
      extra.con += lv * 20 * m;
      extra.xiejinPoints += lv * m;
      extra.mianmianPoints += lv * m;
      if (lv >= 100) { extra.accuracy += 1; extra.evasion += 1; }
      return;
    }
    if (id === 'shanjun') {
      extra.blade += lv * 20 * m;
      extra.accuracy += lv * 0.006 * m;
      extra.evasion += lv * 0.006 * m + (lv >= 20 ? 0.20 : 0) + (lv >= 50 ? 0.30 : 0);
      extra.yijiPoints += lv * 0.5 * m + (lv >= 10 ? 5 : 0) + (lv >= 30 ? 20 : 0);
      extra.xushiPoints += lv * 0.5 * m + (lv >= 10 ? 5 : 0);
      if (lv >= 50) extra.mianmianPoints += 20;
      return;
    }
    if (id === 'xiaozui') {
      extra.speed += lv * 0.09 * m + (lv >= 10 ? 0.25 : 0) + (lv >= 25 ? 0.75 : 0) + (lv >= 55 ? 0.75 : 0);
      extra.accuracy += lv * 0.02 * m;
      extra.evasion += lv * 0.02 * m + (lv >= 55 ? 0.55 : 0);
      extra.mianmianPoints += lv * 0.5 * m + (lv >= 10 ? 10 : 0);
      extra.xushiPoints += lv * 0.5 * m + (lv >= 10 ? 10 : 0) + (lv >= 55 ? 10 : 0);
      extra.yijiPoints += (lv >= 25 ? 20 : 0) + (lv >= 55 ? 10 : 0);
      return;
    }
    if (id === 'yinjian') {
      extra.con += lv * 20 * m;
      if (lv >= 10) { extra.neili += 500; extra.hpRegen += 150; extra.root += 10; }
      if (lv >= 20) { extra.shenningPoints += 15; extra.accuracy += 0.20; extra.evasion += 0.20; }
      extra.mianmianPoints += lv * m;
      extra.yijiPoints += lv * 0.5 * m + (lv >= 35 ? 20 : 0);
      if (lv >= 50) { extra.neili += 3000; extra.con += 350; extra.hpRegen += 350; extra.root += 20; }
      return;
    }
    if (id === 'fangtian') {
      extra.changbing += lv * 10 * m + (lv >= 10 ? 60 : 0) + (lv >= 35 ? 180 : 0);
      extra.accuracy += lv * 0.008 * m;
      extra.yijiPoints += lv * 0.6 * m + (lv >= 10 ? 10 : 0) + (lv >= 35 ? 20 : 0) + (lv >= 50 ? 35 : 0);
      return;
    }
    if (id === 'feijiang') {
      extra.con += lv * 10 * m + (lv >= 20 ? 120 : 0) + (lv >= 50 ? 350 : 0);
      if (lv >= 10) { extra.neili += 350; extra.root += 8; extra.xiejinPoints += 10; }
      if (lv >= 20) { extra.neili += 800; extra.yijiPoints += 15; }
      if (lv >= 35) { extra.neili += 1600; extra.yijiPoints += 20; }
      if (lv >= 50) { extra.neili += 3000; extra.root += 15; extra.yijiPoints += 30; }
      extra.yijiPoints += lv * 0.5 * m;
      extra.mianmianPoints += lv * 0.6 * m;
      return;
    }
    if (id === 'hulao') {
      extra.con += lv * 12 * m + (lv >= 10 ? 80 : 0) + (lv >= 20 ? 160 : 0) + (lv >= 50 ? 400 : 0);
      if (lv >= 10) extra.hpRegen += 40;
      if (lv >= 20) extra.root += 10;
      if (lv >= 35) { extra.hpRegen += 100; extra.yijiPoints += 20; }
      extra.evasion += lv * 0.004 * m;
      if (lv >= 50) extra.conMult *= 1.12;
      return;
    }
    if (id === 'longjin') {
      extra.con += lv * 3.5 * m + (lv >= 10 ? 35 : 0) + (lv >= 30 ? 125 : 0) + (lv >= 50 ? 275 : 0);
      if (lv >= 20) { extra.accuracy += 0.12; extra.evasion += 0.07; extra.yijiPoints += 3; }
      if (lv >= 30) extra.bonusDR += 350;
      if (lv >= 40) { extra.speed += 0.2; extra.accuracy += 0.20; extra.evasion += 0.09; extra.yijiPoints += 5; }
      if (lv >= 50) { extra.root += 15; extra.bonusDR += 700; }
      return;
    }
    if (id === 'qingnang') {
      extra.medicine += lv * 50 * m + Math.floor(lv / 5) * 100 * m;
      if (lv >= 5) { extra.medicine += 100; extra.neili += 100; }
      if (lv >= 25) {
        extra.medicine += 500; extra.hpRegen += 500; extra.neili += 500;
        extra.root += 10; extra.luck += 10; extra.shenningPoints += 10; extra.xiejinPoints += 5;
      }
      if (lv >= 50) { extra.medicine += 1500; extra.hpRegen += 1500; extra.neili += 1500; }
      if (lv >= 70) { extra.medicine += 2000; extra.hpRegen += 2000; extra.neili += 2000; }
      return;
    }

    const playerSkill = mine.find(s => s && s.id === id);
    if (!playerSkill || typeof skillMatchesCategory !== 'function') return;

    if (skillMatchesCategory(playerSkill, '剑法')) extra.sword += lv * 3 * m;
    else if (skillMatchesCategory(playerSkill, '刀法')) extra.blade += lv * 3 * m;
    else if (skillMatchesCategory(playerSkill, '长兵')) extra.changbing += lv * 3 * m;
    else if (skillMatchesCategory(playerSkill, '奇门')) extra.qimen += lv * 3 * m;
    else if (skillMatchesCategory(playerSkill, '暗器')) extra.hidden += lv * 3 * m;
    else if (skillMatchesCategory(playerSkill, '招式')) extra.fist += lv * 3 * m;
    else if (playerSkill.type === '外功') extra.con += lv * 2 * m;
    else if (playerSkill.type === '内功') extra.neili += lv * 5 * m;
    else if (playerSkill.type === '轻功') extra.speed += lv * 0.02 * m;
  });

  return extra;
}

function toggleBondCompanion(charId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  const ids = getActiveCompanionIds();
  const maxSlots = typeof getMaxCompanionSlots === 'function' ? getMaxCompanionSlots() : 1;
  const idx = ids.indexOf(cid);
  if (idx >= 0) {
    ids.splice(idx, 1);
    player.companionIds = ids;
    player.companionId = ids[0] || '';
    showToast(`已取消${def.name}的陪伴`);
  } else if (ids.length < maxSlots) {
    ids.push(cid);
    player.companionIds = ids;
    player.companionId = ids[0] || '';
    const b = ensureBondChar(cid);
    b.lastCompanionBondAt = Date.now();
    showToast(`${def.name}现在会陪着你一起行动了`);
  } else if (maxSlots === 1) {
    player.companionIds = [cid];
    player.companionId = cid;
    const b = ensureBondChar(cid);
    b.lastCompanionBondAt = Date.now();
    showToast(`已切换为${def.name}陪着你一起行动`);
  } else {
    showToast(`当前最多同时陪伴 ${maxSlots} 人，请先取消一位陪伴角色`);
    return;
  }
  updateAttrUI();
  renderBondPanel();
  saveGame();
}

function buildBondCharCardHtml(cid, activeCompanions, busy) {
  const def = getBondCharDef(cid);
  const b = ensureBondChar(cid);
  const bond = getBondValue(cid);
  const extraStats = getBondExtraMartialStats(cid);
  const fmtBondInt = v => Math.round(Number(v) || 0).toString();
  const isComp = activeCompanions.includes(cid);

  const skillListHtml = getBondKnownSkillIds(cid).map(id => {
    const lv = Number(b.levels[id]) || 0;
    const need = getBondSkillCultNeed(id, lv);
    const prog = Math.floor(Number((b.cultProgress || {})[id]) || 0);
    const progTag = need > 1 || prog > 0 ? ` · 修炼 ${prog}/${need}` : '';
    return `<div class="bond-skill">${escapeHtml(getBondSkillName(id))}（${levelToChinese(lv)}重${progTag}）</div>`;
  }).join('');

  const rate = getBondNeiLiRatePerMin(cid);
  const cultTimes = calcBondCultTimes(getBondRoot(cid), getBondComp(cid));
  const sharePct = Math.floor(15 + bond / 100) / 4;
  const perLayerBoostPct = Math.floor(bond / 10) * 0.5;
  const unlockLines = [];
  if (cid === 'xiaPuying') {
    if (bond >= 20) {
      const bondToPlayer = getBondOwnHidden('xiaPuying') / 10;
      const playerToBond = getTotalHidden() / 10;
      unlockLines.push(`20羁绊解锁——你与夏扑萤的暗器提升【对方暗器属性/10】点（你 +${fmtBondInt(bondToPlayer)}，夏扑萤 +${fmtBondInt(playerToBond)}）`);
    }
    if (bond >= 50) unlockLines.push(`50羁绊解锁——你的青鸢飞纵修炼效率 +${fmtBondInt((Number(b.levels.qingyuan) || 0) * 5)}%，夏扑萤的体魄 +${fmtBondInt(b.levels.qingyuan)}`);
    if (bond >= 150) unlockLines.push(`150羁绊解锁——同阵营并肩作战时，你和夏扑萤的闪避 +35%；你的行动速度 +${(Number(getBondSpeed('xiaPuying')) / 10).toFixed(2)}`);
    if (bond >= 500) unlockLines.push('500羁绊解锁——夏扑萤每次行动后立刻进行一次飞石破攻击');
  } else if (cid === 'xieXiaoju') {
    if (bond >= 50) {
      const bondToPlayer = getBondOwnBlade('xieXiaoju') / 10;
      const playerToBond = getTotalBlade() / 10;
      unlockLines.push(`50羁绊解锁——你与谢小菊的刀法提升【对方刀法属性/10】点（你 +${fmtBondInt(bondToPlayer)}，谢小菊 +${fmtBondInt(playerToBond)}）`);
    }
    if (bond >= 120) {
      const xieBlade = getBondBlade('xieXiaoju');
      unlockLines.push(`120羁绊解锁——谢小菊的命中率、闪避率提升【谢小菊刀法/10】%（+${fmtRate(xieBlade / 10)}%），你的一击制敌提升【谢小菊刀法/50】点（+${fmtBondInt(xieBlade / 50)}）`);
    }
    if (bond >= 300) {
      unlockLines.push('300羁绊解锁——同阵营并肩作战时，你们的行动速度提升20%（乘算），命中率提升50%（加算）、闪避率提升50%（加算）、一击制敌提升35');
    }
  }
  const noteText =
    `每重武功收益 +${fmtRate(perLayerBoostPct)}%（每10羁绊 +0.5%）\n` +
    `与其切磋的经验奖励 +${fmtBondInt(bond * 0.5)}%\n` +
    `陪伴加成：为你附加其 ${fmtRate(sharePct)}% 全属性，每10分钟羁绊 +5，自动修炼武功速度翻倍\n` +
    `内力增速 ${fmtRate(Math.round(rate * 1000) / 1000)}/分钟\n` +
    `每${isComp ? '半' : ''}小时自动修炼 ${cultTimes} 次武功\n` +
    `每小时根骨、悟性、定力 +${Math.round(BOND_GROWTH_RATIO * 100)}%（至少 +1）` +
    (unlockLines.length ? `\n---\n${unlockLines.join('\n')}` : '');

  const sparCd = getSparCdLeft(cid);
  const sparText = sparCd > 0 ? `切磋冷却 ${Math.ceil(sparCd / 1000)}s` : (busy ? '切 磋 中...' : '切 磋');
  const teachCd = getBondTeachCdLeft(cid);
  const teachText = teachCd > 0 ? `请教冷却 ${Math.ceil(teachCd / 1000)}s` : '请 教';
  const guideCd = getBondGuideCdLeft(cid);
  const guideText = guideCd > 0 ? `指点冷却 ${Math.ceil(guideCd / 1000)}s` : '指 点';
  const portraitCount = (player.inventory || []).reduce((acc, it) => (
    it && it.id === 'portrait' && it.data && it.data.charId === cid ? acc + (Number(it.qty) || 0) : acc
  ), 0);
  const giftText = portraitCount > 0 ? `赠 画(${portraitCount})` : '赠 画';

  return `<div class="bond-char-card${isComp ? ' is-companion' : ''}" data-bond-card="${cid}">
    <div class="bond-head">
      <div class="bond-name">${escapeHtml(def.displayName || def.name)}</div>
      ${isComp ? '<span class="bond-comp-tag">陪伴中</span>' : ''}
      <div class="bond-bond">羁绊：<b>${fmtBondInt(bond)}</b></div>
    </div>
    <div class="bond-stat">根骨：<b>${fmtBondInt(getBondRoot(cid))}</b></div>
    <div class="bond-stat">悟性：<b>${fmtBondInt(getBondComp(cid))}</b></div>
    <div class="bond-stat">定力：<b>${fmtBondInt(getBondLuck(cid))}</b></div>
    <div class="bond-stat">体魄：<b>${fmtBondInt(getBondCon(cid))}</b></div>
    <div class="bond-stat">内力：<b>${fmtBondInt(getBondNeiLi(cid))}</b></div>
    <div class="bond-stat">行动速度：<b>${fmtDecimal(Math.round((Number(getBondSpeed(cid)) || 0) * 100) / 100)}</b></div>
    <div class="bond-stat">命中率：<b>${formatPercent(getBondAccuracy(cid))}</b></div>
    <div class="bond-stat">闪避率：<b>${formatPercent(getBondEvasion(cid))}</b></div>
    <div class="bond-divider"></div>
    <div>${skillListHtml}</div>
    <div class="bond-divider"></div>
    <div class="bond-martial-grid">
      <div class="bond-martial-col">
        <div class="bond-stat">拳掌：<b>${fmtBondInt((Number(def.fist) || 0) + extraStats.fist)}</b></div>
        <div class="bond-stat">剑法：<b>${fmtBondInt((Number(def.sword) || 0) + extraStats.sword)}</b></div>
        <div class="bond-stat">刀法：<b>${fmtBondInt(getBondBlade(cid))}</b></div>
      </div>
      <div class="bond-martial-col">
        <div class="bond-stat">长兵：<b>${fmtBondInt((Number(def.changbing) || 0) + extraStats.changbing)}</b></div>
        <div class="bond-stat">奇门：<b>${fmtBondInt((Number(def.qimen) || 0) + extraStats.qimen)}</b></div>
        <div class="bond-stat">暗器：<b>${fmtBondInt(getBondHidden(cid) + extraStats.hidden)}</b></div>
      </div>
    </div>
    <div class="bond-divider"></div>
    <div class="bond-note">${escapeHtml(noteText)}</div>
    <div class="bond-btn-grid">
      <button type="button" class="bond-spar-btn" data-bond-action="spar" data-bond-char="${cid}" ${(sparCd > 0 || busy) ? 'disabled' : ''}>${escapeHtml(sparText)}</button>
      <button type="button" class="bond-spar-btn" data-bond-action="teach" data-bond-char="${cid}" ${(teachCd > 0 || busy) ? 'disabled' : ''}>${escapeHtml(teachText)}</button>
      <button type="button" class="bond-spar-btn" data-bond-action="companion" data-bond-char="${cid}">${isComp ? '取消陪伴' : '设为陪伴'}</button>
      <button type="button" class="bond-spar-btn" data-bond-action="transfer" data-bond-char="${cid}" ${busy ? 'disabled' : ''}>传 授</button>
      <button type="button" class="bond-spar-btn" data-bond-action="strategy" data-bond-char="${cid}" ${busy ? 'disabled' : ''}>修行策略</button>
      <button type="button" class="bond-spar-btn" data-bond-action="guide" data-bond-char="${cid}" ${(guideCd > 0 || busy) ? 'disabled' : ''}>${escapeHtml(guideText)}</button>
      <button type="button" class="bond-spar-btn" data-bond-action="gift" data-bond-char="${cid}" ${busy ? 'disabled' : ''}>${escapeHtml(giftText)}</button>
    </div>
  </div>`;
}

function renderBondPanel() {
  const grid = $('bondCharsGrid');
  if (!grid) return;
  const unlocked = getUnlockedBondCharIds();
  if (!unlocked.includes(selectedBondCharId)) {
    selectedBondCharId = unlocked[0] || 'xiaPuying';
  }
  const activeCompanions = getActiveCompanionIds();
  const maxSlots = typeof getMaxCompanionSlots === 'function' ? getMaxCompanionSlots() : 1;
  const compEl = $('bc-companion');
  if (compEl) {
    const compNames = activeCompanions.map(id => getBondCharDef(id).name);
    compEl.textContent = compNames.length
      ? `${compNames.join('、')}（${compNames.length}/${maxSlots}）`
      : `无（0/${maxSlots}）`;
  }
  const busy = !!battleActive();
  const nextHtml = unlocked.map(cid => buildBondCharCardHtml(cid, activeCompanions, busy)).join('');
  if (grid._lastHtml !== nextHtml) {
    grid._lastHtml = nextHtml;
    grid.innerHTML = nextHtml;
  }
}

const bondCharsGridEl = $('bondCharsGrid');
if (bondCharsGridEl) {
  bondCharsGridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-bond-action]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.bondAction;
    const cid = btn.dataset.bondChar;
    if (!isBondCharId(cid)) return;
    selectedBondCharId = cid;
    if (action === 'spar') startBondSpar(cid);
    else if (action === 'teach') bondTeach(null, cid);
    else if (action === 'companion') toggleBondCompanion(cid);
    else if (action === 'transfer') bondTransfer(cid);
    else if (action === 'strategy') bondStrategy(cid);
    else if (action === 'guide') bondGuide(cid);
    else if (action === 'gift') bondGiftPaintings(cid);
  });
}

/* ================= 向羁绊角色请教 ================= */
function getBondTeachCdKey(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : 'xiaPuying';
  return cid === 'xiaPuying' ? BOND_TEACH_ID : `${cid}Teach`;
}
function getBondTeachCdLeft(charId = selectedBondCharId) {
  const at = Number((player.teachCd || {})[getBondTeachCdKey(charId)]) || 0;
  return Math.max(0, at - Date.now());
}

/* 玩家修炼该武功五分钟的经验 */
function getFiveMinuteTrainingExp(skill) {
  if (!skill) return 0;
  let inter = Number(player.trainingInteractionEfficiency) || 0;
  const curAct = TRAINING_ACTIVITY[player.trainingActivity];
  if (!(curAct && skillMatchesCategory(skill, curAct.cat))) {
    const defAct = Object.values(TRAINING_ACTIVITY).find(a => skillMatchesCategory(skill, a.cat));
    inter = defAct ? defAct.interactionEfficiency : 25;
  }
  return getSkillTrainingExpPerMinute(skill, inter, player.trainingOtherBonus) * 5;
}

/* 谢小菊三门武功的习得条件 */
function checkBondSkillLearnRequirement(skillId) {
  if (skillId === 'shanjun' && getTotalBlade() < 220) {
    return '习得【山君啸月】需要刀法达到 220';
  }
  if (skillId === 'xiaozui' && getTotalSpeed() < 3) {
    return '习得【笑醉九溪】需要行动速度达到 3';
  }
  if (skillId === 'yinjian' && getTotalRoot() < 120) {
    return '习得【饮涧功】需要根骨达到 120';
  }
  return '';
}

function canBondTeachSkill(id, charId = selectedBondCharId) {
  if (!id) return false;
  const b = ensureBondChar(charId);
  const known = getBondKnownSkillIds(charId);
  if (!known.includes(id)) return false;
  const mine = (player.skills || []).find(s => s && s.id === id);
  if (!mine) return true;
  const bondLv = Number(b.levels[id]) || 0;
  const playerLv = Number(mine.level) || 1;
  return bondLv >= playerLv;
}

function bondTeach(targetId, charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在切磋中，先分出胜负吧');
    return;
  }
  const cdLeft = getBondTeachCdLeft(cid);
  if (cdLeft > 0) {
    showToast(`刚请教过呢，过${Math.ceil(cdLeft / 1000)}s再来吧`, 1000);
    return;
  }
  if (!Array.isArray(player.skills)) player.skills = [];

  if (!targetId) {
    openBondTeachPicker(cid);
    return;
  }
  const known = getBondKnownSkillIds(cid);
  if (!known.includes(targetId)) return;
  if (!canBondTeachSkill(targetId, cid)) {
    showToast('对方该武功重数低于你的当前重数，无法请教');
    return;
  }

  const hasSkill = player.skills.some(s => s && s.id === targetId);
  if (!hasSkill) {
    const reqMsg = checkBondSkillLearnRequirement(targetId);
    if (reqMsg) {
      showToast(reqMsg);
      return;
    }
  }

  if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
  player.teachCd[getBondTeachCdKey(cid)] = Date.now() + BOND_TEACH_CD_MS;

  if (!hasSkill) {
    const teach = BOND_SKILL_TEACH[targetId] || { name: getBondSkillName(targetId), type: '招式', select: '招式' };
    player.skills.push({ id: targetId, name: teach.name, type: teach.type, level: 1, exp: 0 });
    if (!player.trainingSelections || typeof player.trainingSelections !== 'object') player.trainingSelections = {};
    if (!player.trainingSelections[teach.select]) player.trainingSelections[teach.select] = targetId;
    addIntel(`你向${def.name}请教，学会了${teach.type}【${teach.name}】。`, 'good');
    showToast(`学会了${teach.type}【${teach.name}】`);
  } else {
    const skill = player.skills.find(s => s && s.id === targetId);
    const exp = Math.round(getFiveMinuteTrainingExp(skill));
    if (skill && exp > 0) {
      addSkillExp(skill, exp);
      const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(exp) : exp;
      addIntel(`你向${def.name}请教，【${skill.name}】获得 ${expStr} 点经验。`, 'good');
      showToast(`【${skill.name}】+${expStr} 经验`);
    }
  }

  updateAttrUI();
  renderSkills();
  renderBondPanel();
  saveGame();
}

function openBondTeachPicker(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!Array.isArray(player.skills)) player.skills = [];
  const ids = getBondKnownSkillIds(cid).filter(id => canBondTeachSkill(id, cid));
  if (!ids.length) {
    showToast(`没有可请教的武功：需${def.name}重数不低于你的当前重数`);
    return;
  }
  const b = ensureBondChar(cid);
  openBondModal({
    title: `向 ${def.displayName || def.name} 请 教`,
    desc: `选择一门武功请教：未习得可直接学会，已习得可获得五分钟修炼经验。仅可请教${def.name}重数不低于你的武功，每次请教后有 1200 秒冷却。`,
    bodyHtml: '<div class="bond-modal-list" id="bondTeachList"></div>',
    onMount: () => {
      const list = $('bondTeachList');
      if (!list) return;
      ids.forEach(id => {
        const mine = player.skills.find(s => s && s.id === id);
        const bondLv = Number(b.levels[id]) || 0;
        const reqMsg = !mine ? checkBondSkillLearnRequirement(id) : '';
        const note = mine
          ? `${def.name} ${levelToChinese(bondLv)}重 · 你 ${levelToChinese(mine.level)}重 · 请教可获五分钟经验`
          : `${def.name} ${levelToChinese(bondLv)}重 · 未习得 · ${reqMsg || '请教后直接学会'}`;
        list.appendChild(makeBondModalItem(id, note, () => {
          closeBondModal();
          bondTeach(id, cid);
        }));
      });
    },
    buttons: [{ label: '取消' }]
  });
}

/* ================= 羁绊功能弹窗：传授 / 修行策略 / 指点（共用） ================= */
function closeBondModal() {
  const modal = $('bondModal');
  if (modal) modal.classList.remove('show');
  const body = $('bondModalBody');
  if (body) body.innerHTML = '';
  const actions = $('bondModalActions');
  if (actions) actions.innerHTML = '';
}

function openBondModal({ title, desc = '', bodyHtml = '', onMount, buttons = [] }) {
  const modal = $('bondModal');
  if (!modal) return;
  const titleEl = $('bondModalTitle');
  if (titleEl) titleEl.textContent = title;
  const descEl = $('bondModalDesc');
  if (descEl) {
    descEl.textContent = desc;
    descEl.style.display = desc ? '' : 'none';
  }
  const body = $('bondModalBody');
  if (body) body.innerHTML = bodyHtml;
  const actions = $('bondModalActions');
  if (actions) {
    actions.innerHTML = '';
    buttons.forEach(cfg => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = cfg.label;
      btn.disabled = !!cfg.disabled;
      btn.addEventListener('click', () => {
        if (cfg.closeOnClick !== false) closeBondModal();
        if (typeof cfg.onClick === 'function') cfg.onClick();
      });
      actions.appendChild(btn);
    });
  }
  modal.classList.add('show');
  if (body && typeof onMount === 'function') onMount(body);
}

function makeBondModalItem(skillId, note, onPick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bond-modal-item';
  const nameEl = document.createElement('span');
  nameEl.textContent = getBondSkillName(skillId);
  const noteEl = document.createElement('small');
  noteEl.textContent = note;
  btn.appendChild(nameEl);
  btn.appendChild(noteEl);
  btn.addEventListener('click', onPick);
  return btn;
}

const bondModalEl = $('bondModal');
if (bondModalEl) {
  bondModalEl.addEventListener('click', e => {
    if (e.target === bondModalEl) closeBondModal();
  });
}

/* ================= 传授武功 ================= */
function bondTransfer(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在切磋中，先分出胜负吧');
    return;
  }
  if (!Array.isArray(player.skills)) player.skills = [];
  const b = ensureBondChar(cid);
  const known = new Set(getBondKnownSkillIds(cid));
  const teachable = player.skills.filter(s => s && s.id && !known.has(s.id));
  if (!teachable.length) {
    showToast(`没有可传授的武功，${def.name}已全部学会`);
    return;
  }
  openBondModal({
    title: `传 授 武 功 · ${def.name}`,
    desc: `选择一门你已学会、${def.name}尚未学会的武功。传授后她从一重起步，可自行修炼或由你指点。`,
    bodyHtml: '<div class="bond-modal-list" id="bondTransferList"></div>',
    onMount: () => {
      const list = $('bondTransferList');
      if (!list) return;
      teachable.forEach(sk => {
        list.appendChild(makeBondModalItem(
          sk.id,
          `${sk.type || '武功'} · 你 ${levelToChinese(sk.level)}重`,
          () => {
            closeBondModal();
            if (getBondKnownSkillIds(cid).includes(sk.id)) return;
            b.levels[sk.id] = 1;
            addIntel(`你向${def.name}传授了【${sk.name}】。`, 'good');
            showToast(`已传授【${sk.name}】，${def.name}可自行修炼`);
            updateAttrUI();
            renderBondPanel();
            saveGame();
          }
        ));
      });
    },
    buttons: [{ label: '取消' }]
  });
}

/* ================= 修行策略 ================= */
function bondStrategy(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在切磋中，先分出胜负吧');
    return;
  }
  const b = ensureBondChar(cid);
  const ids = getBondKnownSkillIds(cid);
  openBondModal({
    title: `修 行 策 略 · ${def.name}`,
    desc: '数字越大越优先修炼；0 表示不修炼；默认 1。\n自动修炼与切磋后的精进都按此权重抽取。',
    bodyHtml: '<div class="bond-weight-list" id="bondWeightList"></div>',
    onMount: () => {
      const list = $('bondWeightList');
      if (!list) return;
      ids.forEach(id => {
        const row = document.createElement('label');
        row.className = 'bond-weight-row';
        const name = document.createElement('span');
        name.textContent = getBondSkillName(id);
        const input = document.createElement('input');
        input.type = 'number';
        input.min = '0';
        input.step = '0.1';
        input.dataset.skillId = id;
        const w = Number(b.strategyWeights[id]);
        input.value = String(Number.isFinite(w) ? w : 1);
        row.appendChild(name);
        row.appendChild(input);
        list.appendChild(row);
      });
    },
    buttons: [
      {
        label: '保存',
        closeOnClick: false,
        onClick: () => {
          const list = $('bondWeightList');
          if (!list) return;
          const next = {};
          let invalid = false;
          list.querySelectorAll('input').forEach(input => {
            const id = input.dataset.skillId;
            const raw = String(input.value).trim();
            const w = Number(raw);
            if (raw === '' || !Number.isFinite(w) || w < 0) invalid = true;
            next[id] = raw !== '' && Number.isFinite(w) && w >= 0 ? w : 1;
          });
          if (invalid) {
            showToast('权重需为不小于 0 的数字');
            return;
          }
          b.strategyWeights = next;
          closeBondModal();
          showToast('修行策略已更新');
          saveGame();
          renderBondPanel();
        }
      },
      { label: '取消' }
    ]
  });
}

/* ================= 指点武功 ================= */
function getBondGuideCdKey(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : 'xiaPuying';
  return cid === 'xiaPuying' ? BOND_GUIDE_ID : `${cid}Guide`;
}
function getBondGuideCdLeft(charId = selectedBondCharId) {
  const at = Number((player.teachCd || {})[getBondGuideCdKey(charId)]) || 0;
  return Math.max(0, at - Date.now());
}

function bondGuide(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在切磋中，先分出胜负吧');
    return;
  }
  const cdLeft = getBondGuideCdLeft(cid);
  if (cdLeft > 0) {
    showToast(`刚指点过呢，过${Math.ceil(cdLeft / 1000)}s再来吧`, 1000);
    return;
  }
  if (!Array.isArray(player.skills)) player.skills = [];
  const b = ensureBondChar(cid);
  const options = getBondKnownSkillIds(cid).map(id => {
    const mine = player.skills.find(s => s && s.id === id);
    return { id, mine, bondLevel: Number(b.levels[id]) || 0 };
  }).filter(o => o.mine && o.bondLevel < Math.floor((Number(o.mine.level) || 1) * 0.8));
  if (!options.length) {
    showToast(`没有可指点的武功：需你已学会，且${def.name}当前重数低于你重数的 80%`);
    return;
  }
  openBondModal({
    title: `指 点 武 功 · ${def.name}`,
    desc: '重数提升 = 1 + 你的重数 ÷ 20（向下取整），指点后不超过你重数的 80%，并额外获得 5 点羁绊。每次指点后有 1200 秒冷却。',
    bodyHtml: '<div class="bond-modal-list" id="bondGuideList"></div>',
    onMount: () => {
      const list = $('bondGuideList');
      if (!list) return;
      options.forEach(o => {
        const playerLv = Math.max(1, Number(o.mine.level) || 1);
        const cap = Math.floor(playerLv * 0.8);
        const gain = 1 + Math.floor(playerLv / 20);
        const realGain = Math.max(0, Math.min(cap, o.bondLevel + gain) - o.bondLevel);
        list.appendChild(makeBondModalItem(
          o.id,
          `${def.name} ${levelToChinese(o.bondLevel)}重 · 你 ${levelToChinese(playerLv)}重 · 上限 ${levelToChinese(cap)}重 · 可提升 ${realGain} 重`,
          () => {
            closeBondModal();
            const current = Number(b.levels[o.id]) || 0;
            const actual = Math.max(0, Math.min(cap, current + gain) - current);
            if (actual <= 0) {
              showToast('此武功已达你重数的 80% 上限');
              return;
            }
            b.levels[o.id] = current + actual;
            addBondValue(cid, 5);
            if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
            player.teachCd[getBondGuideCdKey(cid)] = Date.now() + BOND_GUIDE_CD_MS;
            addIntel(`你指点了${def.name}的【${getBondSkillName(o.id)}】，使其提升了 ${actual} 重（现${levelToChinese(b.levels[o.id])}重），${def.name}羁绊 +5（当前 ${fmtBondStat(getBondValue(cid))}）。`, 'good');
            showToast(`指点成功，${getBondSkillName(o.id)} +${actual} 重，羁绊 +5`);
            updateAttrUI();
            renderBondPanel();
            saveGame();
          }
        ));
      });
    },
    buttons: [{ label: '取消' }]
  });
}

/* ================= 赠画 ================= */
function bondGiftPaintings(charId = selectedBondCharId) {
  const cid = isBondCharId(charId) ? charId : selectedBondCharId;
  const def = getBondCharDef(cid);
  if (!player.surname) return;
  if (battleActive()) {
    showToast('正在战斗中，请先结束战斗');
    return;
  }
  if (!Array.isArray(player.inventory)) player.inventory = [];
  const counts = {};
  let total = 0;
  const kept = [];
  player.inventory.forEach(item => {
    if (item && item.id === 'portrait' && item.data && item.data.charId === cid && (Number(item.qty) || 0) > 0) {
      const sk = (typeof PAINTING_STYLES === 'object' && PAINTING_STYLES[item.data.style]) ? item.data.style : 'chuchen';
      const q = Math.floor(Number(item.qty) || 0);
      counts[sk] = (counts[sk] || 0) + q;
      total += q;
    } else {
      kept.push(item);
    }
  });
  if (total <= 0) {
    showToast(`背包中没有${def.name}的画像`);
    return;
  }
  player.inventory = kept;
  const g = getBondGrowth(cid);
  const gainParts = [];
  Object.keys(counts).forEach(sk => {
    const cnt = counts[sk];
    if (!(cnt > 0)) return;
    const st = PAINTING_STYLES[sk];
    if (!st) return;
    let curStat = 0;
    if (st.stat === 'comp') curStat = getBondComp(cid);
    else if (st.stat === 'root') curStat = getBondRoot(cid);
    else if (st.stat === 'luck') curStat = getBondLuck(cid);
    const statAdd = Math.floor((2 + curStat * 0.025) * cnt);
    if (statAdd > 0) {
      g[st.stat] = (Number(g[st.stat]) || 0) + statAdd;
      gainParts.push(`${st.label} +${statAdd}`);
    }
  });
  const bondGain = total * 10;
  addBondValue(cid, bondGain);
  const detail = gainParts.length ? `${gainParts.join('、')}，羁绊 +${bondGain}` : `羁绊 +${bondGain}`;
  addIntel(`你将 ${total} 幅画像赠予${def.name}，${def.name}欣喜不已：${detail}。`, 'good');
  showToast(`赠出 ${total} 幅画像：${detail}`);
  if (typeof renderBag === 'function') renderBag();
  updateAttrUI();
  renderBondPanel();
  saveGame();
}

/* 羁绊角色按钮事件已统一由 #bondCharsGrid 事件委托处理 */

/* ================= 羁绊陪伴事件 ================= */
function getCompanionActiveActivities() {
  const types = [];
  if (fishing.running) {
    types.push(storyFlags.arrivedCapital ? 'capitalFishing' : 'fishing');
  }
  const act = player.trainingActivity;
  if (act && TRAINING_ACTIVITY[act]) {
    if (act !== 'dummy' || getTrainingSkillForActivity()) types.push(act);
  }
  return types;
}

function triggerCompanionEvent(type) {
  const growth = getBondGrowth();
  const intel = (text, cls) => addIntel(text, cls, undefined, 'companion');
  let bondGain = 10;

  if (type === 'fishing') {
    intel('你静坐着钓鱼，夏扑萤就安静地拿着树枝在泥土上画画，画上有你，还有她。', '');
    player.luck = (Number(player.luck) || 0) + 1;
    growth.luck += 1;
    intel('你的定力 +1，夏扑萤定力 +1，羁绊 +10。', 'good');
  } else if (type === 'external') {
    intel('你任凭瀑布冲刷着自己的身体，夏扑萤却在旁边钓起了鱼。', '');
    const s = player.gender === '女' ? '姐' : '哥';
    intel(`“${s}！${s}！你看你看，萤儿钓到鱼了！”`, 'good');
    const qMult = 1 + getBondValue() / 100;
    for (let i = 0; i < 3; i++) {
      const q = rollFishingQuality() * qMult;
      addItem('chilinyu', 1, { weight: rollFishWeight('chilinyu', q), quality: q });
    }
    player.root = (Number(player.root) || 0) + 1;
    intel('她钓起三尾赤鳞鱼，全都送给了你。（你的根骨 +1，夏扑萤羁绊 +10）', 'good');
  } else if (type === 'internal') {
    intel('你打坐入定，夏扑萤耐着性子在一旁滚来滚去，憋红了脸也不敢出声闹你。', '');
    intel('最终，她试探着躺到你的膝盖上，见你没有反应，便安心地闭上了眼睛，酣然入睡。', 'good');
    player.neiLi = (Number(player.neiLi) || 0) + 5;
    intel('你的内力 +5，夏扑萤羁绊 +10。', 'good');
  } else if (type === 'dummy') {
    intel('你打着木桩，夏扑萤在身后变着法子给你搞怪加油，你强忍着笑意，感觉更有干劲了。', '');
    player.comp = (Number(player.comp) || 0) + 1;
    intel('你的悟性 +1，夏扑萤羁绊 +10。', 'good');
  } else if (type === 'plum') {
    intel('你踩着梅花桩练功，夏扑萤待在下面，眼睛一眨不眨地看着你，屏息凝神，生怕你一个不慎跌落下来，随时准备着冲上前将你接住。', '');
    intel('即使她知道，这点高度根本伤不到你。', '');
    intel('你感到有些安心。', 'good');
    player.luck = (Number(player.luck) || 0) + 1;
    bondGain += 10;
    intel('你的定力 +1，你和夏扑萤的羁绊总共提升了 20 点。', 'good');
  } else if (type === 'capitalInternal') {
    bondGain = 5;
    intel('你打坐入定，夏扑萤耐着性子在一旁滚来滚去，憋红了脸也不敢出声闹你。', '');
    intel('最终，她试探着躺到你的膝盖上，见你没有反应，便安心地闭上了眼睛，酣然入睡。', 'good');
    player.neiLi = (Number(player.neiLi) || 0) + 30;
    intel('你的内力 +30，夏扑萤羁绊 +5。', 'good');
  } else if (type === 'stoneLock') {
    bondGain = 5;
    intel('你拿石锁锤炼身体，夏扑萤却在身后给你按摩肩膀，你一时之间哭笑不得。', '');
    player.root = (Number(player.root) || 0) + 2;
    growth.root += 1;
    intel('你的根骨 +2，夏扑萤根骨 +1，羁绊 +5。', 'good');
  } else if (type === 'waterPlum') {
    bondGain = 5;
    intel('你在梅桩上翻转腾挪，夏扑萤则坐在椅子上悠闲地吃着果子，时不时给你加油鼓劲。', '');
    player.luck = (Number(player.luck) || 0) + 2;
    growth.comp += 1;
    intel('你的定力 +2，夏扑萤悟性 +1，羁绊 +5。', 'good');
  } else if (type === 'sparPractice') {
    bondGain = 5;
    intel('你与他人对练过招，夏扑萤一边给你加油，一边时不时地悄悄用小石子偷袭你的对手.......', '');
    player.comp = (Number(player.comp) || 0) + 2;
    growth.comp += 1;
    intel('你的悟性 +2，夏扑萤悟性 +1，羁绊 +5。', 'good');
  } else if (type === 'capitalFishing') {
    bondGain = 5;
    intel('你静坐着钓鱼，夏扑萤就安静地拿着树枝在泥土上画画，画上有你，还有她。', '');
    player.luck = (Number(player.luck) || 0) + 2;
    growth.luck += 1;
    intel('你的定力 +2，夏扑萤定力 +1，羁绊 +5。', 'good');
  } else {
    return false;
  }

  player.bondXiaPuying = getBondValue() + bondGain;
  updateAttrUI();
  updateNeiLiDisplays();
  renderBondPanel();
  saveGame();
  return true;
}
function companionEventTick() {
  if (!player.surname || !player.companionId) return;
  if (battleActive()) return;
  const types = getCompanionActiveActivities();
  if (!types.length) return;
  const chance = Math.min(0.2, (1 + getBondValue() / 500) / 100);
  if (Math.random() >= chance) return;
  triggerCompanionEvent(types[Math.floor(Math.random() * types.length)]);
}

/* 陪伴事件已隐藏保留，不再定时触发 */
// setInterval(companionEventTick, 60 * 1000);

/* 战斗状态对象见 battle.js */

/* 战斗系统见 battle.js */
function updateAttrUI() {
  $('a-name').textContent = player.surname + player.givenName;
  $('a-gender').textContent = player.gender;
  $('a-zi').textContent = player.zi || '—';
  $('a-root').textContent = Math.round(getTotalRoot());
  $('a-comp').textContent = Math.round(getTotalComp());
  $('a-luck').textContent = Math.round(getTotalLuck());
  $('a-con').textContent = Math.round(getTotalCon());
  $('a-neili').textContent = fmtNeiLi(getTotalNeiLi());

  $('a-hp').textContent = getMaxHp();
  $('a-regen').textContent = getHpRegen();
  $('a-dr').textContent = fmtNum(Math.round(getExtraDR() * 10) / 10);
  $('a-neili-rate').textContent = fmtRate(getNeiLiRatePerMin()) + '/分钟';
  $('a-neili-dmg').textContent = fmtNum(Math.round(getNeiLiDamageBonus() * 10) / 10);
  $('a-neili-dr').textContent = fmtNum(Math.round(getNeiLiDR() * 10) / 10);
  $('a-shenning').textContent = fmtBondStat(getShenningPoints());
  $('a-speed').textContent = fmtDecimal(Math.round(getTotalSpeed() * 100) / 100);

  const hitEl = $('a-hit');
  if (hitEl) hitEl.textContent = formatPercent(getAccuracyRate());
  const evadeEl = $('a-evade');
  if (evadeEl) evadeEl.textContent = formatPercent(getEvasionRate());
  const comboEl = $('a-combo');
  if (comboEl) comboEl.textContent = fmtBondStat(getMianmianPoints());
  const critEl = $('a-crit');
  if (critEl) critEl.textContent = fmtBondStat(getXushiPoints());
  const yijiEl = $('a-yiji');
  if (yijiEl && typeof getYijiPoints === 'function') yijiEl.textContent = fmtBondStat(getYijiPoints());
  const xiejinEl = $('a-xiejin');
  if (xiejinEl && typeof getXiejinPoints === 'function') xiejinEl.textContent = fmtBondStat(getXiejinPoints());
  const bondEl = $('a-bond');
  if (bondEl) bondEl.textContent = fmtBondStat(getBondValue());

  $('a-fist').textContent = Math.round(getTotalFist());
  $('a-blade').textContent = Math.round(getTotalBlade());
  $('a-sword').textContent = Math.round(getTotalSword());
  const changbingEl = $('a-changbing');
  if (changbingEl) changbingEl.textContent = Math.round(getTotalChangbing());
  const qimenEl = $('a-qimen');
  if (qimenEl) qimenEl.textContent = Math.round(getTotalQimen());
  const hiddenEl = $('a-hidden');
  if (hiddenEl) hiddenEl.textContent = Math.round(getTotalHidden());
  const medicineEl = $('a-medicine');
  if (medicineEl) medicineEl.textContent = Math.round(getTotalMedicine());
  const poisonEl = $('a-poison');
  if (poisonEl) poisonEl.textContent = Math.round(getTotalPoison());

  updateSidePanel();
}

/* 武功/技艺卡片 UI 见 skillcards.js */
/* 离线收益系统见 offline.js */
function buildSavePayload() {
  if (!player.surname) return null;
  return {
    player: player,
    battleStage: battle.stage,
    storyFinished: storyFinished,
    storyFlags: storyFlags,
    intelLogs: intelLogs,
    lastActiveAt: Date.now(),
    // 离开页面前正在做的事，供重连恢复与奖励时间计算使用
    offline: {
      fishingActive: !!(fishing.running || fishing.nextStartAt > 0),
      fishingDuration: getFishingDuration(),
      trainingActivity: player.trainingActivity || '',
      paintingActive: isPaintingActive(),
      farmClockMs: typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now(),
      cookingActive: !!cookingState.running,
      cookingRecipe: cookingState.recipe,
      cookingPending: cookingState.running
        ? (cookingState.pending || []).map(it => ({
            recipe: it.recipe || '',
            fishId: it.fishId,
            weight: Number(it.weight) || 0,
            fishQuality: it.fishQuality != null && Number.isFinite(Number(it.fishQuality)) ? Number(it.fishQuality) : null,
            vegId: it.vegId || '',
            vegQuality: it.vegQuality != null && Number.isFinite(Number(it.vegQuality)) ? Number(it.vegQuality) : null
          }))
        : []
    }
  };
}

function saveGame() {
  const data = buildSavePayload();
  if (!data) return;
  try {
    localStorage.setItem('wuxia_save_v1', JSON.stringify(data));
  } catch (err) {}
}

function loadGame() {
  const raw = localStorage.getItem('wuxia_save_v1');
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    if (!data.player || !data.player.surname) return false;

    const savedAt = Number(data.lastActiveAt);
    const snap = data.offline && typeof data.offline === 'object' ? data.offline : null;
    pendingOffline = Number.isFinite(savedAt) && savedAt > 0
      ? {
          at: savedAt,
          ms: Math.max(0, Date.now() - savedAt),
          fishing: snap && snap.fishingActive
            ? { duration: Math.max(1000, Number(snap.fishingDuration) || 0) }
            : null,
          painting: !!(snap && snap.paintingActive),
          cooking: snap && snap.cookingActive && Array.isArray(snap.cookingPending) && snap.cookingPending.length
            ? { recipe: snap.cookingRecipe || 'kaoyu', pending: snap.cookingPending }
            : null
        }
      : null;

    Object.assign(player, data.player);
    if (!Array.isArray(player.skills)) player.skills = [];
    if (!Array.isArray(player.techniques)) player.techniques = [];
    /* 旧存档没有请教次数：按每 5 点医术一次请教反推，已满十次则补发金针渡穴 */
    if (data.player.medicineLessonCount === undefined) {
      const inferredLessons = Math.min(10, Math.floor((Number(player.medicine) || 0) / 5));
      player.medicineLessonCount = Math.max(0, inferredLessons);
      if (inferredLessons >= 10 && !player.techniques.some(t => t && t.id === 'jinzhen')) {
        player.techniques.push({ id: 'jinzhen', name: '金针渡穴', type: '特技' });
      }
    }
    if (data.player.cookCount === undefined) player.cookCount = 0;
    if (!Number.isFinite(Number(player.cookCount)) || Number(player.cookCount) < 0) player.cookCount = 0;
    if (!Array.isArray(player.inventory)) player.inventory = [];
    if (data.player.paintingsDrawn === undefined) {
      player.paintingsDrawn = player.inventory.reduce((acc, it) => (
        it && it.id === 'portrait' ? acc + Math.max(0, Number(it.qty) || 0) : acc
      ), 0);
    }
    if (!Number.isFinite(Number(player.paintingsDrawn)) || Number(player.paintingsDrawn) < 0) player.paintingsDrawn = 0;
    player.paintingsDrawn = Math.floor(Number(player.paintingsDrawn));
    if (!Number.isFinite(Number(player.totalPlayMs)) || Number(player.totalPlayMs) < 0) player.totalPlayMs = 0;
    ensureMinigameStats();
    lastPlayTimeRealAt = Date.now();
    player.inventory = player.inventory.filter(s =>
      s && ITEM_DEFS[s.id] && s.qty > 0
    );

    const SKILL_ID_MIGRATION = { wangba: 'zhenshan' };
    player.skills.forEach(sk => {
      if (SKILL_ID_MIGRATION[sk.id]) sk.id = SKILL_ID_MIGRATION[sk.id];
      if (sk.id === 'zhenshan') sk.name = '震山拳';
      if (!Number.isFinite(sk.exp)) sk.exp = 0;
      if (!Number.isFinite(sk.level) || sk.level < 1) sk.level = 1;
      /* 玄览通微：旧字段 jianweizhizhu 迁移为 jianweizhizhuBase */
      if (sk.jianweizhizhu !== undefined) {
        const legacy = Number(sk.jianweizhizhu);
        if (!Number.isFinite(Number(sk.jianweizhizhuBase))) {
          sk.jianweizhizhuBase = Number.isFinite(legacy) ? legacy : 0;
        }
        delete sk.jianweizhizhu;
      }
      if (!Number.isFinite(sk.jianweizhizhuBase)) sk.jianweizhizhuBase = 0;
      if (!Number.isFinite(sk.studyMinutes)) sk.studyMinutes = 0;
    });
    if (typeof player.studyTargetId !== 'string') player.studyTargetId = '';
    if (player.studyTargetId && !player.skills.some(s => s && s.id === player.studyTargetId)) {
      player.studyTargetId = '';
    }
    /* 旧存档补发九思剑法（初始武功之一） */
    if (!player.skills.some(s => s && s.id === 'jiusi')) {
      player.skills.push({ id: 'jiusi', name: '九思剑法', type: '剑法', level: 1, exp: 0 });
    }
    if (player.trainingSelections && typeof player.trainingSelections === 'object') {
      Object.keys(player.trainingSelections).forEach(k => {
        const v = player.trainingSelections[k];
        if (SKILL_ID_MIGRATION[v]) player.trainingSelections[k] = SKILL_ID_MIGRATION[v];
      });
    }
    if (!player.trainingSelections) player.trainingSelections = { '招式':'zhenshan', '轻功':'', '外功':'qiangshen', '内功':'tanafa' };
    if (typeof player.trainingActivity !== 'string') player.trainingActivity = '';
    if (TRAINING_ACTIVITY[player.trainingActivity]) {
      // 以当前活动配置为准，旧存档也能立即用上新的交互效率
      player.trainingInteractionEfficiency = TRAINING_ACTIVITY[player.trainingActivity].interactionEfficiency;
    } else if (typeof player.trainingInteractionEfficiency !== 'number') {
      player.trainingInteractionEfficiency = 0;
    }
    if (typeof player.trainingOtherBonus !== 'number') player.trainingOtherBonus = 1;
    player.trainingLastTick = Date.now();
    if (typeof player.neiLi !== 'number') player.neiLi = 0;
    if (typeof player.zi !== 'string') player.zi = '';
    if (typeof player.gender !== 'string') player.gender = '男';
    if (typeof player.luck !== 'number') player.luck = 5;
    if (typeof player.bondXiaPuying !== 'number') player.bondXiaPuying = 50;
    if (!Number.isFinite(Number(player.bondXiaPuying)) || Number(player.bondXiaPuying) <= 0) player.bondXiaPuying = 50;
    if (!Number.isFinite(Number(player.bondPeiWenxiu)) || Number(player.bondPeiWenxiu) < 0) player.bondPeiWenxiu = 0;
    if (!Number.isFinite(Number(player.bondDaoMiaomiao)) || Number(player.bondDaoMiaomiao) < 0) player.bondDaoMiaomiao = 0;
    if (!Number.isFinite(Number(player.bondGuXianchan)) || Number(player.bondGuXianchan) < 0) player.bondGuXianchan = 0;
    if (!Number.isFinite(Number(player.bondLongZhen)) || Number(player.bondLongZhen) < 0) player.bondLongZhen = 0;
    if (!Number.isFinite(Number(player.bondXieXiaoju)) || Number(player.bondXieXiaoju) < 0) player.bondXieXiaoju = 0;
    if (!Number.isFinite(Number(player.bondHuangfuQingyue)) || Number(player.bondHuangfuQingyue) < 0) player.bondHuangfuQingyue = 0;
    if (typeof player.companionId !== 'string' || !player.companionId) player.companionId = BOND_SPAR_ID;
    if (typeof player.hidden !== 'number' || !Number.isFinite(player.hidden)) player.hidden = 0;
    if (typeof player.changbing !== 'number' || !Number.isFinite(player.changbing)) player.changbing = 0;
    if (typeof player.qimen !== 'number' || !Number.isFinite(player.qimen)) player.qimen = 0;
    if (typeof player.medicine !== 'number' || !Number.isFinite(player.medicine)) player.medicine = 0;
    if (typeof player.poison !== 'number' || !Number.isFinite(player.poison)) player.poison = 0;
    let medicineLessons = Number(player.medicineLessonCount);
    if (!Number.isFinite(medicineLessons) || medicineLessons < 0) medicineLessons = 0;
    player.medicineLessonCount = Math.floor(medicineLessons);
    if (typeof player.speed !== 'number') player.speed = 0.15;
    if (!Number.isFinite(Number(player.bonusHpRegen)) || Number(player.bonusHpRegen) < 0) player.bonusHpRegen = 0;
    if (!Number.isFinite(Number(player.bonusDR)) || Number(player.bonusDR) < 0) player.bonusDR = 0;
    if (!Number.isFinite(Number(player.bonusYiji)) || Number(player.bonusYiji) < 0) player.bonusYiji = 0;
    if (typeof player.offlineEarnings !== 'boolean') player.offlineEarnings = true;
    const savedBonusMs = Number(player.offlineBonusMs);
    player.offlineBonusMs = Number.isFinite(savedBonusMs) && savedBonusMs > 0 ? savedBonusMs : 0;
    player.offlineBonusPaused = Boolean(player.offlineBonusPaused);
    if (!player.dream || typeof player.dream !== 'object') player.dream = {};
    if (!player.dream.cleared || typeof player.dream.cleared !== 'object') player.dream.cleared = {};
    if (!player.dream.specialClears || typeof player.dream.specialClears !== 'object') player.dream.specialClears = {};
    if (!player.npcLevels || typeof player.npcLevels !== 'object') player.npcLevels = {};
    if (!player.sparCd || typeof player.sparCd !== 'object') player.sparCd = {};
    Object.keys(player.sparCd).forEach(k => {
      if (!Number.isFinite(Number(player.sparCd[k]))) delete player.sparCd[k];
    });
    if (!player.teachCd || typeof player.teachCd !== 'object') player.teachCd = {};
    Object.keys(player.teachCd).forEach(k => {
      if (!Number.isFinite(Number(player.teachCd[k]))) delete player.teachCd[k];
    });
    ensureWuguanState();
    preWuguanStudyAction = null;
    /* 刷新或读档视作打断研习：重置进行中研习进度但不触发冷却 */
    if (player.wuguan.study.active) {
      player.wuguan.study = { active: false, weaponKey: '', progressMs: 0, lastTickAt: 0 };
    }
    battle.stage = data.battleStage || 1;
    battle.enemies = [];
    battle.allies = [];
    battle.over = false;
    battle.forfeited = false;
    battle.sparNpcId = '';
    battle.dreamId = '';
    battle.storyBattleId = '';
    battle.wuguanKind = '';
    battle.whiteRobe = null;
    battle.lastWeirdPoisonAt = 0;
    player.maxHp = getMaxHp();
    player.hp = player.maxHp;

    if (typeof data.storyFinished === 'boolean') {
      storyFinished = data.storyFinished;
    } else if (data.story && data.story.phase === 'done') {
      storyFinished = true;
    } else {
      storyFinished = false;
    }

    if (data.storyFlags && typeof data.storyFlags === 'object') {
      Object.assign(storyFlags, data.storyFlags);
      if (storyFlags.xieXiaojuDone && data.storyFlags.xieXiaojuMisunderstand === undefined) {
        storyFlags.xieXiaojuMisunderstand = (Number(player.bondXieXiaoju) || 0) >= 30;
      }
    }
    if (typeof ensureFarmState === 'function') ensureFarmState();
    const farmClockRef = (snap && Number.isFinite(Number(snap.farmClockMs)) && Number(snap.farmClockMs) > 0)
      ? Number(snap.farmClockMs)
      : savedAt;
    if (Number.isFinite(farmClockRef) && farmClockRef > 0 && player.farm && Array.isArray(player.farm.plots)) {
      player.farm.plots.forEach(p => {
        if (p && p.cropId && Number(p.startAt) > 0) {
          const elapsed = Math.max(0, farmClockRef - Number(p.startAt));
          p.startAt = Date.now() - elapsed;
        }
      });
    }
    if (getFishingTechnique() || storyFlags.fishingUnlocked) ensureFishingTechnique();
    if (getPaodingTechnique() || storyFlags.cookingUnlocked) ensurePaodingTechnique();
    if ((typeof getFarmerTechnique === 'function' && getFarmerTechnique()) || storyFlags.farmUnlocked) {
      if (typeof ensureFarmerTechnique === 'function') ensureFarmerTechnique();
    }
    if (getDanshengTechnique() || storyFlags.danshengUnlocked) ensureDanshengTechnique();

    if (Array.isArray(data.intelLogs)) {
      const now = Date.now();
      intelLogs = data.intelLogs
        .filter(x => x && typeof x.text === 'string')
        .map(x => ({
          time: x.time || currentTimeText(),
          text: x.text,
          cls: x.cls || '',
          tag: x.tag || '',
          ts: Number.isFinite(x.ts) ? x.ts : now
        }));
      pruneIntelLogs(now);
    }
    renderIntel();
    /* 清理旧存档中未解锁羁绊角色的遗留计时，避免后续入队瞬间补算多次修炼与成长 */
    const unlockedOnLoad = getUnlockedBondCharIds();
    Object.keys(player.bonds || {}).forEach(cid => {
      if (unlockedOnLoad.includes(cid)) return;
      const b = player.bonds[cid];
      if (!b || typeof b !== 'object') return;
      b.lastCultAt = 0;
      b.lastGrowthAt = 0;
      b.lastCompanionBondAt = 0;
    });
    ensureAllBondChars();
    getActiveCompanionIds();
    const loadedPaint = ensurePaintingState();
    loadedPaint.active = false;
    loadedPaint.lastTickAt = 0;
    ensureStrategy();
    ensureBondStrategy();

    /* 取消原本的离线结算：将已解锁羁绊角色的修炼/成长/陪伴羁绊计时平移离线时长，避免重连后立刻补算离线期间的羁绊收益 */
    if (pendingOffline && pendingOffline.ms > 0) {
      const now = Date.now();
      unlockedOnLoad.forEach(cid => {
        const b = (player.bonds || {})[cid];
        if (!b || typeof b !== 'object') return;
        ['lastCultAt', 'lastGrowthAt', 'lastCompanionBondAt'].forEach(k => {
          if (Number.isFinite(Number(b[k])) && b[k] > 0) {
            b[k] = Math.min(now, b[k] + pendingOffline.ms);
          } else {
            b[k] = now;
          }
        });
      });
    }

    if (storyFlags.leftVillage && !storyFlags.arrivedCapital) {
      if (typeof cancelFishing === 'function') cancelFishing();
      if (player.trainingActivity && player.trainingActivity !== 'internal') {
        player.trainingActivity = '';
        player.trainingInteractionEfficiency = 0;
        player.trainingLastTick = 0;
      }
    }

    updateMapView();
    updateFishingBtn();
    updateLuoyingBtn();
    updateLiQianyuanNpc();
    updateShutongNpc();
    updateXiaPuyingHomeNpc();
    updateBuSuzhikeNpc();
    updateWhiteRobeNpc();
    updatePeiWenxiuHomeNpc();
    updateDepartBtn();
    updateArriveBtn();
    updateCapitalNpcs();
    renderBag();
    renderBondPanel();
    return true;
  } catch(e) {
    console.error('存档损坏', e);
    return false;
  }
}

function resetGame() {
  if (confirm('确定要重新开始吗？当前所有的进度将会丢失。')) {
    fishing.running = false;
    fishing.nextStartAt = 0;
    resetFishingBtn();

    cookingState.running = false;
    cookingState.selected = {};
    cookingState.pending = [];
    const ov = $('cookingOverlay');
    if (ov) ov.classList.remove('show');
    if (typeof closeFarm === 'function') closeFarm();
    if (typeof closeWuguanModal === 'function') closeWuguanModal();

    localStorage.removeItem('wuxia_save_v1');
    player.surname = '';
    player.givenName = '';
    player.zi = '';
    player.gender = '男';
    player.root = 5;
    player.comp = 5;
    player.luck = 5;
    player.constitution = 3;
    player.neiLi = 0;
    player.skills = [];
    player.techniques = [];
    player.inventory = [];
    player.farm = typeof defaultFarmState === 'function' ? defaultFarmState() : { plots: [] };
    player.wuguan = defaultWuguanState();
    player.medicineLessonCount = 0;
    player.cookCount = 0;
    player.paintingsDrawn = 0;
    player.totalPlayMs = 0;
    player.minigameStats = {
      tetris: { bestScore: 0, bestTime: 0, plays: 0 },
      shaft: { bestScore: 0, bestTime: 0, plays: 0 },
      waterfall: { bestScore: 0, bestTime: 0, plays: 0 },
      inkslash: { bestScore: 0, bestTime: 0, plays: 0 }
    };
    lastPlayTimeRealAt = Date.now();
    if (typeof stopMinigameHard === 'function') stopMinigameHard();
    player.changbing = 0;
    player.qimen = 0;
    player.hidden = 0;
    player.trainingActivity = '';
    player.trainingInteractionEfficiency = 0;
    player.trainingOtherBonus = 1;
    player.trainingLastTick = 0;
    player.trainingSelections = { '招式':'zhenshan', '轻功':'', '外功':'qiangshen', '内功':'tanafa' };

    alloc.root = 5;
    alloc.comp = 5;
    alloc.luck = 5;
    selectedGender = '男';
    document.querySelectorAll('.gender-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.gender === '男');
    });
    $('surname').value = '王';
    $('givenName').value = '二狗';
    $('zi').value = '';
    renderAlloc();

    storyFinished = false;
    mainView = 'story';
    preWuguanStudyAction = null;
    storyFlags.fishingUnlocked = false;
    storyFlags.firstFishCaught = false;
    storyFlags.cookingUnlocked = false;
    storyFlags.chuilunObtained = false;
    storyFlags.luoyingHint = false;
    storyFlags.luoyingDone = false;
    storyFlags.qingyuanObtained = false;
    storyFlags.liQianyuanUnlocked = false;
    storyFlags.liQianyuanTalked = false;
    storyFlags.liQianyuanDefeated = false;
    storyFlags.xuanlanLearned = false;
    storyFlags.fishRefusedOnce = false;
    storyFlags.fishCookedBond = false;
    storyFlags.fishReviewDone = false;
    storyFlags.huomaiLearned = false;
    storyFlags.homeTalkDone = false;
    storyFlags.peiAskedBrother = false;
    storyFlags.peiAskedBreak = false;
    storyFlags.peiAskedLotus = false;
    storyFlags.peiSparDone = false;
    storyFlags.peiSparWinBond = false;
    storyFlags.peiLeaveBond = false;
    storyFlags.whiteRobeRetryReady = false;
    storyFlags.peiStoryDone = false;
    storyFlags.peiPostTalkDone = false;
    storyFlags.departUnlocked = false;
    storyFlags.leftVillage = false;
    storyFlags.arrivedCapital = false;
    storyFlags.capitalPeiTalkDone = false;
    storyFlags.farmUnlocked = false;
    storyFlags.qingchengDiziDefeated = false;
    storyFlags.qingchengShishuRan = false;
    storyFlags.qingchengShishuDefeated = false;
    storyFlags.shishuSpared = false;
    storyFlags.daoMiaomiaoFought = false;
    storyFlags.daoMiaomiaoDefeated = false;
    storyFlags.yuxuObtained = false;
    storyFlags.yuxuFirstGranted = false;
    storyFlags.tianjieStumbleDone = false;
    storyFlags.tianjieFengnianlouDone = false;
    storyFlags.airCujuSwitch = false;
    storyFlags.capitalPeiReturnDone = false;
    storyFlags.xieXiaojuDone = false;
    storyFlags.xieXiaojuPreempt = false;
    storyFlags.xieXiaojuMisunderstand = false;
    storyFlags.capitalPeiXieTalkDone = false;
    storyFlags.xieChatStoryDone = false;
    storyFlags.xieLearnEroticBond = false;
    storyFlags.danshengUnlocked = false;
    storyFlags.xieXiaojuBondUnlocked = false;
    storyFlags.farewellTiezhu = false;
    storyFlags.farewellShip = false;
    storyFlags.farewellDaifu = false;
    storyFlags.farewellDaifuJinzhen = false;
    storyFlags.farewellLiQianyuan = false;
    storyFlags.farewellShutong = false;
    storyFlags.farewellShutongExtort = false;
    storyFlags.carriagePeiAboutBond = false;
    storyFlags.carriagePeiLotusBond = false;
    storyFlags.anmintangIntroDone = false;
    storyFlags.anmintangJokeDone = false;
    storyFlags.qingnangObtained = false;
    anmintangHelpState = null;
    pendingLuoyingHint = false;
    closeDepartModal();
    closeArriveModal();
    player.bondXiaPuying = 50;
    player.bondPeiWenxiu = 0;
    player.bondDaoMiaomiao = 0;
    player.bondGuXianchan = 0;
    player.bondLongZhen = 0;
    player.bondXieXiaoju = 0;
    player.bondHuangfuQingyue = 0;
    player.companionId = BOND_SPAR_ID;
    player.companionIds = [BOND_SPAR_ID];
    player.painting = { active: false, targetId: '', style: 'chuchen', lastTickAt: 0, progressMs: 0 };
    player.fist = 0;
    player.blade = 0;
    player.sword = 0;
    player.changbing = 0;
    player.qimen = 0;
    player.hidden = 0;
    player.medicine = 0;
    player.poison = 0;
    player.medicineLessonCount = 0;
    player.constitution = 3;
    player.speed = 0.15;
    player.bonusHpRegen = 0;
    player.bonusDR = 0;
    player.bonusYiji = 0;
    player.offlineEarnings = true;
    player.offlineBonusMs = 0;
    player.offlineBonusPaused = false;
    if (typeof resetOfflineClock === 'function') resetOfflineClock();
    if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
    player.dream = { cleared: {}, specialClears: {} };
    player.npcLevels = {};
    player.sparCd = {};
    player.teachCd = {};
    player.strategy = defaultStrategy();
    player.bondStrategy = defaultStrategy();
    player.bondStrategies = { xiaPuying: player.bondStrategy };
    player.studyTargetId = '';
    resetBondChar();
    if (dialogTimer) { clearInterval(dialogTimer); dialogTimer = null; }
    $('dialogText').innerHTML = '';
    $('dialogOptions').innerHTML = '';
    $('dialogOptions').classList.remove('show');
    updateMapView();
    updateFishingBtn();
    updateLuoyingBtn();
    updateLiQianyuanNpc();
    updateShutongNpc();
    updateXiaPuyingHomeNpc();
    updateBuSuzhikeNpc();
    updatePeiWenxiuHomeNpc();
    updateDepartBtn();
    updateArriveBtn();
    updateCapitalNpcs();
    renderBag();

    intelLogs = [];
    renderIntel();

    clearStoryBattleEndTimer();
    pauseBattle();
    battle.stage = 1;
    battle.enemies = [];
    battle.allies = [];
    battle.over = false;
    battle.forfeited = false;
    battle.sparNpcId = '';
    battle.dreamId = '';
    battle.storyBattleId = '';
    battle.whiteRobe = null;
    battle.lastWeirdPoisonAt = 0;

    const menuEl = $('menuScreen');
    if (menuEl) menuEl.classList.remove('active');
    $('gameScreen').classList.remove('active');
    $('createScreen').classList.add('active');
    if (typeof refreshMenuState === 'function') refreshMenuState();
  }
}

$('resetBtn').addEventListener('click', resetGame);
window.addEventListener('beforeunload', () => {
  tickOnlinePlayTime();
  saveGame();
});

/* ================= 存档导出与导入 ================= */
let pendingImportSaveData = null;

function decodeSaveText(raw) {
  const trimmed = String(raw == null ? '' : raw).trim();
  if (!trimmed) return null;
  let parsed = null;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    try {
      const bin = atob(trimmed.replace(/\s+/g, ''));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const jsonStr = new TextDecoder().decode(bytes);
      parsed = JSON.parse(jsonStr);
    } catch (e2) {
      return null;
    }
  }
  if (!parsed || typeof parsed !== 'object') return null;
  if (!parsed.player || typeof parsed.player !== 'object') return null;
  if (typeof parsed.player.surname !== 'string' || !parsed.player.surname.trim()) return null;
  return parsed;
}

function exportSaveFile() {
  const payload = buildSavePayload();
  if (!payload) {
    showToast('当前暂无角色存档可导出');
    return;
  }
  const text = JSON.stringify(payload, null, 2);
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const fullName = (player.surname || '') + (player.givenName || '');
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `wuxia_save_${fullName || 'backup'}_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('存档文件已导出');
}

function openSaveTransferModal() {
  const modal = $('saveTransferModal');
  if (!modal) return;
  const textarea = $('saveTransferText');
  if (textarea) {
    const payload = buildSavePayload();
    textarea.value = payload ? JSON.stringify(payload) : '';
  }
  modal.classList.add('show');
}

function closeSaveTransferModal() {
  const modal = $('saveTransferModal');
  if (modal) modal.classList.remove('show');
}

function copySaveTextFromModal() {
  const textarea = $('saveTransferText');
  const payload = buildSavePayload();
  if (!payload) {
    showToast('当前暂无角色存档可导出');
    return;
  }
  const text = JSON.stringify(payload);
  if (textarea) {
    textarea.value = text;
    textarea.focus();
    textarea.select();
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(() => {
      showToast('存档文本已复制到剪贴板');
    }).catch(() => {
      try {
        if (document.execCommand('copy')) showToast('存档文本已复制到剪贴板');
        else showToast('已生成存档文本，请手动复制');
      } catch (err) {
        showToast('已生成存档文本，请手动复制');
      }
    });
    return;
  }
  try {
    if (document.execCommand('copy')) showToast('存档文本已复制到剪贴板');
    else showToast('已生成存档文本，请手动复制');
  } catch (err) {
    showToast('已生成存档文本，请手动复制');
  }
}

function openSaveImportConfirm(data) {
  pendingImportSaveData = data;
  const modal = $('saveImportConfirmModal');
  if (!modal) {
    applyImportedSave(data);
    return;
  }
  const desc = $('saveImportConfirmDesc');
  if (desc) {
    const name = `${data.player.surname || ''}${data.player.givenName || ''}`.trim() || '未知侠客';
    desc.textContent = `确认导入角色【${name}】的存档吗？导入后将直接覆盖当前角色进度。`;
  }
  modal.classList.add('show');
}

function closeSaveImportConfirm() {
  pendingImportSaveData = null;
  const modal = $('saveImportConfirmModal');
  if (modal) modal.classList.remove('show');
}

function requestImportSaveText(rawText) {
  const parsed = decodeSaveText(rawText);
  if (!parsed) {
    showToast('存档内容无效或格式错误');
    return false;
  }
  openSaveImportConfirm(parsed);
  return true;
}

function applyImportedSave(data) {
  if (!data || typeof data !== 'object' || !data.player || !data.player.surname) {
    showToast('存档数据无效，导入失败');
    return false;
  }

  clearStoryBattleEndTimer();
  pauseBattle();
  stopBattleEngine();
  battle.enemies = [];
  battle.allies = [];
  battle.over = false;
  battle.forfeited = false;
  battle.sparNpcId = '';
  battle.dreamId = '';
  battle.storyBattleId = '';
  battle.wuguanKind = '';
  battle.whiteRobe = null;
  battle.lastWeirdPoisonAt = 0;
  battle.pozhan = 0;

  if (typeof cancelFishing === 'function') cancelFishing();
  else {
    fishing.running = false;
    fishing.nextStartAt = 0;
    if (typeof resetFishingBtn === 'function') resetFishingBtn();
  }

  if (typeof cookingState !== 'undefined' && cookingState) {
    cookingState.running = false;
    cookingState.selected = {};
    cookingState.pending = [];
  }
  const cookOv = $('cookingOverlay');
  if (cookOv) cookOv.classList.remove('show');
  if (typeof closeFarm === 'function') closeFarm();

  if (dialogTimer) { clearInterval(dialogTimer); dialogTimer = null; }
  dialogSkipFn = null;
  waitClickActive = false;

  ['bagModal', 'bondModal', 'departModal', 'arriveModal', 'wuguanModal', 'farmOverlay', 'farmPickerModal', 'farmConfirmModal', 'strategyOverlay', 'bondBattleStrategyOverlay', 'studyOverlay', 'wikiOverlay', 'saveTransferModal', 'saveImportConfirmModal'].forEach(id => {
    const el = $(id);
    if (el) el.classList.remove('show');
  });

  Object.keys(storyFlags).forEach(k => { storyFlags[k] = false; });
  pendingLuoyingHint = false;
  intelLogs = [];

  const copyPayload = Object.assign({}, data, { lastActiveAt: Date.now() });
  try {
    localStorage.setItem('wuxia_save_v1', JSON.stringify(copyPayload));
  } catch (err) {
    showToast('写入本地存储失败');
    return false;
  }

  if (!loadGame()) {
    showToast('存档解析失败，未能导入');
    return false;
  }

  pendingOffline = null;
  if (typeof resetOfflineClock === 'function') resetOfflineClock();
  const impClk = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  lastStudyTickAt = impClk;
  lastBondNeiLiTime = impClk;
  if (typeof lastNeiLiTime !== 'undefined') lastNeiLiTime = impClk;
  if (typeof lastTrainingClockMs !== 'undefined') lastTrainingClockMs = 0;

  mainView = storyFinished ? 'village' : 'story';
  const menuEl = $('menuScreen');
  if (menuEl) menuEl.classList.remove('active');
  $('createScreen').classList.remove('active');
  $('gameScreen').classList.add('active');

  updateAttrUI();
  renderSkills();
  renderTechniques();
  if (typeof renderCombatTechniques === 'function') renderCombatTechniques();
  renderBag();
  renderBondPanel();
  if (typeof renderDreamPanel === 'function') renderDreamPanel();
  renderSettings();
  renderBattleIdle();
  updateTrainingUI();
  updateNeiLiDisplays();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  switchTab('settings');
  saveGame();
  showToast('存档导入成功');
  return true;
}

const exportSaveFileBtnEl = $('exportSaveFileBtn');
if (exportSaveFileBtnEl) {
  exportSaveFileBtnEl.addEventListener('click', exportSaveFile);
}
const importSaveFileBtnEl = $('importSaveFileBtn');
const importSaveFileInputEl = $('importSaveFileInput');
if (importSaveFileBtnEl && importSaveFileInputEl) {
  importSaveFileBtnEl.addEventListener('click', () => {
    importSaveFileInputEl.value = '';
    importSaveFileInputEl.click();
  });
  importSaveFileInputEl.addEventListener('change', () => {
    const file = importSaveFileInputEl.files && importSaveFileInputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => requestImportSaveText(String(reader.result || ''));
    reader.onerror = () => showToast('读取存档文件失败');
    reader.readAsText(file, 'utf-8');
  });
}
const openSaveTextModalBtnEl = $('openSaveTextModalBtn');
if (openSaveTextModalBtnEl) {
  openSaveTextModalBtnEl.addEventListener('click', openSaveTransferModal);
}
const copySaveTextBtnEl = $('copySaveTextBtn');
if (copySaveTextBtnEl) {
  copySaveTextBtnEl.addEventListener('click', copySaveTextFromModal);
}
const applySaveTextBtnEl = $('applySaveTextBtn');
if (applySaveTextBtnEl) {
  applySaveTextBtnEl.addEventListener('click', () => {
    const textarea = $('saveTransferText');
    requestImportSaveText(textarea ? textarea.value : '');
  });
}
const closeSaveTextModalBtnEl = $('closeSaveTextModalBtn');
if (closeSaveTextModalBtnEl) {
  closeSaveTextModalBtnEl.addEventListener('click', closeSaveTransferModal);
}
const saveTransferModalEl = $('saveTransferModal');
if (saveTransferModalEl) {
  saveTransferModalEl.addEventListener('click', e => {
    if (e.target === saveTransferModalEl) closeSaveTransferModal();
  });
}
const saveImportConfirmBtnEl = $('saveImportConfirmBtn');
if (saveImportConfirmBtnEl) {
  saveImportConfirmBtnEl.addEventListener('click', () => {
    const data = pendingImportSaveData;
    closeSaveImportConfirm();
    if (data) applyImportedSave(data);
  });
}
const saveImportCancelBtnEl = $('saveImportCancelBtn');
if (saveImportCancelBtnEl) {
  saveImportCancelBtnEl.addEventListener('click', closeSaveImportConfirm);
}
const saveImportConfirmModalEl = $('saveImportConfirmModal');
if (saveImportConfirmModalEl) {
  saveImportConfirmModalEl.addEventListener('click', e => {
    if (e.target === saveImportConfirmModalEl) closeSaveImportConfirm();
  });
}

function applyFontSettings(save = false) {
  const size = Number($('fontSize').value || 1.1);
  document.documentElement.style.setProperty('--font-scale', size);
  $('fontSizeValue').textContent = Math.round(size * 100) + '%';
  if (save) {
    try { localStorage.setItem('wuxia_ui_settings', JSON.stringify({ size })); } catch(e) {}
  }
}
function loadFontSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('wuxia_ui_settings') || '{}');
    if (saved.size) $('fontSize').value = Math.min(1.4, Math.max(1, Number(saved.size)));
  } catch(e) {}
  applyFontSettings(false);
}
$('fontSize').addEventListener('input', () => applyFontSettings(true));
loadFontSettings();

function renderSettings() {
  const toggle = $('offlineEarningsToggle');
  if (toggle) toggle.checked = player.offlineEarnings !== false;
  const pauseToggle = $('offlineBonusPauseToggle');
  if (pauseToggle) pauseToggle.checked = Boolean(player.offlineBonusPaused);
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
}

const offlineEarningsToggleEl = $('offlineEarningsToggle');
if (offlineEarningsToggleEl) {
  offlineEarningsToggleEl.addEventListener('change', () => {
    player.offlineEarnings = !!offlineEarningsToggleEl.checked;
    saveGame();
    showToast(player.offlineEarnings ? '离线奖励时间已开启' : '离线奖励时间已关闭');
  });
}

const offlineBonusPauseToggleEl = $('offlineBonusPauseToggle');
if (offlineBonusPauseToggleEl) {
  offlineBonusPauseToggleEl.addEventListener('change', () => {
    if (typeof setOfflineBonusPaused === 'function') {
      setOfflineBonusPaused(!!offlineBonusPauseToggleEl.checked);
    } else {
      player.offlineBonusPaused = !!offlineBonusPauseToggleEl.checked;
      saveGame();
    }
  });
}

const offlineBonusBadgeEl = $('offlineBonusBadge');
if (offlineBonusBadgeEl) {
  offlineBonusBadgeEl.addEventListener('click', () => {
    if (typeof toggleOfflineBonusPause === 'function') toggleOfflineBonusPause();
  });
}

function switchTab(tab) {
  document.querySelectorAll('.topbar button').forEach(b => {
    if(b.dataset.tab) b.classList.toggle('active', b.dataset.tab === tab);
  });
  $('mainTab').classList.toggle('hidden', tab !== 'main');
  $('attrTab').classList.toggle('hidden', tab !== 'attr');
  $('skillTab').classList.toggle('hidden', tab !== 'skill');
  $('techniqueTab').classList.toggle('hidden', tab !== 'technique');
  $('battleTab').classList.toggle('hidden', tab !== 'battle');
  $('bondTab').classList.toggle('hidden', tab !== 'bond');
  $('dreamTab').classList.toggle('hidden', tab !== 'dream');
  $('bagTab').classList.toggle('hidden', tab !== 'bag');
  const statsTabEl = $('statsTab');
  if (statsTabEl) statsTabEl.classList.toggle('hidden', tab !== 'stats');
  $('settingsTab').classList.toggle('hidden', tab !== 'settings');
  const mgTabEl = $('minigameTab');
  if (mgTabEl) mgTabEl.classList.toggle('hidden', tab !== 'minigame');

  if (tab !== 'minigame' && typeof pauseMinigameIfActive === 'function') {
    pauseMinigameIfActive();
  }

  if (tab === 'main') renderMainTab();
  if (tab === 'attr') updateAttrUI();
  if (tab === 'skill') renderSkills();
  if (tab === 'technique') renderTechniques();
  if (tab === 'bag') renderBag();
  if (tab === 'bond') renderBondPanel();
  if (tab === 'dream') renderDreamPanel();
  if (tab === 'stats') renderStatsPanel();
  if (tab === 'settings') renderSettings();
  if (tab === 'minigame' && typeof renderMinigameTab === 'function') renderMinigameTab();

  if (tab === 'battle') {
    if (!battle.enemies.length) {
      renderBattleIdle();
    } else {
      updateBattleUI();
      if (!battle.over) resumeBattle();
    }
  } else if (battleActive()) {
    if (!battleRunning) resumeBattle();
  }
}

document.querySelectorAll('.topbar button').forEach(btn => {
  if(btn.dataset.tab) {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  }
});

$('battlePauseBtn').addEventListener('click', () => {
  const btn = $('battlePauseBtn');
  if (battleRunning) {
    pauseBattle();
    btn.textContent = '恢 复 战 斗';
  } else {
    resumeBattle();
    btn.textContent = '暂 停 战 斗';
  }
});

$('battleLeaveBtn').addEventListener('click', () => {
  clearStoryBattleEndTimer();
  pauseBattle();
  battle.enemies = [];
  battle.allies = [];
  battle.over = false;
  battle.forfeited = false;
  battle.sparNpcId = '';
  battle.dreamId = '';
  battle.storyBattleId = '';
  battle.wuguanKind = '';
  battle.whiteRobe = null;
  battle.lastWeirdPoisonAt = 0;
  battle.pozhan = 0;
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) { forfeitBtn.style.display = 'none'; forfeitBtn.textContent = '放 弃 战 斗'; }
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) { pauseBtn.style.display = 'none'; pauseBtn.textContent = '暂 停 战 斗'; }
  if (typeof restorePreBattleAction === 'function') restorePreBattleAction();
  renderBattleIdle();
  switchTab('main');
});

let forfeitConfirmAt = 0;
$('battleForfeitBtn').addEventListener('click', () => {
  if (!battleActive()) return;
  const btn = $('battleForfeitBtn');
  if (Date.now() >= forfeitConfirmAt) {
    forfeitConfirmAt = Date.now() + 2500;
    if (btn) btn.textContent = '再点一次确认放弃';
    setTimeout(() => {
      if (btn && Date.now() >= forfeitConfirmAt) btn.textContent = '放 弃 战 斗';
    }, 2600);
    return;
  }
  forfeitConfirmAt = 0;
  if (btn) btn.textContent = '放 弃 战 斗';
  forfeitBattle();
});

$('startBtn').addEventListener('click', () => {
  const surname = $('surname').value.trim();
  const givenName = $('givenName').value.trim();
  const zi = $('zi').value.trim();
  if (!surname || !givenName || !zi || remainPoints() !== 0) return;

  preWuguanStudyAction = null;

  storyFlags.fishingUnlocked = false;
  storyFlags.firstFishCaught = false;
  storyFlags.cookingUnlocked = false;
  storyFlags.chuilunObtained = false;
  storyFlags.luoyingHint = false;
  storyFlags.luoyingDone = false;
  storyFlags.qingyuanObtained = false;
  storyFlags.fishRefusedOnce = false;
  storyFlags.fishCookedBond = false;
  storyFlags.fishReviewDone = false;
  storyFlags.huomaiLearned = false;
  storyFlags.homeTalkDone = false;
  storyFlags.xuanlanLearned = false;
  storyFlags.peiAskedBrother = false;
  storyFlags.peiAskedBreak = false;
  storyFlags.peiAskedLotus = false;
  storyFlags.peiSparDone = false;
  storyFlags.peiSparWinBond = false;
  storyFlags.peiLeaveBond = false;
  storyFlags.whiteRobeRetryReady = false;
  storyFlags.peiStoryDone = false;
  storyFlags.peiPostTalkDone = false;
  storyFlags.departUnlocked = false;
  storyFlags.leftVillage = false;
  storyFlags.arrivedCapital = false;
  storyFlags.capitalPeiTalkDone = false;
  storyFlags.farmUnlocked = false;
  storyFlags.qingchengDiziDefeated = false;
  storyFlags.qingchengShishuRan = false;
  storyFlags.qingchengShishuDefeated = false;
  storyFlags.shishuSpared = false;
  storyFlags.daoMiaomiaoFought = false;
  storyFlags.daoMiaomiaoDefeated = false;
  storyFlags.yuxuObtained = false;
  storyFlags.yuxuFirstGranted = false;
  storyFlags.tianjieStumbleDone = false;
  storyFlags.tianjieFengnianlouDone = false;
  storyFlags.airCujuSwitch = false;
  storyFlags.capitalPeiReturnDone = false;
  storyFlags.xieXiaojuDone = false;
  storyFlags.xieXiaojuPreempt = false;
  storyFlags.xieXiaojuMisunderstand = false;
  storyFlags.capitalPeiXieTalkDone = false;
  storyFlags.xieChatStoryDone = false;
  storyFlags.xieLearnEroticBond = false;
  storyFlags.danshengUnlocked = false;
  storyFlags.xieXiaojuBondUnlocked = false;
  storyFlags.farewellTiezhu = false;
  storyFlags.farewellShip = false;
  storyFlags.farewellDaifu = false;
  storyFlags.farewellDaifuJinzhen = false;
  storyFlags.farewellLiQianyuan = false;
  storyFlags.farewellShutong = false;
  storyFlags.farewellShutongExtort = false;
  storyFlags.carriagePeiAboutBond = false;
  storyFlags.carriagePeiLotusBond = false;
  pendingLuoyingHint = false;

  player.surname = surname;
  player.givenName = givenName;
  player.zi = zi;
  player.gender = selectedGender;
  player.root = alloc.root;
  player.comp = alloc.comp;
  player.luck = alloc.luck;
  player.constitution = 3;
  player.fist = 0;
  player.blade = 0;
  player.sword = 0;
  player.changbing = 0;
  player.qimen = 0;
  player.hidden = 0;
  player.medicine = 0;
  player.poison = 0;
  player.medicineLessonCount = 0;
  player.cookCount = 0;
  player.paintingsDrawn = 0;
  player.totalPlayMs = 0;
  player.minigameStats = {
    tetris: { bestScore: 0, bestTime: 0, plays: 0 },
    shaft: { bestScore: 0, bestTime: 0, plays: 0 },
    waterfall: { bestScore: 0, bestTime: 0, plays: 0 },
    inkslash: { bestScore: 0, bestTime: 0, plays: 0 }
  };
  lastPlayTimeRealAt = Date.now();
  player.neiLi = 0;
  player.bonusHpRegen = 0;
  player.bonusDR = 0;
  player.bonusYiji = 0;
  player.offlineEarnings = true;
  player.offlineBonusMs = 0;
  player.offlineBonusPaused = false;
  if (typeof resetOfflineClock === 'function') resetOfflineClock();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  const startClk = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  lastStudyTickAt = startClk;
  lastBondNeiLiTime = startClk;
  if (typeof lastNeiLiTime !== 'undefined') lastNeiLiTime = startClk;
  if (typeof lastTrainingClockMs !== 'undefined') lastTrainingClockMs = 0;
  player.dream = { cleared: {}, specialClears: {} };
  player.teachCd = {};
  player.trainingActivity = '';
  player.trainingInteractionEfficiency = 0;
  player.trainingOtherBonus = 1;
  player.trainingSelections = { '招式':'zhenshan', '轻功':'', '外功':'qiangshen', '内功':'tanafa' };
  player.trainingLastTick = Date.now();
  player.inventory = [];
  player.farm = typeof defaultFarmState === 'function' ? defaultFarmState() : { plots: [] };
  player.wuguan = defaultWuguanState();
  player.techniques = [];
  player.bondXiaPuying = 50;
  player.bondPeiWenxiu = 0;
  player.bondDaoMiaomiao = 0;
  player.bondGuXianchan = 0;
  player.bondLongZhen = 0;
  player.bondXieXiaoju = 0;
  player.bondHuangfuQingyue = 0;
  anmintangHelpState = null;
  player.companionId = BOND_SPAR_ID;
  player.companionIds = [BOND_SPAR_ID];
  player.painting = { active: false, targetId: '', style: 'chuchen', lastTickAt: 0, progressMs: 0 };
  resetBondChar();
  player.strategy = defaultStrategy();
  player.bondStrategy = defaultStrategy();
  player.bondStrategies = { xiaPuying: player.bondStrategy };
  player.speed = 0.15;
  initSkills();
  player.maxHp = getMaxHp();
  player.hp = player.maxHp;

  storyFinished = false;
  mainView = 'story';

  intelLogs = [];
  renderIntel();

  saveGame();

  $('createScreen').classList.remove('active');
  $('gameScreen').classList.add('active');

  updateAttrUI();
  renderSkills();
  renderBondPanel();
  updateMapView();
  updateFishingBtn();
  updateLuoyingBtn();
  updateLiQianyuanNpc();
  updateShutongNpc();
  updateXiaPuyingHomeNpc();
  updateBuSuzhikeNpc();
  updatePeiWenxiuHomeNpc();
  updateDepartBtn();
  updateArriveBtn();
  updateCapitalNpcs();
  switchTab('main');
});

const skillTechBtnEl = $('skillTechBtn');
if (skillTechBtnEl) {
  skillTechBtnEl.addEventListener('click', () => {
    const panel = $('skillCombatTechPanel');
    if (!panel) return;
    const opening = panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !opening);
    skillTechBtnEl.classList.toggle('active', opening);
    if (opening) renderCombatTechniques();
  });
}
const skillStrategyBtnEl = $('skillStrategyBtn');
if (skillStrategyBtnEl) {
  skillStrategyBtnEl.addEventListener('click', openStrategy);
}
const strategyCloseBtnEl = $('strategyCloseBtn');
if (strategyCloseBtnEl) {
  strategyCloseBtnEl.addEventListener('click', closeStrategy);
}
const strategySaveBtnEl = $('strategySaveBtn');
if (strategySaveBtnEl) {
  strategySaveBtnEl.addEventListener('click', saveStrategyFromUI);
}
const strategyOverlayEl = $('strategyOverlay');
if (strategyOverlayEl) {
  strategyOverlayEl.addEventListener('click', e => {
    if (e.target === strategyOverlayEl) closeStrategy();
  });
}

const bondBattleStrategyBtnEl = $('bondBattleStrategyBtn');
if (bondBattleStrategyBtnEl) {
  bondBattleStrategyBtnEl.addEventListener('click', openBondBattleStrategy);
}
const bondBattleStrategyCloseBtnEl = $('bondBattleStrategyCloseBtn');
if (bondBattleStrategyCloseBtnEl) {
  bondBattleStrategyCloseBtnEl.addEventListener('click', closeBondBattleStrategy);
}
const bondBattleStrategySaveBtnEl = $('bondBattleStrategySaveBtn');
if (bondBattleStrategySaveBtnEl) {
  bondBattleStrategySaveBtnEl.addEventListener('click', saveBondBattleStrategyFromUI);
}
const bondBattleStrategyOverlayEl = $('bondBattleStrategyOverlay');
if (bondBattleStrategyOverlayEl) {
  bondBattleStrategyOverlayEl.addEventListener('click', e => {
    if (e.target === bondBattleStrategyOverlayEl) closeBondBattleStrategy();
  });
}

const skillStudyBtnEl = $('skillStudyBtn');
if (skillStudyBtnEl) {
  skillStudyBtnEl.addEventListener('click', openStudy);
}
const studyCloseBtnEl = $('studyCloseBtn');
if (studyCloseBtnEl) {
  studyCloseBtnEl.addEventListener('click', closeStudy);
}
const studyOverlayEl = $('studyOverlay');
if (studyOverlayEl) {
  studyOverlayEl.addEventListener('click', e => {
    if (e.target === studyOverlayEl) closeStudy();
  });
}
const studyListEl = $('studyList');
if (studyListEl) {
  studyListEl.addEventListener('click', e => {
    const row = e.target.closest('.study-row');
    if (!row) return;
    selectStudyTarget(row.dataset.skillId);
  });
}

/* ================= 主菜单 ================= */
function peekLocalSaveSummary() {
  try {
    const raw = localStorage.getItem('wuxia_save_v1');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.player || !data.player.surname) return null;
    const name = `${String(data.player.surname || '')}${String(data.player.givenName || '')}`;
    const zi = String(data.player.zi || '').trim();
    return { name, zi, savedAt: Number(data.lastActiveAt) || 0 };
  } catch (err) {
    return null;
  }
}

function refreshMenuState() {
  const summary = peekLocalSaveSummary();
  const hasSave = !!summary;
  const newBtn = $('menuNewGameBtn');
  if (newBtn) {
    newBtn.classList.toggle('menu-btn-primary', !hasSave);
    newBtn.classList.toggle('menu-btn-secondary', hasSave);
  }
  const loadBtn = $('menuLoadGameBtn');
  if (loadBtn) {
    loadBtn.disabled = !hasSave;
    loadBtn.classList.toggle('menu-btn-primary', hasSave);
    loadBtn.classList.toggle('menu-btn-secondary', !hasSave);
  }
  const metaEl = $('menuSaveMeta');
  if (metaEl) {
    metaEl.textContent = summary
      ? `本地存档 · ${summary.name}${summary.zi ? `（字${summary.zi}）` : ''}`
      : '暂无本地存档';
  }
}

function showMenuScreen() {
  closeMenuNewConfirm();
  const menuEl = $('menuScreen');
  const createEl = $('createScreen');
  const gameEl = $('gameScreen');
  if (createEl) createEl.classList.remove('active');
  if (gameEl) gameEl.classList.remove('active');
  if (menuEl) menuEl.classList.add('active');
  refreshMenuState();
}

function closeMenuNewConfirm() {
  const ov = $('menuNewConfirmOverlay');
  if (ov) ov.classList.remove('show');
}

function openMenuNewConfirm(summary) {
  const txt = $('menuNewConfirmText');
  if (txt) {
    txt.textContent = summary && summary.name
      ? `检测到已有存档「${summary.name}」，创建新角色并踏入江湖后将覆盖原存档，确定要开始新游戏吗？`
      : '检测到已有本地存档，创建新角色并踏入江湖后将覆盖原存档，确定要开始新游戏吗？';
  }
  const ov = $('menuNewConfirmOverlay');
  if (ov) ov.classList.add('show');
}

function enterCreateScreenFromMenu() {
  closeMenuNewConfirm();
  alloc.root = 5;
  alloc.comp = 5;
  alloc.luck = 5;
  selectedGender = '男';
  document.querySelectorAll('.gender-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.gender === '男');
  });
  const surnameEl = $('surname');
  const givenEl = $('givenName');
  const ziEl = $('zi');
  if (surnameEl) surnameEl.value = '王';
  if (givenEl) givenEl.value = '二狗';
  if (ziEl) ziEl.value = '';
  renderAlloc();

  const menuEl = $('menuScreen');
  const createEl = $('createScreen');
  const gameEl = $('gameScreen');
  if (menuEl) menuEl.classList.remove('active');
  if (gameEl) gameEl.classList.remove('active');
  if (createEl) createEl.classList.add('active');
}

function loadGameFromMenu() {
  if (!loadGame()) {
    refreshMenuState();
    showToast('暂无可读取的本地存档');
    return false;
  }
  const offlineReport = consumePendingOffline();
  const bootClk = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  lastStudyTickAt = bootClk;
  lastBondNeiLiTime = bootClk;
  if (typeof lastNeiLiTime !== 'undefined') lastNeiLiTime = bootClk;
  if (typeof lastTrainingClockMs !== 'undefined') lastTrainingClockMs = 0;
  mainView = storyFinished ? 'village' : 'story';

  const menuEl = $('menuScreen');
  if (menuEl) menuEl.classList.remove('active');
  $('createScreen').classList.remove('active');
  $('gameScreen').classList.add('active');

  updateAttrUI();
  renderSkills();
  renderTechniques();
  if (typeof renderCombatTechniques === 'function') renderCombatTechniques();
  renderBag();
  renderBondPanel();
  if (typeof renderDreamPanel === 'function') renderDreamPanel();
  renderSettings();
  renderBattleIdle();
  renderIntel();
  updateNeiLiDisplays();
  updateFishingBtn();
  updateLuoyingBtn();
  if (typeof updateWuguanUI === 'function') updateWuguanUI();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  switchTab('main');
  if (offlineReport) {
    if (typeof showOfflineBonusNotice === 'function') showOfflineBonusNotice(offlineReport);
    else if (typeof showOfflineReport === 'function') showOfflineReport(offlineReport);
  }
  return true;
}

const menuNewGameBtnEl = $('menuNewGameBtn');
if (menuNewGameBtnEl) {
  menuNewGameBtnEl.addEventListener('click', () => {
    const summary = peekLocalSaveSummary();
    if (summary) openMenuNewConfirm(summary);
    else enterCreateScreenFromMenu();
  });
}
const menuLoadGameBtnEl = $('menuLoadGameBtn');
if (menuLoadGameBtnEl) {
  menuLoadGameBtnEl.addEventListener('click', loadGameFromMenu);
}
const createBackMenuBtnEl = $('createBackMenuBtn');
if (createBackMenuBtnEl) {
  createBackMenuBtnEl.addEventListener('click', showMenuScreen);
}
const menuNewConfirmBtnEl = $('menuNewConfirmBtn');
if (menuNewConfirmBtnEl) {
  menuNewConfirmBtnEl.addEventListener('click', enterCreateScreenFromMenu);
}
const menuNewCancelBtnEl = $('menuNewCancelBtn');
if (menuNewCancelBtnEl) {
  menuNewCancelBtnEl.addEventListener('click', closeMenuNewConfirm);
}
const menuNewCancelTopBtnEl = $('menuNewCancelTopBtn');
if (menuNewCancelTopBtnEl) {
  menuNewCancelTopBtnEl.addEventListener('click', closeMenuNewConfirm);
}
const menuNewConfirmOverlayEl = $('menuNewConfirmOverlay');
if (menuNewConfirmOverlayEl) {
  menuNewConfirmOverlayEl.addEventListener('click', e => {
    if (e.target === menuNewConfirmOverlayEl) closeMenuNewConfirm();
  });
}

function bootGame() {
  showMenuScreen();
  if (typeof updateOfflineBonusUI === 'function') updateOfflineBonusUI();
  renderBattleIdle();
  renderBondPanel();
  renderIntel();
  updateNeiLiDisplays();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}