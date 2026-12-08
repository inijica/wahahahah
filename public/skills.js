/* 武学数值、技能 getter 与伤害/命中计算（从 game.js 拆出，需在 game.js 之前加载） */
function initSkills() {
  player.skills = [
    { id: 'zhenshan', name: '震山拳', type: '招式', level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 },
    { id: 'jiusi', name: '九思剑法', type: '剑法', level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 },
    { id: 'qiangshen', name: '泥火锤锻篇', type: '外功', level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 },
    { id: 'tanafa', name: '淬火呼吸法', type: '内功', level: 1, exp: 0, jianweizhizhuBase: 0, studyMinutes: 0 }
  ];
}

/* ================= 玄览通微 · 见微知著 =================
   每门武功累积的见微知著 = 基础累积值 × 时间系数。
   三条收益线（修炼速度 / 难度 / 每重收益）只能走 getJwzzTotal。 */
function getMartialSkillById(id) {
  return (player.skills || []).find(s => s && s.id === id) || null;
}

function getJwzzTotal(skill) {
  if (!skill) return 0;
  const base = Math.max(0, Number(skill.jianweizhizhuBase) || 0);
  const t = Math.max(0, Number(skill.studyMinutes) || 0);
  const timeMult = 1 + Math.sqrt(t) / 10 + t / 500;
  return base * timeMult;
}

/* 六个武学裸值之和（不含任何 getTotal* 加成） */
function getBaseMartialSum() {
  return (Number(player.fist) || 0)
       + (Number(player.blade) || 0)
       + (Number(player.sword) || 0)
       + (Number(player.changbing) || 0)
       + (Number(player.qimen) || 0)
       + (Number(player.hidden) || 0);
}

/* 武功一百重后，每提升一重，该武功的每重收益提升 2.5%（独立乘区），对所有人生效 */
function getSkillOver100LayerMult(level) {
  const lv = Math.floor(Number(level) || 0);
  return lv > 100 ? (1 + (lv - 100) * 0.025) : 1;
}

/* 每重收益倍率：随见微知著增长，并在百重后叠乘 (1 + (重数 - 100) × 2.5%) 独立乘区。
   原始倍率 = 1 + √x / 25 + x / 7500，按实际倍率分段软上限：>2 减速 20%、>5 减速 50%、>10 减速 80%；轻功加成按 70% 折算。
   注意：此倍率只作用于“逐重线性收益”，突破节点收益不再乘它。 */
function getPerLayerMult(skill) {
  const jwzz = Math.max(0, getJwzzTotal(skill));
  const rawMult = 1 + Math.sqrt(jwzz) / 25 + jwzz / 7500;
  let mult = rawMult;
  if (rawMult > 15.75) {
    mult = 10 + (rawMult - 15.75) * 0.2;
  } else if (rawMult > 5.75) {
    mult = 5 + (rawMult - 5.75) * 0.5;
  } else if (rawMult > 2) {
    mult = 2 + (rawMult - 2) * 0.8;
  }
  const jwzzMult = (skill && skill.type === '轻功')
    ? (1 + (mult - 1) * 0.7)
    : mult;
  const lv = skill ? (Number(skill.level) || 0) : 0;
  return jwzzMult * getSkillOver100LayerMult(lv);
}

const WANGBA_UNLOCKS = [
  { level: 5,   desc: '伤害倍率提升至 0.1 倍，根骨+1' },
  { level: 10,  desc: '伤害倍率提升至 0.135 倍，体魄+10' },
  { level: 20,  desc: '伤害次数提升至 5 次，体魄+30，根骨+3' },
  { level: 50,  desc: '伤害次数提升至 7，倍率提升至 0.18 倍，体魄+150，根骨+15' },
  { level: 100, desc: '拳法+1000，体魄+1500；【撼山势】提供的增伤翻倍；战斗开始自动叠加 20 层【撼山势】，且每秒自动叠加 1 层（仅装备时生效）' }
];

function getWangbaLevel() {
  const s = player.skills.find(s => s.id === 'zhenshan');
  return s ? s.level : 0;
}

function getWangbaStats(level) {
  let hits = 3;
  let multiplier = 0.075;
  if (level >= 5) multiplier = 0.1;
  if (level >= 10) multiplier = 0.135;
  if (level >= 20) hits = 5;
  if (level >= 50) { hits = 7; multiplier = 0.18; }
  return { hits, multiplier };
}

function getWangbaConBonus(level) {
  if (level <= 0) return 0;
  let bonus = 0;
  if (level >= 10) bonus += 10;
  if (level >= 20) bonus += 30;
  if (level >= 50) bonus += 150;
  if (level >= 100) bonus += 1500;
  return bonus;
}

/* 震山拳·根骨节点：固定值，不再乘见微知著倍率 */
function getWangbaRootBonus(level) {
  let bonus = 0;
  if (level >= 5) bonus += 1;
  if (level >= 20) bonus += 3;
  if (level >= 50) bonus += 15;
  return bonus;
}

function getTotalRoot() {
  const farmerRoot = typeof getFarmerRootBonus === 'function' ? getFarmerRootBonus() : 0;
  const yinjianRoot = typeof getYinjianRootBonus === 'function' ? getYinjianRootBonus() : 0;
  const feijiangRoot = typeof getFeijiangRootBonus === 'function' ? getFeijiangRootBonus() : 0;
  const hulaoRoot = typeof getHulaoRootBonus === 'function' ? getHulaoRootBonus() : 0;
  const longjinRoot = typeof getLongjinRootBonus === 'function' ? getLongjinRootBonus() : 0;
  const qingnangRoot = typeof getQingnangRootBonus === 'function' ? getQingnangRootBonus() : 0;
  const compBonus = typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('root') : 0;
  return player.root + getWangbaRootBonus(getWangbaLevel()) + getQiangshenRootBonus(getQiangshenLevel()) +
    getFeishipoRootBonus() + getHuomaiRootBonus() + farmerRoot + yinjianRoot + feijiangRoot + hulaoRoot + longjinRoot + qingnangRoot + compBonus;
}

function getFistBonus() {
  const level = getWangbaLevel();
  let bonus = level * 3 * getPerLayerMult(getMartialSkillById('zhenshan'));
  if (level >= 100) bonus += 1000;
  return bonus;
}
function getTotalFist() {
  return player.fist + getFistBonus() + (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('fist') : 0);
}
function getTotalChangbing() {
  return (Number(player.changbing) || 0) + getFangtianChangbingBonus() + (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('changbing') : 0);
}
function getTotalQimen() {
  return (Number(player.qimen) || 0) + (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('qimen') : 0);
}

