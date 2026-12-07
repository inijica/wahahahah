/* 游戏百科：分类公式与数值影响说明（在 minigames.js 后、game.js 前加载） */
const WIKI_CATEGORIES = [
  {
    id: 'attrs',
    name: '基础属性',
    intro: '角色核心属性、派生面板与六维武学的基础计算方式及作用范围。',
    cards: [
      {
        title: '四维基础属性（根骨 / 悟性 / 定力 / 体魄）',
        summary: '四维基础属性主要来源于开局加点、武功突破、生活技艺及陪伴分享。',
        formulas: [
          { label: '外功 / 内功修炼加成', expr: '属性加成 = 1 + 总根骨 × 0.03' },
          { label: '招式 / 轻功修炼加成', expr: '属性加成 = 1 + 总悟性 × 0.03' },
          { label: '内力获取速度倍率', expr: '内力速度倍率 = 1 + 总定力 × 0.025' },
          { label: '气血上限', expr: '最大气血 = floor(80 + 总体魄 × 25)' }
        ],
        impacts: [
          '根骨：每点提升 3% 外功、内功及农夫技艺经验速度，并增加 0.5 点「延绵不绝」。',
          '悟性：每点提升 3% 招式、轻功及庖丁、丹生经验速度，增加 0.5 点「虚实莫测」，并提高「见微知著」钻研基础获取速度。',
          '定力：每点提升 2.5% 内力自然获取速度与渔者经验速度，增加 0.5 点「神宁气静」，并略微提升钓鱼品质。',
          '体魄：每点直接提供 25 点气血上限，同时参与战斗攻防伤害结算（攻方享有 1.35× 破防加成）。'
        ]
      },
      {
        title: '内力与六维武学',
        summary: '内力随时间持续增长，六维武学决定对应兵刃/招式的威力上限与一击制敌。',
        formulas: [
          { label: '总内力速率', expr: '每分钟内力 = Σ(各门内功基础速率 × 每重倍率) × (1 + 总定力 × 0.025)' },
          { label: '内力固定减伤（参考）', expr: '每 1 点总内力提供 0.5 点内力减伤与反震抵扣基准' },
          { label: '一击制敌基础值', expr: '基础一击制敌 = 最高武学 / 10' },
          { label: '卸劲归元基础值', expr: '基础卸劲归元 = 总内力 / 100' }
        ],
        impacts: [
          '内力同时影响「每段基础伤害差值」「内力比值独立乘区」「卸劲归元减伤」以及部分武功护盾/反震数值。',
          '六维武学（拳掌、刀法、剑法、长兵、奇门、暗器）中，出手按当前武功对应分类取攻方武学，防御时按守方六维中的最高值 / 2 折算。'
        ]
      },
      {
        title: '行动速度、命中与闪避',
        summary: '轻功与部分心法/技艺共同构成出手频率与攻防命中率。',
        formulas: [
          { label: '基础行动速度', expr: '总速度 = 0.15 + 青鸢等轻功每重加成 + 突破节点加成' },
          { label: '基础命中率', expr: '总命中 = 0.90 + 轻功每重命中 + 突破节点加成' },
          { label: '基础闪避率', expr: '总闪避 = 0.10 + 轻功每重闪避 + 突破节点加成' }
        ],
        impacts: [
          '轻功的「每重线性属性」（如速度、命中、闪避）均受该门轻功「见微知著每重收益倍率」加成，但轻功加成为基础倍率的 70% 折算。',
          '实战中还会叠加【太乙】【思退】【冯虚御风】【截脉】【活脉】【沉渊】等临时修正。'
        ]
      }
    ]
  },
  {
    id: 'combat',
    name: '战斗与伤害',
    intro: '实时行动条推进、命中闪避判定以及统一伤害结算链路。',
    cards: [
      {
        title: '行动条（AP）与最终跑条速度',
        summary: '全场所有存活且未眩晕的角色按最高速角色归一化同频推进。',
        formulas: [
          { label: '最终跑条速度', expr: '跑条速度 = max(0, 基础速度 - 沉渊减速 - 截脉层数 × 0.01) + 活脉层数 × 每层加速' },
          { label: '行动条推进', expr: '每步进度 = (自身跑条速度 / 全场最高跑条速度) × 单步基准' }
        ],
        impacts: [
          '全场跑条速度最高的角色固定每 1 真实秒（开启 2× 奖励时间则为 0.5 真实秒）行动 1 次，其余角色按速度比值等比行动。',
          '「沉渊」（渔者 Lv.125 解锁）仅作用于敌方，直接扣除其行动速度：渔者等级 / 30。',
          '「眩晕」期间跑条速度为 0 且行动条清零；「先天罡气」Lv.50 受击可直接推进 30% 行动条。'
        ]
      },
      {
        title: '命中与闪避判定',
        summary: '采用平滑缩放曲线而非简单相减，避免高属性后出现极端溢出。',
        formulas: [
          { label: '缩放值', expr: 'H = 攻方有效命中 × 100，E = 守方有效闪避 × 100' },
          { label: '攻防比 r\'', expr: 'r\' = (H + 100) / (E + 100)' },
          { label: '实际命中率', expr: 'r\' ≤ 0.5 → 0%；r\' ≥ 2 → 100%；其间 = ((r\' - 0.5) / 1.5) ^ 0.8' },
          { label: '溢出命中', expr: '溢出命中 = max(0, 攻方有效命中 - (2 × 守方有效闪避 + 1))' }
        ],
        impacts: [
          '当敌我命中、闪避均以小数表示（如 0.90 代表 90%）时，每提高 100% 闪避或命中即对应 H/E 增加 100。',
          '「青鸢飞纵」（青鸢步法 Lv.100）：首次闪避判定失败后额外再判定一次，第二次判定时自身有效闪避率降低 30%。'
        ]
      },
      {
        title: '统一伤害结算公式',
        summary: '所有武功攻击均先算每段基础伤害，再经过内力比值乘区、固定减伤、卸劲归元与独立乘区。',
        formulas: [
          { label: '每段基础伤害', expr: 'max(0, [20 + (攻方内力 × 1.35 - 守方内力) × 0.5 + (攻方体魄 × 1.35 - 守方体魄 × (1 - 无视体魄比)) × 1.5 + (攻方对应武学 × 1.35 - 守方最高武学 / 2) × 2.5] × 招式倍率) + 每段固定加值' },
          { label: '内力比值乘区', expr: '内力倍率 = max(0, 1 + ((攻方有效内力 + 100) / (守方有效内力 + 100) - 1) / 2)' },
          { label: '减伤与最终伤害', expr: '最终伤害 = max(0, round((max(0, 段伤和 + 固定增伤 - 守方固定减伤 - 卸劲抵消) × 其他独立乘区) × 10) / 10)' }
        ],
        impacts: [
          '攻方的内力、体魄、对应武学在破防计算中均享有 ×1.35 的攻方优势系数，而守方武学防御基准为六维最高值的一半。',
          '内力比值乘区在固定减伤之前乘入：内力领先越多，更容易击穿高减伤目标；内力落后也会直接拉低破防前的原始伤害。',
          '若最终伤害不足以突破守方固定减伤与卸劲归元，伤害最低为 0（不会强行保底 1 点伤害）。'
        ]
      }
    ]
  },
  {
    id: 'fiveSkills',
    name: '五项判定与状态',
    intro: '延绵不绝、虚实莫测、神宁气静、一击制敌、卸劲归元及各类战斗状态说明。',
    cards: [
      {
        title: '五项判定通用触发与效果公式',
        summary: '攻防双方在各自对应属性上展开对抗，高于对手越多，触发率与效果强度越高。',
        formulas: [
          { label: '触发几率', expr: '触发率 = clamp(80 × (我方数值 / 敌方数值) - 55, 0, 100)%' },
          { label: '效果倍率', expr: '效果值 = 基础效果 × max(0, 1 + 0.5 × (我方数值 / 敌方数值 - 1))' }
        ],
        impacts: [
          '当双方数值相等（比值 = 1）时，触发几率为 80 - 55 = 25%，效果值等于基础效果。',
          '比值达到 1.9375（接近 2 倍）时，触发几率即达 100% 封顶；比值 ≤ 0.6875 时触发几率为 0%。',
          '敌方对应属性 ≤ 0 而我方 > 0 时，触发几率直接为 100%，效果计算中比值按 2 计（即 1.5 倍基础效果）。'
        ]
      },
      {
        title: '五项数值构成与实战效果',
        summary: '每项均有基础来源与对应武功/技艺/羁绊加成。',
        formulas: [
          { label: '延绵不绝', expr: '数值 = 总根骨 × 0.5 + 加成；触发时按基础 0.25 缩放倍率连击' },
          { label: '虚实莫测', expr: '数值 = 总悟性 × 0.5 + 加成；触发时本次命中加成基础 +50%' },
          { label: '神宁气静', expr: '数值 = 总定力 × 0.5 + 加成；触发时本次闪避加成基础 +30%' },
          { label: '一击制敌', expr: '数值 = 最高武学 / 10 + 加成；触发时伤害 × (1 + 基础 0.50 × 缩放)' },
          { label: '卸劲归元', expr: '数值 = 总内力 / 100 + 加成；触发抵消 = 守方有效内力 × (1 + 守方卸劲 / 100) / 2.5' }
        ],
        impacts: [
          '「一击制敌」与「卸劲归元」均按一次完整出手判定一次，不按多段拆分。',
          '若守方拥有【诸邪辟易】效果，攻方触发「一击制敌」时该次最终伤害减半（×0.5）。'
        ]
      },
      {
        title: '常见战斗状态效果一览',
        summary: '战斗中可叠加或消退的增益、减益与护盾机制。',
        formulas: [
          { label: '打穴（减内力）', expr: '每层 -1 点有效内力（飞石破 Lv.20 起翻倍为 -2），每 2 秒消退 1 层' },
          { label: '截脉（减速）', expr: '每层 -0.01 行动速度，每 3 秒消退 1 层' },
          { label: '撼山势（上限 100）', expr: '每层出手附加 体魄 × 0.08 固定增伤（震山拳 Lv.100 翻倍）' },
          { label: '思退（上限 9）', expr: '每层闪避 +5%；九思剑法 Lv.20 起满 9 层闪避后触发反击' },
          { label: '冯虚御风（上限 7）', expr: '每层闪避 +10%；并按回合/持续回血机制回复气血' },
          { label: '浩然气 / 持续伤害', expr: '浩然气每层 100 护盾上限；流血每层每秒 20 点，诡异毒素每层每秒 10 点' }
        ],
        impacts: [
          '先天罡气（玉虚心法）：Lv.10 起护盾量 = 有效内力（Lv.70 起 × (1 + 等级/100)），护盾期间额外提供 有效内力 × 根骨 / 500 减伤；Lv.30 起受击反震 有效内力 / 5 × (Lv.70 起 1 + 2×等级/100) - 攻方有效内力 × 0.5（无视其他减伤）。',
          '打穴直接压低守方的「有效内力」，会同步削弱其内力减伤、内力比值乘区与卸劲归元基准。'
        ]
      }
    ]
  },
  {
    id: 'training',
    name: '修炼与见微知著',
    intro: '武功升级经验、属性/要求效率公式，以及「玄览通微 · 见微知著」完整机制。',
    cards: [
      {
        title: '武功升级经验与修炼速度',
        summary: '武功所需经验随重数与原始难度指数提升，修炼速度受交互效率、达标比例、属性与见微知著影响。',
        formulas: [
          { label: '武功难度系数', expr: '难度系数 = d × (d - 0.1) × (1 + 0.02 × 重数 × d) × d' },
          { label: '升级所需经验', expr: '经验需求 = (150 + 50n + 20n(n - 1)) ^ (1 + n / 150) × 难度系数' },
          { label: '每分钟修炼经验', expr: '经验/分 = (20 + 交互效率) × 修炼效率 × 属性加成 × 其他加成 × 2 × (1 + 见微知著 × 0.01)' },
          { label: '修炼效率', expr: '修炼效率 = max(0.01, 各前置条件 (实际属性 / 实际要求) 的平均值)' }
        ],
        impacts: [
          '前置修炼要求不满足时仍可修炼，但「修炼效率」会按当前属性与要求之比同比例缩放（最低 1%）。',
          '「见微知著」一方面每点直接提供 +1% 修炼速度，另一方面还会大幅降低所有前置修炼要求，实现双重提速。'
        ]
      },
      {
        title: '玄览通微 · 见微知著获取公式',
        summary: '钻研与修炼/钓鱼/烹饪并行；切换钻研目标不会清空已累计的基础值与累计时长。',
        formulas: [
          { label: '每秒基础增量', expr: '基础/秒 = [0.01 + (裸悟性 / 5000) × (1 + (裸内力 + 六维裸武学之和) / 1000000)] / (原始难度 × 2.5) × 勤耕不辍倍率' },
          { label: '时间系数', expr: '时间系数 = 1 + √t / 10 + t / 500   （t 为该门武功累计钻研分钟数）' },
          { label: '当前见微知著 x', expr: 'x = 累计基础值 × 时间系数' }
        ],
        impacts: [
          '只有人物「裸悟性」「裸内力」与「六维武学裸值之和」计入钻研基础速度，不含武功/羁绊等后天加成。',
          '武功原始难度 d 越高，基础钻研越慢；累计钻研同一门武功的时间 t 越长，时间系数越大，存量基础值也会被一起放大。',
          '农夫 Lv.125【勤耕不辍】可直接提升见微知著的基础获取速度。'
        ]
      },
      {
        title: '见微知著对武功收益的影响',
        summary: '见微知著可降低修炼门槛，并按分段软上限倍率放大各门武功的每重线性属性。',
        formulas: [
          { label: '降低修炼要求', expr: '减免比例 r = x / (x + 500)；实际要求 = max(1, 原要求 × (1 - r))' },
          { label: '原始收益倍率', expr: '原始倍率 R = 1 + √x / 25 + x / 7500' },
          { label: '软上限后实际倍率', expr: 'R ≤ 2 → R；2 < R ≤ 5.75 → 2 + (R - 2)×0.8；5.75 < R ≤ 15.75 → 5 + (R - 5.75)×0.5；R > 15.75 → 10 + (R - 15.75)×0.2' },
          { label: '轻功专属折算', expr: '轻功最终倍率 = 1 + (实际倍率 - 1) × 0.7' }
        ],
        impacts: [
          '当 x = 500 时，所有前置修炼要求直接减半；x 越高越趋近于降为 1，但边际增速逐渐平缓。',
          '软上限按「实际倍率」触发：超过 2 倍后增速减慢 20%，超过 5 倍后减速 50%，超过 10 倍后减速 80%。',
          '每重收益倍率仅作用于「每重线性增长的数值」（如每重体魄、剑法、内功速率等），各重数的固定突破节点奖励不乘该倍率。'
        ]
      }
    ]
  },
  {
    id: 'techniques',
    name: '生活技艺',
    intro: '渔者、庖丁、农夫、丹生四大生活技艺的升级、耗时、品质与突破联动公式。',
    cards: [
      {
        title: '通用技艺升级与丹生减免',
        summary: '四大生活技艺共用同一套基础经验曲线，并共同享受「丹生」的等级减免与经验倍率。',
        formulas: [
          { label: '技艺升级经验', expr: '所需经验 = (125 + 25n(n - 1) + 2n(n - 1)²) × max(0.1, 1 - 丹生减免)' },
          { label: '丹生经验减免', expr: 'Lv.10/25/50/100 分别 -10% / -10% / -20% / -30%（加算，上限减免 70%）' },
          { label: '丹生全技艺倍率', expr: '丹生倍率 = (1 + 0.025 × 丹生等级) × (1 + Lv.25/50/100 节点加算)' }
        ],
        impacts: [
          '渔者受总定力（+3%/点）、农夫受总根骨（+3%/点）、庖丁与丹生受总悟性（+3%/点）加成，且均再乘以丹生全技艺倍率。'
        ]
      },
      {
        title: '渔者（钓鱼）与沉渊',
        summary: '提升渔者等级可大幅缩短抛竿时间、提高鱼获品质与重量，并解锁并发垂钓与敌方减速。',
        formulas: [
          { label: '垂钓读条时长', expr: '时长 = max(1000ms, 25000ms / 速度系数 - 节点减时)；速度系数 = max(0.1, 1 + L/100 - (并发? 0.6 : 0))' },
          { label: '钓鱼品质 Q', expr: 'P = 0.03L + 0.001×定力，E = 1 + 0.01L；原始 Q = (100×R1×(1+R2×P) + max(0, 70(P-0.25))) × E' },
          { label: '鱼重与双倍', expr: '鱼重倍率 = 1 + Q × 0.0015；Lv.50 起双倍概率 = min(100%, max(0, L - 20)%)' },
          { label: '沉渊（Lv.125）', expr: '战斗中敌方行动速度额外降低：渔者等级 / 30' }
        ],
        impacts: [
          'Lv.30 与 Lv.50 分别直接减少 1 秒与 2 秒基础读条时间；Q < 5 时会脱钩空军。',
          'Lv.100 解锁边修炼/绘画边钓鱼，并发期间钓鱼速度系数减算 0.6。'
        ]
      },
      {
        title: '庖丁（烹饪）与庖丁刀法',
        summary: '烹饪品质决定成品的加成档位，累计烹饪 100 次后可领悟「庖丁刀法」。',
        formulas: [
          { label: '烹饪品质 Q', expr: 'P = 0.03L + 0.001×悟性，E = 1 + 0.01L；再加灶台(10/30)、庖丁固定与刀法加成，乘以品质倍率' },
          { label: '烤鱼 / 水煮档位', expr: 'Q ≤ 20 为 0.75×，≤ 50 为 0.9×，> 50 起为 1.2 + 0.1 × floor((Q - 51) / 100)' },
          { label: '炖菜档位', expr: 'Q ≤ 70 为 0.5×，≤ 140 为 0.8×，≤ 200 为 1.1×，≤ 350 为 1.3×，> 350 起 1.5 + 0.25 × floor((Q - 351)/150)' },
          { label: '双倍产出概率', expr: 'Lv.50 起双倍概率 = max(0, 庖丁等级 - 20)%' }
        ],
        impacts: [
          '后山火堆固定灶台加成为 10，抵达京城后小宅灶台提升至 30。',
          '庖丁等级不仅提升菜品品质，还直接强化「庖丁刀法」的修炼效率（+等级×1%）、伤害倍率（1 + 等级/100）与刀法属性。'
        ]
      },
      {
        title: '农夫（种植）与丹生（绘画）',
        summary: '种植提供稳定食材来源并在后期反哺钻研；丹生提升绘画效率并扩展陪伴人数上限。',
        formulas: [
          { label: '农作物成熟时间', expr: '时间 = max(1s, (15分钟 - 节点减时) / (1 + 农夫等级 × 0.02))' },
          { label: '农作物品质', expr: '品质 = round((100 + 农夫等级 × 5) × 农夫品质乘区)' },
          { label: '勤耕不辍（Lv.125）', expr: '见微知著基础获取速度额外提高：(10 + 农夫等级 / 5)%' },
          { label: '绘画时长与经验', expr: '单幅时长 = max(5s, 15分钟 / (1 + 丹生等级 / 100))；每秒经验 = (10 + 2×丹生等级 + 已画数) × 悟性加成 × 丹生倍率 / 60' }
        ],
        impacts: [
          '农夫 Lv.10 缩短 30 秒、Lv.50 缩短 90 秒基础种植时间；Lv.50 起获得 min(100%, 等级 - 20)% 双倍收获概率。',
          '丹生初始支持 1 位同伴陪伴，Lv.50 解锁第 2 个陪伴槽位，Lv.120 解锁第 3 个陪伴槽位。'
        ]
      }
    ]
  },
  {
    id: 'bondAndSys',
    name: '羁绊与系统',
    intro: '陪伴属性分享、羁绊增长以及离线 2× 奖励时间机制。',
    cards: [
      {
        title: '陪伴加成与羁绊增长',
        summary: '将已解锁的角色设为陪伴，可持续提升羁绊并按比例共享其自身属性给主角。',
        formulas: [
          { label: '陪伴属性分享比例', expr: '分享比例 = floor(15 + 羁绊值 / 100) / 4 %（对同伴各项属性乘算后向下取整）' },
          { label: '陪伴羁绊增长', expr: '处于陪伴状态时，每 10 分钟自动增加 5 点羁绊（单次最多补算 24 次）' },
          { label: '同时陪伴上限', expr: '默认 1 人；丹生 Lv.50 → 2 人；丹生 Lv.120 → 3 人' }
        ],
        impacts: [
          '羁绊角色拥有各自独立的内力与武功修为，会随时间推进自动修炼与积累内力，并同步反馈到主角的陪伴属性分享中。',
          '部分特定羁绊阈值（如 50 / 120 羁绊）还会解锁额外的武学、刀法或一击制敌联动加成。'
        ]
      },
      {
        title: '离线奖励时间（2× 加速）',
        summary: '离线不再直接一次性弹出结算收益，而是转化为可随时开关的双倍加速时钟。',
        formulas: [
          { label: '奖励时间累计', expr: '单次新增奖励时间 = min(离线时长, 24小时) / 2   （单次最多 +12 小时，可跨次累加）' },
          { label: '加速效果', expr: '奖励时间激活期间，全局游戏时钟以 2× 速度推进' }
        ],
        impacts: [
          '2× 时钟同步作用于武功修炼、内力自然增长、玄览通微钻研、钓鱼、农田、绘画以及战斗速度。',
          '可在顶部右上角点击奖励时间徽章随时暂停或恢复消耗，也可以在「设置」中关闭离线奖励时间累计。'
        ]
      }
    ]
  }
];

