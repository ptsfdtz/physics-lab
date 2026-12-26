import { G as g } from '../constants.ts';

import { dial, type Experiment, radians } from './model.ts';

const time = () => dial('时间 t', 's', 0, 6, 2, 0.05);
const mass = (name = '质量 m') => dial(name, 'kg', 1, 10, 2, 0.5);
const radius = () => dial('半径 r', 'm', 0.5, 5, 2, 0.1);
const gravityConstant = 6.6743e-11;

export const mechanics: Record<string, Experiment> = {
  '/mechanics/forces/newton-first-law': {
    controls: [time(), dial('初速度 v₀', 'm/s', -5, 5, 3, 0.2), mass()],
    formula: 'ΣF = 0，a = 0，x = v₀t',
    question: '光滑水平面上没有水平外力。改变质量，速度能自行改变吗？',
    calculate: ([t, v, m]) => ({
      readings: [
        ['位移', v * t, 'm'],
        ['速度', v, 'm/s'],
        ['动量', m * v, 'kg·m/s'],
      ],
      scene: { kind: 'track', x: (v * t) / 30, velocity: v },
      caption: v === 0 ? '合力为零，物体保持静止。' : '物体保持匀速直线运动，蓝色箭头表示速度。',
    }),
  },
  '/mechanics/forces/newton-second-law': {
    controls: [dial('水平合力 F', 'N', -20, 20, 8, 0.25), mass(), time()],
    formula: 'a = F/m，v = at，x = at²/2',
    question: '小车从静止开始。保持合力不变，把小车质量加倍，观察加速度。',
    calculate: ([f, m, t]) => {
      const a = f / m;
      return {
        readings: [
          ['加速度', a, 'm/s²'],
          ['末速度', a * t, 'm/s'],
          ['位移', (a * t * t) / 2, 'm'],
        ],
        scene: { kind: 'track', x: (f / 20) * (t / 6) ** 2, velocity: a * t, acceleration: a },
        caption: '蓝色表示速度，橙色表示加速度。向右为正，位置按当前质量缩放。',
      };
    },
  },
  '/mechanics/forces/newton-third-law': {
    controls: [dial('A 对 B 的力', 'N', -30, 30, 12, 0.5), mass('A 的质量'), mass('B 的质量')],
    formula: 'Fᴬ→ᴮ = −Fᴮ→ᴬ，a = F/m',
    question: '两物体之间只有相互作用力。改变其中一个质量，比较两个力和两个加速度。',
    calculate: ([f, a, b]) => ({
      readings: [
        ['B 对 A 的力', -f, 'N'],
        ['A 的加速度', -f / a, 'm/s²'],
        ['B 的加速度', f / b, 'm/s²'],
      ],
      scene: { kind: 'pair', a: -f, b: f, labelA: 'A 受力', labelB: 'B 受力' },
      caption: '作用力和反作用力大小相等，方向相反，分别作用在两个物体上。',
    }),
  },
  '/mechanics/forces/multi-body-system': {
    controls: [dial('拉动 B 的力', 'N', 0, 40, 18, 0.5), mass('A 的质量'), mass('B 的质量')],
    formula: 'a = F/(mₐ + mᵦ)，T = mₐa',
    question: '光滑水平面上用不可伸长的轻绳连接 A、B。增大 A 的质量，绳张力怎样变化？',
    calculate: ([f, a, b]) => {
      const acceleration = f / (a + b);
      return {
        readings: [
          ['绳张力', a * acceleration, 'N'],
          ['共同加速度', acceleration, 'm/s²'],
          ['B 的合力', b * acceleration, 'N'],
        ],
        scene: {
          kind: 'pair',
          a: a * acceleration,
          b: b * acceleration,
          labelA: 'A 合力',
          labelB: 'B 合力',
          joined: true,
        },
        caption: '向右拉 B。两车加速度相同，A 只受绳的水平拉力，B 的合力为 F − T。',
      };
    },
  },
  '/mechanics/energy/work': {
    controls: [
      dial('力与位移的夹角', '°', 0, 180, 45),
      dial('恒力 F', 'N', 0, 30, 12),
      dial('位移 s', 'm', 0, 10, 5, 0.5),
    ],
    formula: 'W = Fs cos θ',
    question: '保持位移向右不变。转动力的方向，观察功在什么时候由正变负。',
    calculate: ([angle, f, s]) => {
      const horizontal = angle === 90 ? 0 : f * Math.cos(radians(angle));
      const work = horizontal * s;
      return {
        readings: [
          ['力做的功', work, 'J'],
          ['水平分力', horizontal, 'N'],
          ['竖直分力', f * Math.sin(radians(angle)), 'N'],
        ],
        scene: { kind: 'force', angle: radians(angle), length: f / 30, distance: s / 10 },
        caption:
          work === 0
            ? '该力不做功。'
            : work > 0
              ? '力与位移的夹角为锐角或零，力做正功。'
              : '力在位移方向的分量为负，力做负功。',
      };
    },
  },
  '/mechanics/energy/power': {
    controls: [
      dial('工作时间 t', 's', 1, 60, 12, 0.5),
      dial('输入功率', 'W', 50, 500, 200, 10),
      dial('机械效率 η', '%', 0, 100, 75),
    ],
    formula: 'P出 = ηP入，W出 = P出 t',
    question: '机器以恒定输入功率运行。比较同一时间内的输入功、有用功和损耗。',
    calculate: ([t, p, eff]) => {
      const power = (p * eff) / 100;
      const input = p * t;
      const work = power * t;
      return {
        readings: [
          ['有用功', work, 'J'],
          ['输出功率', power, 'W'],
          ['损耗', input - work, 'J'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['输入功', input],
            ['有用功', work],
            ['损耗', input - work],
          ],
          scale: p * 60,
        },
        caption: '有用功与输入功之比就是机械效率。',
      };
    },
  },
  '/mechanics/energy/kinetic-energy': {
    controls: [
      dial('末速率 v', 'm/s', 0, 20, 10, 0.1),
      mass(),
      dial('初速率 v₀', 'm/s', 0, 20, 6, 0.5),
    ],
    formula: 'Eₖ = mv²/2，W合 = ΔEₖ',
    question: '改变末速率。合力做负功时，动能怎样变化？',
    calculate: ([v, m, v0]) => {
      const initial = (m * v0 * v0) / 2;
      const end = (m * v * v) / 2;
      return {
        readings: [
          ['末动能', end, 'J'],
          ['初动能', initial, 'J'],
          ['合力功', end - initial, 'J'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['初动能', initial],
            ['末动能', end],
          ],
          scale: 200 * m,
        },
        caption: '动能始终非负，末动能与初动能的差可以为负。',
      };
    },
  },
  '/mechanics/energy/potential-energy': {
    controls: [
      dial('弹簧形变量 x', 'cm', 0, 50, 20, 0.5),
      dial('劲度系数 k', 'N/m', 50, 800, 400, 10),
      mass(),
      dial('离地高度 h', 'm', 0, 4, 1, 0.1),
    ],
    formula: 'E弹 = kx²/2，E重 = mgh',
    question: '以地面为零势能面。比较轻弹簧储能和高处物体的重力势能。',
    calculate: ([cm, k, m, h]) => {
      const elastic = (k * (cm / 100) ** 2) / 2;
      const gravity = m * g * h;
      return {
        readings: [
          ['弹性势能', elastic, 'J'],
          ['重力势能', gravity, 'J'],
          ['弹力大小', (k * cm) / 100, 'N'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['弹性势能', elastic],
            ['重力势能', gravity],
          ],
          scale: Math.max(gravity, k / 8),
        },
        caption: '弹簧满足胡克定律。形变量用米代入，形变量加倍时弹性势能变为四倍。',
      };
    },
  },
  '/mechanics/energy/mechanical-energy-conservation': {
    controls: [dial('已下落比例', '%', 0, 100, 40), dial('释放高度 H', 'm', 1, 30, 10), mass()],
    formula: 'mgh + mv²/2 = mgH',
    question: '物体由静止自由下落。忽略空气阻力，观察两种能量如何转换。',
    calculate: ([percent, h, m]) => {
      const total = m * g * h;
      // At 100% the multiplier must be exactly one, including for fractional masses.
      const kinetic = total * (percent / 100);
      return {
        readings: [
          ['动能', kinetic, 'J'],
          ['重力势能', total - kinetic, 'J'],
          ['机械能', total, 'J'],
          ['速率', Math.sqrt((2 * kinetic) / m), 'm/s'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['动能', kinetic],
            ['重力势能', total - kinetic],
            ['机械能', total],
          ],
          scale: total,
        },
        caption: '地面为零势能面。动能与重力势能之和不随位置变化。',
      };
    },
  },
  '/mechanics/momentum/impulse': {
    controls: [time(), dial('恒力 F', 'N', -12, 12, 4, 0.5), mass()],
    formula: 'I = Ft，p = mv = I（初速为零）',
    question: '物体从静止开始受恒力。比较不同力和作用时间产生的冲量。',
    calculate: ([t, f, m]) => ({
      readings: [
        ['冲量', f * t, 'N·s'],
        ['动量', f * t, 'kg·m/s'],
        ['速度', (f * t) / m, 'm/s'],
      ],
      scene: {
        kind: 'track',
        x: (f / 12) * (t / 6) ** 2,
        velocity: (f * t) / m,
        acceleration: f / m,
      },
      caption: '向右为正。蓝色速度箭头随冲量改变，橙色为加速度。位置按当前质量缩放。',
    }),
  },
  '/mechanics/momentum/momentum-theorem': {
    controls: [
      dial('制动时间 Δt', 's', 0.1, 5, 1, 0.05),
      mass(),
      dial('初速度 v₀', 'm/s', 1, 20, 8),
    ],
    formula: 'F平均 = Δp/Δt，Δp = −mv₀',
    question: '向右运动的物体匀减速至静止，制动时间加倍，平均力如何变化？',
    calculate: ([t, m, v]) => {
      const distance = (v * t) / 2;
      return {
        readings: [
          ['平均力', (-m * v) / t, 'N'],
          ['动量变化', -m * v, 'kg·m/s'],
          ['制动距离', distance, 'm'],
        ],
        scene: { kind: 'track', x: distance / 50, velocity: 0, acceleration: -v / t },
        caption: '小车标记制动终点，橙色箭头表示制动过程的加速度。冲量一定时，制动越久所需力越小。',
      };
    },
  },
  '/mechanics/momentum/conservation': {
    controls: [dial('分离后 A 的速度', 'm/s', -10, 0, -4, 0.1), mass('A 的质量'), mass('B 的质量')],
    formula: 'mₐvₐ + mᵦvᵦ = 0',
    question: '两车从静止开始由内力推开。若 A 更重，要保持总动量为零，B 需要多快？',
    calculate: ([va, a, b]) => {
      const vb = (-a * va) / b;
      return {
        readings: [
          ['B 的速度', vb, 'm/s'],
          ['A 的动量', a * va, 'kg·m/s'],
          ['B 的动量', b * vb, 'kg·m/s'],
        ],
        scene: { kind: 'pair', a: va, b: vb, labelA: 'A 速度', labelB: 'B 速度' },
        caption: '水平外力之和为零。两车动量大小相等、方向相反，速度大小与质量成反比。',
      };
    },
  },
  '/mechanics/momentum/collision': {
    controls: [
      dial('恢复系数 e', '', 0, 1, 0.75, 0.01),
      mass('入射车 A 质量'),
      mass('静止车 B 质量'),
      dial('入射速度 u', 'm/s', 1, 12, 6),
    ],
    formula: 'mₐu = mₐvₐ + mᵦvᵦ，vᵦ − vₐ = eu',
    question: '让 A 正碰静止的 B。调节恢复系数，比较弹性碰撞和完全非弹性碰撞。',
    calculate: ([e, a, b, u]) => {
      const va = ((a - e * b) * u) / (a + b);
      const vb = ((1 + e) * a * u) / (a + b);
      const loss = (((a * b) / (a + b)) * (1 - e * e) * u * u) / 2;
      return {
        readings: [
          ['A 碰后速度', va, 'm/s'],
          ['B 碰后速度', vb, 'm/s'],
          ['动能损失', loss, 'J'],
          ['总动量', a * va + b * vb, 'kg·m/s'],
        ],
        scene: { kind: 'pair', a: va, b: vb, labelA: 'A 碰后', labelB: 'B 碰后' },
        caption:
          e === 1
            ? '弹性碰撞，动能与动量都守恒。'
            : e === 0
              ? '碰后两车同速，动能损失最大。'
              : '碰后总动量保持不变，部分动能转化为内能等其他形式的能。',
      };
    },
  },
  '/mechanics/circular-motion/basic': {
    controls: [time(), radius(), dial('角速度 ω', 'rad/s', 0.5, 5, 2, 0.1)],
    formula: 's = ωrt，v = ωr，T = 2π/ω',
    question: '物体做匀速圆周运动，转过一圈时，路程与位移有什么不同？',
    calculate: ([t, r, w]) => ({
      readings: [
        ['路程', w * r * t, 'm'],
        ['位移大小', 2 * r * Math.abs(Math.sin((w * t) / 2)), 'm'],
        ['线速度大小', w * r, 'm/s'],
        ['周期', (2 * Math.PI) / w, 's'],
      ],
      scene: { kind: 'orbit', angle: w * t, radius: r / 5, body: '圆心' },
      caption: '物体从最右侧出发，蓝色箭头指向瞬时速度方向。',
    }),
  },
  '/mechanics/circular-motion/centripetal-force': {
    controls: [dial('速率 v', 'm/s', 0, 10, 4, 0.1), radius(), mass()],
    formula: 'F向 = mv²/r = T',
    question: '光滑水平面上用轻绳牵引小球。保持半径不变，速率加倍需要多大的拉力？',
    calculate: ([v, r, m]) => ({
      readings: [
        ['绳张力', (m * v * v) / r, 'N'],
        ['向心加速度', (v * v) / r, 'm/s²'],
        ['角速度', v / r, 'rad/s'],
      ],
      scene: {
        kind: 'orbit',
        angle: 0.6,
        radius: r / 5,
        body: '系点',
        moving: v !== 0,
        inward: (v * v) / 100,
      },
      caption: '竖直方向重力和支持力平衡，橙色箭头表示轻绳提供的向心力。',
    }),
  },
  '/mechanics/circular-motion/critical-condition': {
    controls: [dial('最高点速率', 'm/s', 0, 12, 5, 0.1), radius(), mass()],
    formula: 'T + mg = mv²/r，v临界 = √(gr)',
    question: '轻绳拉球在竖直平面转动。球经过最高点时，何时轻绳刚好绷直？',
    calculate: ([v, r, m]) => {
      const tension = m * ((v * v) / r - g);
      return {
        readings: [
          ['所需张力', tension, 'N'],
          ['临界速率', Math.sqrt(g * r), 'm/s'],
          ['重力', m * g, 'N'],
        ],
        scene: {
          kind: 'orbit',
          angle: Math.PI / 2,
          radius: r / 5,
          body: '圆心',
          moving: v !== 0,
          inward: Math.max(0, tension) / ((m * 144) / r),
        },
        caption:
          tension < 0
            ? '所需张力为负，绳不能推球，这一圆轨道不能维持。'
            : '重力与绳的拉力共同提供向心力，橙色箭头表示张力。',
      };
    },
  },
  '/mechanics/gravity/law': {
    controls: [
      dial('球心距离 r', 'm', 1, 12, 4, 0.1),
      dial('天体 A 质量', '10⁶ kg', 1, 30, 10),
      dial('天体 B 质量', '10⁶ kg', 1, 30, 5),
    ],
    formula: 'F = GMm/r²，G ≈ 6.6743 × 10⁻¹¹ N·m²/kg²',
    question: '将两个物体视为质点。把间距加倍，万有引力变为原来的几分之几？',
    calculate: ([r, a, b]) => {
      const f = (gravityConstant * a * b * 1e12) / (r * r);
      return {
        readings: [
          ['引力', f, 'N'],
          ['A 的加速度', f / a, 'μm/s²'],
          ['B 的加速度', f / b, 'μm/s²'],
        ],
        scene: { kind: 'charges', left: 0, right: 0, distance: r / 12, force: -f, gravity: true },
        caption: '两个物体受到的引力大小相同，均指向对方。',
      };
    },
  },
  '/mechanics/gravity/orbital-motion': {
    controls: [dial('距地高度 h', 'km', 200, 40200, 400, 200), dial('绕行比例', '%', 0, 100, 18)],
    formula: 'v = √(GM/r)，T = 2πr/v',
    question: '卫星绕地球做圆周运动。升高轨道后，卫星的速度和周期怎样变化？',
    calculate: ([h, phase]) => {
      // Earth's standard gravitational parameter in km³/s²; mean radius in km.
      const r = 6371 + h;
      const v = Math.sqrt(398600.44 / r);
      return {
        readings: [
          ['轨道速率', v, 'km/s'],
          ['周期', (2 * Math.PI * r) / v / 60, 'min'],
          ['轨道半径', r, 'km'],
          ['向心加速度', ((v * v) / r) * 1000, 'm/s²'],
        ],
        scene: { kind: 'orbit', angle: (phase * Math.PI) / 50, radius: r / 46571, body: '地球' },
        caption: '忽略大气阻力，取地球半径 6371 km。轨道半径从地心量起。',
      };
    },
  },
};