/* ========== 九思剑法 ========== */
const JIUSI_UNLOCKS = [
  { level: 5,   desc: '悟性+1，剑法+10' },
  { level: 10,  desc: '剑法+20，内力+15，伤害倍率提升至 0.07 倍' },
  { level: 20,  desc: '悟性+3，神宁气静+5，伤害倍率提升至 0.1 倍；【思退】满九层时，闪避后用九思剑法反击' },
  { level: 50,  desc: '悟性+7，剑法+120，内力+300，伤害倍率提升至 0.13 倍，伤害次数提升至 6 次' },
  { level: 100, desc: '悟性+20，神宁气静+15，剑法+1000，内力+2500；【思进】效果翻倍' }
];

function getJiusiLevel() {
  const s = (player.skills || []).find(s => s.id === 'jiusi');
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}

function getJiusiStats(level = getJiusiLevel()) {
  let hits = 4;
  let multiplier = 0.05;
  if (level >= 10) multiplier = 0.07;
  if (level >= 20) multiplier = 0.1;
  if (level >= 50) { multiplier = 0.13; hits = 6; }
  return { hits, multiplier };
}

function getJiusiSwordBonus(level = getJiusiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 3 * getPerLayerMult(getMartialSkillById('jiusi'));
  if (level >= 5) bonus += 10;
  if (level >= 10) bonus += 20;
  if (level >= 50) bonus += 120;
  if (level >= 100) bonus += 1000;
  return bonus;
}

/* 九思剑法·悟性节点：固定值，不再乘见微知著倍率 */
function getJiusiCompBonus(level = getJiusiLevel()) {
  let bonus = 0;
  if (level >= 5) bonus += 1;
  if (level >= 20) bonus += 3;
  if (level >= 50) bonus += 7;
  if (level >= 100) bonus += 20;
  return bonus;
}

/* 九思剑法·内力节点：固定值，不再乘见微知著倍率 */
function getJiusiNeiLiBonus(level = getJiusiLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 15;
  if (level >= 50) bonus += 300;
  if (level >= 100) bonus += 2500;
  return bonus;
}

function getJiusiShenningBonus(level = getJiusiLevel()) {
  let bonus = 0;
  if (level >= 20) bonus += 5;
  if (level >= 100) bonus += 15;
  return bonus;
}

function getTotalSword() {
  return (Number(player.sword) || 0) + getJiusiSwordBonus() + getTaiyiSwordBonus() +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('sword') : 0);
}

/* 九思剑法伤害：剑法属性，【思进】在【思退】满 9 层后触发，九思剑法伤害 +45%、反击伤害 +100%（百重翻倍为 +90%、+200%） */
function calcSwordDamage(multiplier, effectMultiplier, enemy, opts) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const maxLayers = typeof JIUSI_SITUI_MAX === 'number' ? JIUSI_SITUI_MAX : 9;
  const siTuiFull = (Number(pf && pf.siTuiLayers) || 0) >= maxLayers;
  const isCounter = !!(opts && opts.isCounter);
  const doubleSiJin = getJiusiLevel() >= 100;
  const siJin = siTuiFull ? (isCounter ? (doubleSiJin ? 3 : 2) : (doubleSiJin ? 1.9 : 1.45)) : 1;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalSword(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier * siJin;
}

/* ========== 太乙伏魔剑 ========== */
const TAIYI_MAX_LAYERS = 9;
const TAIYI_STACK_ACC = 0.10;
const TAIYI_STACK_EVA = 0.10;
const TAIYI_UNLOCKS = [
  { level: 10, desc: '伤害倍率提升至 0.25，一击制敌 +10，太乙伏魔剑的伤害额外提升【命中率/10】%' },
  { level: 25, desc: '伤害倍率提升至 0.35，太乙伏魔剑全数命中的情况下，闪避率提升 100%，持续到敌人下次攻击结束' },
  { level: 35, desc: '伤害倍率提升至 0.5，一击制敌 +20，太乙伏魔剑的叠加效率 ×3' },
  { level: 70, desc: '伤害倍率提升至 0.7，【太乙】满九层以后施展太乙伏魔剑获得【太乙剑气】buff，每次造成剑法伤害额外附加【太乙伏魔剑重数/10】段（取整）【剑法+内力/20】点伤害' }
];

function getTaiyiLevel() {
  const s = (player.skills || []).find(s => s && s.id === 'taiyi');
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getTaiyiStats(level = getTaiyiLevel()) {
  let multiplier = 0.2;
  if (level >= 10) multiplier = 0.25;
  if (level >= 25) multiplier = 0.35;
  if (level >= 35) multiplier = 0.5;
  if (level >= 70) multiplier = 0.7;
  return { hits: 7, multiplier };
}
function getTaiyiSwordBonus(level = getTaiyiLevel()) {
  if (level <= 0) return 0;
  return level * 15 * getPerLayerMult(getMartialSkillById('taiyi'));
}
function getTaiyiAccuracyBonus(level = getTaiyiLevel()) {
  if (level <= 0) return 0;
  return level * 0.01 * getPerLayerMult(getMartialSkillById('taiyi'));
}
function getTaiyiYijiBonus(level = getTaiyiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 1 * getPerLayerMult(getMartialSkillById('taiyi'));
  if (level >= 10) bonus += 10;
  if (level >= 35) bonus += 20;
  return bonus;
}
function calcTaiyiDamage(multiplier, effectMultiplier, enemy) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalSword(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier;
}

/* ========== 山君啸月 ========== */
const SHANJUN_MAX_LAYERS = 9;
const SHANJUN_UNLOCKS = [
  { level: 10, desc: '伤害倍率提升至 0.65，一击制敌 +5，虚实莫测 +5，每场战斗首次使用本招式时一击制敌临时 +70（释放结束后消失）' },
  { level: 20, desc: '伤害倍率提升至 0.85，闪避率 +20%，本招式触发一击制敌时必定命中' },
  { level: 30, desc: '伤害倍率提升至 1.2，一击制敌 +20，身上存在至少一层【山君】时，触发闪避会给自己叠加一层【山君】，每次受到攻击最多触发一次该效果' },
  { level: 50, desc: '伤害次数提升至 5，延绵不绝 +20，闪避率 +30%，每场战斗中第一次获得【山君】时获得的层数 ×3，【山君】满 9 层时额外提升 50 延绵不绝、50 虚实莫测、35% 闪避率' }
];

function getShanjunSkill() {
  return (player.skills || []).find(s => s && s.id === 'shanjun') || null;
}
function getShanjunLevel() {
  const s = getShanjunSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getShanjunStats(level = getShanjunLevel()) {
  let hits = 3;
  let multiplier = 0.5;
  if (level >= 10) multiplier = 0.65;
  if (level >= 20) multiplier = 0.85;
  if (level >= 30) multiplier = 1.2;
  if (level >= 50) hits = 5;
  return { hits, multiplier };
}
function getShanjunBladeBonus(level = getShanjunLevel()) {
  if (level <= 0) return 0;
  return level * 20 * getPerLayerMult(getMartialSkillById('shanjun'));
}
function getShanjunAccuracyBonus(level = getShanjunLevel()) {
  if (level <= 0) return 0;
  return level * 0.006 * getPerLayerMult(getMartialSkillById('shanjun'));
}
function getShanjunEvasionBonus(level = getShanjunLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.006 * getPerLayerMult(getMartialSkillById('shanjun'));
  if (level >= 20) bonus += 0.20;
  if (level >= 50) bonus += 0.30;
  return bonus;
}
function getShanjunYijiBonus(level = getShanjunLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('shanjun'));
  if (level >= 10) bonus += 5;
  if (level >= 30) bonus += 20;
  return bonus;
}
function getShanjunXushiBonus(level = getShanjunLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('shanjun'));
  if (level >= 10) bonus += 5;
  return bonus;
}
function getShanjunMianmianBonus(level = getShanjunLevel()) {
  return level >= 50 ? 20 : 0;
}
function calcShanjunDamage(multiplier, effectMultiplier, enemy, shanjunLayers = 0, yinjianLevel = 0) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const perLayer = (Number(yinjianLevel) || 0) >= 35 ? 0.07 : 0.05;
  const layerMult = 1 + Math.max(0, Math.min(SHANJUN_MAX_LAYERS, Number(shanjunLayers) || 0)) * perLayer;
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalBlade(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier * layerMult;
}