const wikiState = {
  activeCat: 'attrs',
  search: ''
};

let _wikiBound = false;

function wikiFormatSearchText(card, catName) {
  const parts = [catName, card.title, card.summary];
  for (const f of card.formulas || []) parts.push(f.label, f.expr);
  for (const imp of card.impacts || []) parts.push(imp);
  return parts.join(' ').toLowerCase();
}

function renderWikiTabs() {
  const tabsEl = $('wikiTabs');
  if (!tabsEl) return;
  const searching = !!wikiState.search.trim();
  tabsEl.innerHTML = WIKI_CATEGORIES.map(cat => {
    const active = !searching && wikiState.activeCat === cat.id ? ' active' : '';
    return `<button type="button" class="wiki-tab${active}" data-wiki-cat="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</button>`;
  }).join('');
}

function renderWikiCardHtml(card, catBadge) {
  const formulasHtml = (card.formulas || []).map(f => `
    <div class="wiki-formula-row">
      <span class="wiki-formula-label">${escapeHtml(f.label)}</span>
      <code class="wiki-formula-expr">${escapeHtml(f.expr)}</code>
    </div>
  `).join('');

  const impactsHtml = (card.impacts || []).length
    ? `<ul class="wiki-impacts">${card.impacts.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`
    : '';

  const badgeHtml = catBadge ? `<span class="wiki-cat-badge">${escapeHtml(catBadge)}</span>` : '';

  return `
    <section class="wiki-card">
      <div class="wiki-card-head">
        <h3>${escapeHtml(card.title)}</h3>
        ${badgeHtml}
      </div>
      <p class="wiki-card-summary">${escapeHtml(card.summary)}</p>
      ${formulasHtml ? `<div class="wiki-formula-list">${formulasHtml}</div>` : ''}
      ${impactsHtml}
    </section>
  `;
}