/* ========== 方天画戟法（长兵） ========== */
const FANGTIAN_UNLOCKS = [
  { level: 10, desc: '伤害倍率提升至 0.58，长兵 +60，一击制敌 +10；每层【戟势】额外提供 3% 命中率' },
  { level: 20, desc: '伤害倍率提升至 0.72，伤害次数提升至 3 段；触发一击制敌时额外追击 1 段【画戟穿阵】（倍率 0.40，享受【戟势】加成）' },
  { level: 35, desc: '伤害倍率提升至 0.90，长兵 +180，一击制敌 +20；【戟势】达到 6 层时无视目标 30% 伤害减免' },
  { level: 50, desc: '伤害倍率提升至 1.10，一击制敌 +35，【戟势】上限提升至 9 层；持有【虎牢金身】且触发一击制敌时必定命中且伤害再 +25%' }
];

function getFangtianSkill() {
  return (player.skills || []).find(s => s && s.id === 'fangtian') || null;
}
function getFangtianLevel() {
  const s = getFangtianSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getFangtianStats(level = getFangtianLevel()) {
  let hits = 2;
  let multiplier = 0.45;
  if (level >= 10) multiplier = 0.58;
  if (level >= 20) { hits = 3; multiplier = 0.72; }
  if (level >= 35) multiplier = 0.90;
  if (level >= 50) multiplier = 1.10;
  return { hits, multiplier };
}
function getFangtianChangbingBonus(level = getFangtianLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 10 * getPerLayerMult(getMartialSkillById('fangtian'));
  if (level >= 10) bonus += 60;
  if (level >= 35) bonus += 180;
  return bonus;
}
function getFangtianAccuracyBonus(level = getFangtianLevel()) {
  if (level <= 0) return 0;
  return level * 0.008 * getPerLayerMult(getMartialSkillById('fangtian'));
}
function getFangtianYijiBonus(level = getFangtianLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.6 * getPerLayerMult(getMartialSkillById('fangtian'));
  if (level >= 10) bonus += 10;
  if (level >= 35) bonus += 20;
  if (level >= 50) bonus += 35;
  return bonus;
}
function calcFangtianDamage(multiplier, effectMultiplier, enemy, jishiLayers = 0, jinshenBoost = false) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const layerMult = 1 + Math.max(0, Number(jishiLayers) || 0) * 0.08;
  const jinMult = jinshenBoost ? 1.25 : 1;
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalChangbing(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier * layerMult * jinMult;
}

/* ========== 虎牢铁壁功（外功） ========== */
const HULAO_UNLOCKS = [
  { level: 10, desc: '体魄 +80，伤害减免 +120，每秒气血恢复 +40；持有至少 3 层【铁壁】时，一击制敌 +15' },
  { level: 20, desc: '体魄 +160，根骨 +10，伤害减免 +240；触发一击制敌且持有至少 2 层【铁壁】时，消耗 2 层凝成【虎牢金身】（下次受击最终伤害 -35%）' },
  { level: 35, desc: '伤害减免 +400，每秒气血恢复 +100，一击制敌 +20；持有【铁壁】时受击立刻叠加 1 层【戟势】' },
  { level: 50, desc: '体魄 +400，伤害减免 +700，体魄再提升 12%（独立乘区）；【铁壁】上限提升至 9 层，触发一击制敌时直接刷新【虎牢金身】' }
];

function getHulaoSkill() {
  return (player.skills || []).find(s => s && s.id === 'hulao') || null;
}
function getHulaoLevel() {
  const s = getHulaoSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getHulaoConBonus(level = getHulaoLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 12 * getPerLayerMult(getMartialSkillById('hulao'));
  if (level >= 10) bonus += 80;
  if (level >= 20) bonus += 160;
  if (level >= 50) bonus += 400;
  return bonus;
}
function getHulaoRootBonus(level = getHulaoLevel()) {
  return level >= 20 ? 10 : 0;
}
function getHulaoDRBonus(level = getHulaoLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 10 * getPerLayerMult(getMartialSkillById('hulao'));
  if (level >= 10) bonus += 120;
  if (level >= 20) bonus += 240;
  if (level >= 35) bonus += 400;
  if (level >= 50) bonus += 700;
  return bonus;
}
function getHulaoHpRegenBonus(level = getHulaoLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 40;
  if (level >= 35) bonus += 100;
  return bonus;
}
function getHulaoEvasionBonus(level = getHulaoLevel()) {
  if (level <= 0) return 0;
  return level * 0.004 * getPerLayerMult(getMartialSkillById('hulao'));
}
function getHulaoYijiBonus(level = getHulaoLevel()) {
  return level >= 35 ? 20 : 0;
}

/* ========== 庖丁刀法 ========== */
const PAODINGDAO_UNLOCKS = [
  { level: 5,   desc: '刀法+15，伤害倍率提升至 0.04 倍' },
  { level: 10,  desc: '体魄+5，行动速度+0.02，伤害倍率提升至 0.05 倍，伤害次数提升至 7 次' },
  { level: 20,  desc: '悟性+3，延绵不绝+3，伤害倍率提升至 0.07 倍，烹饪品质+20' },
  { level: 50,  desc: '命中率+10%，伤害次数提升至 9 次，伤害倍率提升至 0.09 倍，烹饪品质+50' },
  { level: 100, desc: '刀法+1000，体魄+1000，虚实莫测+10，延绵不绝+10，命中率再+20%；【游刃】提供的伤害增益翻倍' }
];

function getPaodingDaoLevel() {
  const s = (player.skills || []).find(s => s.id === 'paodingDao');
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}

function hasPaodingDao() {
  return (player.skills || []).some(s => s && s.id === 'paodingDao');
}

function learnPaodingDao() {
  if (hasPaodingDao()) return;
  if (!Array.isArray(player.skills)) player.skills = [];
  player.skills.push({ id: 'paodingDao', name: '庖丁刀法', type: '刀法', level: 1, exp: 0 });
  showToast('烹饪百道，刀工火候间忽有所悟——领悟了【庖丁刀法】！', 4500);
  addIntel('烹饪百道之后，你于解牛之势中领会了刀法【庖丁刀法】。', 'gold');
  if (typeof renderSkills === 'function') renderSkills();
  if (typeof saveGame === 'function') saveGame();
}

function getPaodingDaoStats(level = getPaodingDaoLevel()) {
  let hits = 5;
  let multiplier = 0.035;
  if (level >= 5) multiplier = 0.04;
  if (level >= 10) { multiplier = 0.05; hits = 7; }
  if (level >= 20) multiplier = 0.07;
  if (level >= 50) { multiplier = 0.09; hits = 9; }
  return { hits, multiplier };
}

/* 庖丁刀法·刀法节点：固定值，不再乘见微知著倍率 */
function getPaodingDaoBladeBonus(level = getPaodingDaoLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 3 * getPerLayerMult(getMartialSkillById('paodingDao'));
  if (level >= 5) bonus += 15;
  if (level >= 50) bonus += 50;
  if (level >= 100) bonus += 1000;
  return bonus;
}

function getPaodingDaoConBonus(level = getPaodingDaoLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 5;
  if (level >= 100) bonus += 1000;
  return bonus;
}

function getPaodingDaoCompBonus(level = getPaodingDaoLevel()) {
  return level >= 20 ? 3 : 0;
}

function getPaodingDaoSpeedBonus(level = getPaodingDaoLevel()) {
  return level >= 10 ? 0.02 : 0;
}

function getPaodingDaoXushiBonus(level = getPaodingDaoLevel()) {
  return level >= 100 ? 10 : 0;
}

function getPaodingDaoMianmianBonus(level = getPaodingDaoLevel()) {
  let bonus = 0;
  if (level >= 20) bonus += 3;
  if (level >= 100) bonus += 10;
  return bonus;
}

function getPaodingDaoAccuracyBonus(level = getPaodingDaoLevel()) {
  let bonus = 0;
  if (level >= 50) bonus += 0.10;
  if (level >= 100) bonus += 0.20;
  return bonus;
}

function getPaodingDaoCookBonus(level = getPaodingDaoLevel()) {
  let bonus = 0;
  if (level >= 20) bonus += 20;
  if (level >= 50) bonus += 50;
  return bonus;
}

/* 【庖丁】：伤害提升 庖丁等级% */
function getPaodingDaoDamageMult(level = getPaodingDaoLevel()) {
  return 1 + getPaodingLevel() / 100;
}

/* 【游刃】每层每段固定伤害：庖丁等级/10，一百重翻倍 */
function getPaodingDaoYourenPerLayer(level = getPaodingDaoLevel()) {
  let v = getPaodingLevel() / 10;
  if (level >= 100) v *= 2;
  return v;
}

/* 庖丁刀法伤害：刀法属性，【游刃】无视敌人 50% 体魄防御，【庖丁】按庖丁等级% 提升 */
function calcBladeDamage(multiplier, effectMultiplier, enemy, level = getPaodingDaoLevel()) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const mult = getPaodingDaoDamageMult(level);
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalBlade(),
    defMaxMartial: defMartial,
    multiplier,
    ignoreConDefRatio: 0.5
  });
  return base * effectMultiplier * mult;
}

/* ========== 飞石破 ========== */
const FEISHIPO_UNLOCKS = [
  { level: 5,   desc: '伤害倍率提升至 0.06 倍' },
  { level: 10,  desc: '伤害倍率提升至 0.08 倍，伤害次数提升至 7 次，体魄+5' },
  { level: 20,  desc: '伤害倍率提升至 0.1 倍，暗器+30，虚实莫测+5；【打穴】降低内力效果翻倍' },
  { level: 50,  desc: '伤害次数提升至 12 次，伤害倍率提升至 0.13 倍，体魄+100，根骨+10，虚实莫测+10；【打穴】消退效率降低 70%' },
  { level: 100, desc: '暗器+1500，虚实莫测+15；【打穴】消退效率降低提升至 95%' }
];

function getFeishipoLevel() {
  const s = player.skills.find(s => s.id === 'feishipo');
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}

function getFeishipoStats(level = getFeishipoLevel()) {
  let hits = 5;
  let multiplier = 0.045;
  if (level >= 5) multiplier = 0.06;
  if (level >= 10) { multiplier = 0.08; hits = 7; }
  if (level >= 20) multiplier = 0.1;
  if (level >= 50) { hits = 12; multiplier = 0.13; }
  return { hits, multiplier };
}

function getFeishipoHiddenBonus(level = getFeishipoLevel(), applyStudy = true) {
  if (level <= 0) return 0;
  let bonus = level * 3;
  if (applyStudy) bonus *= getPerLayerMult(getMartialSkillById('feishipo'));
  if (level >= 20) bonus += 30;
  if (level >= 100) bonus += 1500;
  return bonus;
}

function getFeishipoConBonus(level = getFeishipoLevel()) {
  if (level <= 0) return 0;
  let bonus = 0;
  if (level >= 10) bonus += 5;
  if (level >= 50) bonus += 100;
  return bonus;
}

/* 飞石破·根骨节点：固定值，不再乘见微知著倍率 */
function getFeishipoRootBonus(level = getFeishipoLevel()) {
  return level >= 50 ? 10 : 0;
}

function getFeishipoXushiBonus(level = getFeishipoLevel()) {
  let bonus = 0;
  if (level >= 20) bonus += 5;
  if (level >= 50) bonus += 10;
  if (level >= 100) bonus += 15;
  return bonus;
}

/* 【打穴】消退效率降低比例（每 2 秒消退层数的减免） */
function getFeishipoDaxueSlowdown(level = getFeishipoLevel()) {
  if (level >= 100) return 0.95;
  if (level >= 50) return 0.7;
  return 0;
}