function renderWikiContent() {
  const contentEl = $('wikiContent');
  if (!contentEl) return;
  const kw = wikiState.search.trim().toLowerCase();
  if (kw) {
    const matched = [];
    for (const cat of WIKI_CATEGORIES) {
      for (const card of cat.cards) {
        if (wikiFormatSearchText(card, cat.name).includes(kw)) {
          matched.push({ card, catName: cat.name });
        }
      }
    }
    if (!matched.length) {
      contentEl.innerHTML = '<div class="wiki-empty">未找到与当前关键词匹配的公式或说明，请换个词试试。</div>';
      return;
    }
    contentEl.innerHTML = `
      <div class="wiki-cat-intro">共找到 <b>${matched.length}</b> 条相关词条</div>
      <div class="wiki-card-list">
        ${matched.map(m => renderWikiCardHtml(m.card, m.catName)).join('')}
      </div>
    `;
    return;
  }

  const cat = WIKI_CATEGORIES.find(c => c.id === wikiState.activeCat) || WIKI_CATEGORIES[0];
  contentEl.innerHTML = `
    <div class="wiki-cat-intro">${escapeHtml(cat.intro)}</div>
    <div class="wiki-card-list">
      ${cat.cards.map(card => renderWikiCardHtml(card, '')).join('')}
    </div>
  `;
}