/* 【打穴】每层降低内力：基础 1 点，飞石破 20 重起翻倍 */
function getFeishipoDaxueNeiliDown(level = getFeishipoLevel()) {
  const base = typeof DAXUE_NEILI_DOWN === 'number' ? DAXUE_NEILI_DOWN : 1;
  return level >= 20 ? base * 2 : base;
}

/* 20 羁绊解锁：玩家暗器 += 夏扑萤自身暗器 / 10
   注意：这里必须用 getBondOwnHidden() 而非 getBondHidden()，
   因为 getBondHidden() 依赖 getTotalHidden()，反向依赖会形成递归 */
function getBondHiddenPlayerBonus() {
  if (typeof getBondValue !== 'function' || getBondValue('xiaPuying') < 20) return 0;
  return getBondOwnHidden('xiaPuying') / 10;
}
function getTotalHidden() {
  return (Number(player.hidden) || 0) + getFeishipoHiddenBonus() + getBondHiddenPlayerBonus() +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('hidden') : 0);
}

/* 新增：获取敌方全部武学中的最高值作为防御基准 */
function getEnemyMaxMartial(enemy) {
  if (!enemy) return 0;
  return Math.max(
    Number(enemy.fist) || 0,
    Number(enemy.blade) || 0,
    Number(enemy.sword) || 0,
    Number(enemy.changbing) || 0,
    Number(enemy.qimen) || 0,
    Number(enemy.hidden) || 0
  );
}

/* 统一每段基础伤害公式：
   每段基础伤害 = max(0, (20 + (攻方内力 × 1.25 - 守方内力 × 0.8) × 0.5 + (攻方体魄 × 1.25 - 守方体魄 × 0.8 × (1 - 无视体魄防御比例)) × 1.2 + (攻方对应武学 × 1.25 - 守方最高武学 / 2) × 2.5) × 招式伤害倍率) + 每段末加值 */
function calcUnifiedPerSegBase({
  atkNeiLi = 0,
  defNeiLi = 0,
  atkCon = 0,
  defCon = 0,
  atkMartial = 0,
  defMaxMartial = 0,
  multiplier = 1,
  ignoreConDefRatio = 0,
  flatPerHit = 0
} = {}) {
  const effAtkNeiLi = Math.max(0, Number(atkNeiLi) || 0) * 1.25;
  const effDefNeiLi = Math.max(0, Number(defNeiLi) || 0) * 0.8;
  const effAtkCon = (Number(atkCon) || 0) * 1.25;
  const effAtkMartial = (Number(atkMartial) || 0) * 1.25;
  const neiDiff = (effAtkNeiLi - effDefNeiLi) * 0.5;
  const effDefCon = (Number(defCon) || 0) * 0.8 * (1 - Math.min(1, Math.max(0, Number(ignoreConDefRatio) || 0)));
  const conDiff = (effAtkCon - effDefCon) * 1.2;
  const martialDiff = (effAtkMartial - (Number(defMaxMartial) || 0) / 2) * 2.5;
  const raw = 20 + neiDiff + conDiff + martialDiff;
  return Math.max(0, raw * Math.max(0, Number(multiplier) || 0)) + (Number(flatPerHit) || 0);
}

/* 【撼山势】每次出手按层数附加 体魄×0.08 的固定增伤（一百重翻倍） */
const HANSHAN_CON_PER_LAYER = 0.08;

function calcHiddenDamage(multiplier, effectMultiplier, enemy) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalHidden(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier;
}

function calcFistDamage(multiplier, effectMultiplier, enemy) {
  const defMartial = getEnemyMaxMartial(enemy);
  const pf = typeof playerFighter === 'function' ? playerFighter() : null;
  const defNeiLi = enemy && typeof fighterNeiLi === 'function' ? fighterNeiLi(enemy) : (Number(enemy && enemy.neiLi) || 0);
  const base = calcUnifiedPerSegBase({
    atkNeiLi: pf && typeof fighterNeiLi === 'function' ? fighterNeiLi(pf) : (typeof getTotalNeiLi === 'function' ? getTotalNeiLi() : 0),
    defNeiLi,
    atkCon: getTotalCon(),
    defCon: Number(enemy && enemy.con) || 0,
    atkMartial: getTotalFist(),
    defMaxMartial: defMartial,
    multiplier
  });
  return base * effectMultiplier;
}

function calcNormalDamage(effectMultiplier) {
  return 5 * effectMultiplier;
}

const QIANGSHEN_UNLOCKS = [
  { level: 5,   desc: '根骨+1' },
  { level: 10,  desc: '体魄+10，每秒气血恢复 +10' },
  { level: 30,  desc: '体魄+100，每秒气血恢复 +50' },
  { level: 50,  desc: '伤害减免+500，从五十重开始每重体魄额外+10（不受见微知著影响）' },
  { level: 100, desc: '体魄提升 20%（独立乘区）' }
];

function getQiangshenLevel() {
  const s = player.skills.find(s => s.id === 'qiangshen');
  return s ? s.level : 0;
}

/* 泥火·根骨节点：固定值，不再乘见微知著倍率 */
function getQiangshenRootBonus(level) {
  return level >= 5 ? 1 : 0;
}

function getQiangshenConBonus(level) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('qiangshen'));
  let bonus = 2 + level * 2 * mult;
  if (level >= 10) bonus += 10;
  if (level >= 30) bonus += 100;
  if (level > 50) bonus += (level - 50) * 10;
  return bonus;
}

/* ========== 龙筋虎骨功 ========== */
const LONGJIN_UNLOCKS = [
  { level: 10, desc: '体魄+35' },
  { level: 20, desc: '命中率 +12%，闪避率 +7%，一击制敌 +3' },
  { level: 30, desc: '体魄+125，伤害减免 +350' },
  { level: 40, desc: '行动速度 +0.2，命中率 +20%，闪避率 +9%，一击制敌 +5' },
  { level: 50, desc: '根骨+15，体魄+275，伤害减免 +700' }
];

function getLongjinSkill() {
  return (player.skills || []).find(s => s && s.id === 'longjin') || null;
}
function getLongjinLevel() {
  const s = getLongjinSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getLongjinConBonus(level = getLongjinLevel()) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('longjin'));
  let bonus = level * 3.5 * mult;
  if (level >= 10) bonus += 35;
  if (level >= 30) bonus += 125;
  if (level >= 50) bonus += 275;
  return bonus;
}
function getLongjinRootBonus(level = getLongjinLevel()) {
  return level >= 50 ? 15 : 0;
}
function getLongjinDRBonus(level = getLongjinLevel()) {
  if (level <= 0) return 0;
  return (level >= 30 ? 350 : 0) + (level >= 50 ? 700 : 0);
}
function getLongjinAccuracyBonus(level = getLongjinLevel()) {
  if (level <= 0) return 0;
  return (level >= 20 ? 0.12 : 0) + (level >= 40 ? 0.20 : 0);
}
function getLongjinEvasionBonus(level = getLongjinLevel()) {
  if (level <= 0) return 0;
  return (level >= 20 ? 0.07 : 0) + (level >= 40 ? 0.09 : 0);
}
function getLongjinYijiBonus(level = getLongjinLevel()) {
  if (level <= 0) return 0;
  return (level >= 20 ? 3 : 0) + (level >= 40 ? 5 : 0);
}
function getLongjinSpeedBonus(level = getLongjinLevel()) {
  return level >= 40 ? 0.2 : 0;
}

function getTotalCon() {
  const qsLevel = getQiangshenLevel();
  const wbLevel = getWangbaLevel();
  const hulaoLevel = getHulaoLevel();
  const yuxuCon = typeof getYuxuConBonus === 'function' ? getYuxuConBonus() : 0;
  const yinjianCon = typeof getYinjianConBonus === 'function' ? getYinjianConBonus() : 0;
  const feijiangCon = typeof getFeijiangConBonus === 'function' ? getFeijiangConBonus() : 0;
  const longjinCon = getLongjinConBonus();
  const compCon = typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('con') : 0;
  let base = player.constitution + getQiangshenConBonus(qsLevel) + getWangbaConBonus(wbLevel) + getFeishipoConBonus() + getPaodingDaoConBonus() + yuxuCon + yinjianCon + feijiangCon + longjinCon + getHulaoConBonus(hulaoLevel) + compCon;
  if (qsLevel >= 100) base = base * 1.2;
  if (hulaoLevel >= 50) base = base * 1.12;
  return base;
}

function getHpRegen() {
  const level = getQiangshenLevel();
  const yinjianRegen = typeof getYinjianHpRegenBonus === 'function' ? getYinjianHpRegenBonus() : 0;
  const qingnangRegen = typeof getQingnangHpRegenBonus === 'function' ? getQingnangHpRegenBonus() : 0;
  let regen = (Number(player.bonusHpRegen) || 0) + yinjianRegen + qingnangRegen + getHulaoHpRegenBonus();
  if (level >= 10) regen += 10;
  if (level >= 30) regen += 50;
  return regen;
}

function getExtraDR() {
  const feijiangDR = typeof getFeijiangDRBonus === 'function' ? getFeijiangDRBonus() : 0;
  return (getQiangshenLevel() >= 50 ? 500 : 0) + (Number(player.bonusDR) || 0) + getHulaoDRBonus() + feijiangDR + getLongjinDRBonus();
}

function getMaxHp() { return Math.floor(80 + getTotalCon() * 25); }

function getNeiLiSpeedMultiplier() {
  return 1 + getTotalLuck() * 0.025;
}

const QINGYUAN_UNLOCKS = [
  { level: 10,  desc: '行动速度 +0.05，延绵不绝+5' },
  { level: 25,  desc: '行动速度 +0.1，闪避率 +10%' },
  { level: 50,  desc: '行动速度 +0.25' },
  { level: 100, desc: '获得特质【青鸢飞纵】：闪避判定失败后再进行一次闪避判定，但这次判定的闪避率 -30%' }
];

function getQingyuanSkill() {
  return (player.skills || []).find(s => s.id === 'qingyuan') || null;
}
function getQingyuanLevel() {
  const s = getQingyuanSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getQingyuanSpeedBonus(level = getQingyuanLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 0.05;
  if (level >= 25) bonus += 0.1;
  if (level >= 50) bonus += 0.25;
  return bonus;
}

/* ========== 凌虚步 ========== */
const FENGXU_MAX_LAYERS = 7;
const FENGXU_EVA_PER_LAYER = 0.10;
const FENGXU_HP_REGEN_PCT = 0.01;
const LINGXU_UNLOCKS = [
  { level: 10,  desc: '行动速度 +0.3，虚实莫测 +10，闪避率 +15%' },
  { level: 30,  desc: '行动速度 +1，虚实莫测 +30，闪避率 +35%，闪避成功时给自己叠加一层【冯虚御风】，每层提升 10% 闪避率、1% 气血恢复（百分比最大气血恢复），上限七层' },
  { level: 70,  desc: '获得特质【凌虚】，必定闪避敌人的第一次攻击（无视攻击段数）' },
  { level: 100, desc: '【凌虚】被破除后每 10 秒可重新凝结' }
];

function getLingxuSkill() {
  return (player.skills || []).find(s => s && s.id === 'lingxu') || null;
}
function getLingxuLevel() {
  const s = getLingxuSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getLingxuSpeedBonus(level = getLingxuLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.07 * getPerLayerMult(getMartialSkillById('lingxu'));
  if (level >= 10) bonus += 0.3;
  if (level >= 30) bonus += 1;
  return bonus;
}
function getLingxuAccuracyBonus(level = getLingxuLevel()) {
  if (level <= 0) return 0;
  return level * 0.03 * getPerLayerMult(getMartialSkillById('lingxu'));
}
function getLingxuEvasionBonus(level = getLingxuLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.025 * getPerLayerMult(getMartialSkillById('lingxu'));
  if (level >= 10) bonus += 0.15;
  if (level >= 30) bonus += 0.35;
  return bonus;
}
function getLingxuXushiBonus(level = getLingxuLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 1 * getPerLayerMult(getMartialSkillById('lingxu'));
  if (level >= 10) bonus += 10;
  if (level >= 30) bonus += 30;
  return bonus;
}

/* ========== 笑醉九溪 ========== */
const XIAOZUI_UNLOCKS = [
  { level: 10, desc: '行动速度 +0.25，延绵不绝 +10，虚实莫测 +10' },
  { level: 25, desc: '行动速度 +0.75，一击制敌 +20，施展【山君啸月】时一击制敌临时 +20（释放结束后消失）' },
  { level: 55, desc: '行动速度 +0.75，一击制敌 +10，虚实莫测 +10，闪避率 +55%，身上存在至少三层【山君】时，闪避攻击恢复 5% 气血' }
];

function getXiaozuiSkill() {
  return (player.skills || []).find(s => s && s.id === 'xiaozui') || null;
}
function getXiaozuiLevel() {
  const s = getXiaozuiSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getXiaozuiSpeedBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.09 * getPerLayerMult(getMartialSkillById('xiaozui'));
  if (level >= 10) bonus += 0.25;
  if (level >= 25) bonus += 0.75;
  if (level >= 55) bonus += 0.75;
  return bonus;
}
function getXiaozuiAccuracyBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  return level * 0.02 * getPerLayerMult(getMartialSkillById('xiaozui'));
}
function getXiaozuiEvasionBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.02 * getPerLayerMult(getMartialSkillById('xiaozui'));
  if (level >= 55) bonus += 0.55;
  return bonus;
}
function getXiaozuiMianmianBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('xiaozui'));
  if (level >= 10) bonus += 10;
  return bonus;
}
function getXiaozuiXushiBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('xiaozui'));
  if (level >= 10) bonus += 10;
  if (level >= 55) bonus += 10;
  return bonus;
}
function getXiaozuiYijiBonus(level = getXiaozuiLevel()) {
  if (level <= 0) return 0;
  let bonus = 0;
  if (level >= 25) bonus += 20;
  if (level >= 55) bonus += 10;
  return bonus;
}