function renderWikiModal() {
  renderWikiTabs();
  renderWikiContent();
}

function openWiki(catId) {
  if (catId && WIKI_CATEGORIES.some(c => c.id === catId)) {
    wikiState.activeCat = catId;
  }
  const ov = $('wikiOverlay');
  if (!ov) return;
  renderWikiModal();
  ov.classList.add('show');
  const body = ov.querySelector('.wiki-body');
  if (body) body.scrollTop = 0;
}

function closeWiki() {
  const ov = $('wikiOverlay');
  if (ov) ov.classList.remove('show');
}

function bindWikiEvents() {
  if (_wikiBound) return;
  _wikiBound = true;

  const helpBtn = $('wikiHelpBtn');
  if (helpBtn) {
    helpBtn.addEventListener('click', () => openWiki());
  }

  const closeBtn = $('wikiCloseBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeWiki);
  }

  const ov = $('wikiOverlay');
  if (ov) {
    ov.addEventListener('click', e => {
      if (e.target === ov) closeWiki();
    });
  }

  const tabsEl = $('wikiTabs');
  if (tabsEl) {
    tabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.wiki-tab');
      if (!btn || !btn.dataset.wikiCat) return;
      wikiState.activeCat = btn.dataset.wikiCat;
      wikiState.search = '';
      const searchEl = $('wikiSearchInput');
      if (searchEl) searchEl.value = '';
      renderWikiModal();
      const body = ov ? ov.querySelector('.wiki-body') : null;
      if (body) body.scrollTop = 0;
    });
  }

  const searchEl = $('wikiSearchInput');
  if (searchEl) {
    searchEl.addEventListener('input', () => {
      wikiState.search = searchEl.value || '';
      renderWikiModal();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const modal = $('wikiOverlay');
      if (modal && modal.classList.contains('show')) {
        closeWiki();
      }
    }
  });
}

bindWikiEvents();