function getTotalSpeed() {
  const mult = getPerLayerMult(getMartialSkillById('qingyuan'));
  return (Number(player.speed) || 0.15) + getQingyuanLevel() * 0.02 * mult + getQingyuanSpeedBonus() + getPaodingDaoSpeedBonus() + getLingxuSpeedBonus() + getXiaozuiSpeedBonus() + getLongjinSpeedBonus();
}

function getAccuracyRate() {
  const yuxuLv = typeof getYuxuLevel === 'function' ? getYuxuLevel() : 0;
  const yinjianAcc = typeof getYinjianAccuracyBonus === 'function' ? getYinjianAccuracyBonus() : 0;
  return 0.9 + getQingyuanLevel() * 0.0075 * getPerLayerMult(getMartialSkillById('qingyuan')) + getTaiyiAccuracyBonus() + getLingxuAccuracyBonus() + getShanjunAccuracyBonus() + getXiaozuiAccuracyBonus() + getFangtianAccuracyBonus() + getLongjinAccuracyBonus() + yinjianAcc + (yuxuLv >= 100 ? 1 : 0);
}

function getEvasionRate() {
  const yuxuLv = typeof getYuxuLevel === 'function' ? getYuxuLevel() : 0;
  const yinjianEva = typeof getYinjianEvasionBonus === 'function' ? getYinjianEvasionBonus() : 0;
  let rate = 0.10 + getQingyuanLevel() * 0.01 * getPerLayerMult(getMartialSkillById('qingyuan')) + getLingxuEvasionBonus() + getShanjunEvasionBonus() + getXiaozuiEvasionBonus() + getHulaoEvasionBonus() + getLongjinEvasionBonus() + yinjianEva;
  if (getQingyuanLevel() >= 25) rate += 0.1;
  if (yuxuLv >= 100) rate += 1;
  return Math.max(0, rate);
}
function hasQingyuanTrait() { return getQingyuanLevel() >= 100; }

function calcHitChance(accuracy, evasion) {
  const H = Math.max(0, Number(accuracy) || 0) * 100;
  const E = Math.max(0, Number(evasion) || 0) * 100;
  const rPrime = (H + 100) / (E + 100);
  if (rPrime <= 0.5) return 0;
  if (rPrime >= 2) return 1;
  return Math.pow((rPrime - 0.5) / 1.5, 0.8);
}

function calcAccuracyOverflow(accuracy, evasion) {
  const acc = Math.max(0, Number(accuracy) || 0);
  const eva = Math.max(0, Number(evasion) || 0);
  return Math.max(0, acc - (2 * eva + 1));
}

function rollDodge(accuracy, evasion) {
  const hitChance = calcHitChance(accuracy, evasion);
  return Math.random() >= hitChance;
}

/* 五项判定通用触发几率：clamp(80 × (我方 / 敌方) − 55, 0, 100)% */
function calcFiveSkillRate(own, opp) {
  const a = Math.max(0, Number(own) || 0);
  const b = Math.max(0, Number(opp) || 0);
  if (a <= 0) return 0;
  if (b <= 0) return 1;
  const pct = 80 * (a / b) - 55;
  return Math.min(1, Math.max(0, pct / 100));
}

/* 五项判定通用效果倍率：baseVal × [1 + 0.5 × (我方 / 敌方 − 1)] */
function calcFiveSkillEffect(baseVal, own, opp) {
  const a = Math.max(0, Number(own) || 0);
  const b = Math.max(0, Number(opp) || 0);
  const ratio = b > 0 ? (a / b) : (a > 0 ? 2 : 1);
  return baseVal * Math.max(0, 1 + 0.5 * (ratio - 1));
}

function getMianmianPoints() {
  const yuxuMianmian = typeof getYuxuMianmianBonus === 'function' ? getYuxuMianmianBonus() : 0;
  const yinjianMianmian = typeof getYinjianMianmianBonus === 'function' ? getYinjianMianmianBonus() : 0;
  const feijiangMianmian = typeof getFeijiangMianmianBonus === 'function' ? getFeijiangMianmianBonus() : 0;
  const qyBonus = getQingyuanLevel() >= 10 ? 5 : 0;
  return Math.max(0, getTotalRoot() * 0.5 + qyBonus + getPaodingDaoMianmianBonus() + yuxuMianmian + getShanjunMianmianBonus() + getXiaozuiMianmianBonus() + yinjianMianmian + feijiangMianmian);
}

function getEnemyMaxMartialAll(enemy) {
  if (!enemy) return 0;
  return Math.max(
    Number(enemy.fist) || 0,
    Number(enemy.blade) || 0,
    Number(enemy.sword) || 0,
    Number(enemy.changbing) || 0,
    Number(enemy.qimen) || 0,
    Number(enemy.hidden) || 0
  );
}

/* 敌方对应的五项数值：虚实莫测=悟性×0.5，神宁气静=定力×0.5，延绵不绝=根骨×0.5，一击制敌=最高武学/10，卸劲归元=内力/100（若有显式武功加成字段则优先取） */
function getEnemySkillValue(kind, e) {
  const en = e || firstLivingEnemy();
  if (!en) return 0;
  if (kind === 'xushi') {
    let val = en.xushiPoints != null ? Math.max(0, Number(en.xushiPoints) || 0) : Math.max(0, Number(en.comp) || 0) * 0.5;
    if ((Number(en.shanjunLevel) || 0) >= 50 && (Number(en.shanjunLayers) || 0) >= SHANJUN_MAX_LAYERS) val += 50;
    return val;
  }
  if (kind === 'shenning') {
    return en.shenningPoints != null ? Math.max(0, Number(en.shenningPoints) || 0) : Math.max(0, Number(en.luck) || 0) * 0.5;
  }
  if (kind === 'yiji') {
    let val = en.yijiPoints != null ? Math.max(0, Number(en.yijiPoints) || 0) : Math.max(0, getEnemyMaxMartialAll(en) / 10);
    if ((Number(en.shanjunLayers) || 0) >= SHANJUN_MAX_LAYERS) val += 70;
    if (en.guishenActive) val += 100;
    if ((Number(en.lubuJishiLayers) || 0) > 0) val += (Number(en.lubuJishiLayers) || 0) * 5;
    if ((Number(en.lubuHulaoLevel) || 0) >= 10 && (Number(en.lubuTiebiLayers) || 0) >= 3) val += 15;
    return val;
  }
  if (kind === 'xiejin') {
    let val = en.xiejinPoints != null ? Math.max(0, Number(en.xiejinPoints) || 0) : Math.max(0, (Number(en.neiLi) || 0) / 100);
    if ((Number(en.lubuFeijiangLevel) || 0) >= 20 && (Number(en.lubuJishiLayers) || 0) > 0) val += (Number(en.lubuJishiLayers) || 0) * 3;
    return val;
  }
  let mian = en.mianmianPoints != null ? Math.max(0, Number(en.mianmianPoints) || 0) : Math.max(0, Number(en.root) || 0) * 0.5;
  if ((Number(en.yinjianLevel) || 0) >= 35) mian += (Number(en.shanjunLayers) || 0) * 5;
  if ((Number(en.shanjunLevel) || 0) >= 50 && (Number(en.shanjunLayers) || 0) >= SHANJUN_MAX_LAYERS) mian += 50;
  if ((Number(en.lubuFeijiangLevel) || 0) >= 20 && (Number(en.lubuJishiLayers) || 0) > 0) mian += (Number(en.lubuJishiLayers) || 0) * 3;
  return mian;
}

function getMianmianRate(enemyValue = 0, myPoints = getMianmianPoints()) {
  return calcFiveSkillRate(myPoints, enemyValue);
}

function getMianmianDamageScale(enemyValue = 0, myPoints = getMianmianPoints()) {
  return calcFiveSkillEffect(0.25, myPoints, enemyValue);
}

function rollMianmianCount(rate) {
  const r = Math.min(1, Math.max(0, Number(rate) || 0));
  if (r <= 0) return 0;
  return Math.random() < r ? 1 : 0;
}

function getXushiPoints() {
  return Math.max(0, getTotalComp() * 0.5 + getFeishipoXushiBonus() + getPaodingDaoXushiBonus() + getLingxuXushiBonus() + getShanjunXushiBonus() + getXiaozuiXushiBonus());
}
function getXushiRate(enemyValue = 0, myPoints = getXushiPoints()) {
  return calcFiveSkillRate(myPoints, enemyValue);
}
function getXushiAccBonus(enemyValue = 0, myPoints = getXushiPoints()) {
  return calcFiveSkillEffect(0.50, myPoints, enemyValue);
}

function getShenningPoints() {
  const yinjianShenning = typeof getYinjianShenningBonus === 'function' ? getYinjianShenningBonus() : 0;
  const danshengShenning = typeof getDanshengShenningBonus === 'function' ? getDanshengShenningBonus() : 0;
  const qingnangShenning = typeof getQingnangShenningBonus === 'function' ? getQingnangShenningBonus() : 0;
  return Math.max(0, getTotalLuck() * 0.5 + getJiusiShenningBonus() + yinjianShenning + danshengShenning + qingnangShenning);
}
function getShenningRate(enemyValue = 0, myPoints = getShenningPoints()) {
  return calcFiveSkillRate(myPoints, enemyValue);
}
function getShenningEvaBonus(enemyValue = 0, myPoints = getShenningPoints()) {
  return calcFiveSkillEffect(0.30, myPoints, enemyValue);
}

function getYijiPoints() {
  const yinjianYiji = typeof getYinjianYijiBonus === 'function' ? getYinjianYijiBonus() : 0;
  const feijiangYiji = typeof getFeijiangYijiBonus === 'function' ? getFeijiangYijiBonus() : 0;
  const xieYiji = typeof getXieXiaojuYijiBonus === 'function' ? getXieXiaojuYijiBonus() : 0;
  const bonusYiji = Number(player.bonusYiji) || 0;
  return Math.max(0, getPlayerMartialMax() / 10 + getTaiyiYijiBonus() + getShanjunYijiBonus() + getXiaozuiYijiBonus() + getFangtianYijiBonus() + getHulaoYijiBonus() + getLongjinYijiBonus() + yinjianYiji + feijiangYiji + xieYiji + bonusYiji);
}
function getYijiRate(enemyValue = 0, myPoints = getYijiPoints()) {
  return calcFiveSkillRate(myPoints, enemyValue);
}
function getYijiBonusMult(points = getYijiPoints(), enemyValue = 0) {
  return 1 + calcFiveSkillEffect(0.50, points, enemyValue);
}

function getXiejinPoints() {
  const yuxuXiejin = typeof getYuxuXiejinBonus === 'function' ? getYuxuXiejinBonus() : 0;
  const feijiangXiejin = typeof getFeijiangXiejinBonus === 'function' ? getFeijiangXiejinBonus() : 0;
  const qingnangXiejin = typeof getQingnangXiejinBonus === 'function' ? getQingnangXiejinBonus() : 0;
  return Math.max(0, getTotalNeiLi() / 100 + yuxuXiejin + feijiangXiejin + qingnangXiejin);
}
function getXiejinRate(enemyValue = 0, myPoints = getXiejinPoints()) {
  return calcFiveSkillRate(myPoints, enemyValue);
}
function getXiejinReduce(neiLi = getTotalNeiLi(), xiejinPoints = getXiejinPoints()) {
  return (Math.max(0, Number(neiLi) || 0) * (1 + Math.max(0, Number(xiejinPoints) || 0) / 100)) / 3.5;
}

const MARTIAL_KEYS = ['fist', 'blade', 'sword', 'changbing', 'qimen', 'hidden'];
const MARTIAL_LABELS = { fist: '拳掌', blade: '刀法', sword: '剑法', changbing: '长兵', qimen: '奇门', hidden: '暗器' };

function getPlayerBestMartial() {
  const values = {
    fist: getTotalFist(),
    sword: getTotalSword(),
    blade: getTotalBlade(),
    changbing: getTotalChangbing(),
    qimen: getTotalQimen(),
    hidden: getTotalHidden()
  };
  let key = 'fist';
  for (const k of MARTIAL_KEYS) if (values[k] > values[key]) key = k;
  return { key, label: MARTIAL_LABELS[key], value: values[key] };
}
function getPlayerMartialMax() {
  return getPlayerBestMartial().value;
}

function getEnemyMartialMatch(e, key) {
  if (!e) return 0;
  return Number(e[key]) || 0;
}
function getEnemyMartialMax(e) {
  return getEnemyMartialMatch(e, getPlayerBestMartial().key);
}
