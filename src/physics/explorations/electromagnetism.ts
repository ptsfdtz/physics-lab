import { dial, type Experiment, radians } from './model.ts';

const distance = () => dial('距离 r', 'm', 0.5, 5, 2, 0.05);
const charge = (name = '场源电荷 Q') => dial(name, 'μC', -10, 10, 5, 0.5);
const angle = () => dial('夹角 θ', '°', 0, 180, 60);
const field = () => dial('磁感应强度 B', 'T', 0, 2, 0.8, 0.05);
const area = () => dial('线圈面积 S', 'cm²', 10, 500, 200, 10);
const turns = () => dial('匝数 N', '匝', 10, 500, 100, 10);
const periodControl = () => dial('时间 t', 'ms', 0, 40, 3, 0.2);
const voltage = () => dial('峰值 Uₘ', 'V', 10, 400, 310, 10);
const coulombConstant = 8.99e9;

export const electromagnetism: Record<string, Experiment> = {
  '/em/electric-field/coulomb': {
    controls: [distance(), charge('电荷 q₁'), charge('电荷 q₂')],
    formula: 'F₂ = kq₁q₂/r²，k ≈ 8.99 × 10⁹ N·m²/C²',
    question: '左边放 q₁，右边放 q₂。改变电荷符号，再把两点电荷的距离加倍。',
    calculate: ([r, a, b]) => {
      const force = (coulombConstant * 1e-9 * a * b) / (r * r);
      return {
        readings: [
          ['q₂ 受力', force, 'mN'],
          ['q₁ 受力', -force, 'mN'],
          ['力的大小', Math.abs(force), 'mN'],
        ],
        scene: { kind: 'charges', left: a, right: b, distance: r / 5, force },
        caption:
          '真空中向右为正。' +
          (force === 0
            ? '有一个电荷量为零。'
            : force > 0
              ? '同号电荷相互排斥。'
              : '异号电荷相互吸引。'),
      };
    },
  },
  '/em/electric-field/field-strength': {
    controls: [distance(), charge(), charge('试探电荷 q')],
    formula: 'E = kQ/r²，F = qE',
    question: '固定场源电荷，在它右侧放一个试探电荷。反转试探电荷的符号，电场会改变吗？',
    calculate: ([r, q, test]) => {
      const e = (coulombConstant * 1e-6 * q) / (r * r);
      return {
        readings: [
          ['电场强度', e, 'N/C'],
          ['试探电荷受力', (test * e) / 1000, 'mN'],
        ],
        scene: {
          kind: 'charges',
          left: q,
          right: test,
          distance: r / 5,
          force: e / 1000,
          probe: true,
        },
        caption: '箭头表示试探位置的电场方向，向右为正。负试探电荷受力方向与电场相反。',
      };
    },
  },
  '/em/electric-field/potential': {
    controls: [distance(), charge(), charge('试探电荷 q')],
    formula: 'φ = kQ/r，Eₚ = qφ',
    question: '取无穷远处为零电势。比较同一位置上正、负电荷的电势能。',
    calculate: ([r, q, test]) => {
      const potential = (coulombConstant * 1e-6 * q) / r;
      return {
        readings: [
          ['电势', potential, 'V'],
          ['电势能', (potential * test) / 1000, 'mJ'],
        ],
        scene: {
          kind: 'charges',
          left: q,
          right: test,
          distance: r / 5,
          force: potential / r / 1000,
          probe: true,
        },
        caption: '箭头指示电场方向，沿电场方向电势降低。电势由场源和位置决定。',
      };
    },
  },
  '/em/electric-field/particle-motion': {
    controls: [
      dial('时间 t', 's', 0, 2, 1.2, 0.01),
      dial('初速度 v₀', 'm/s', 2, 12, 6),
      dial('竖直向上电场 E', 'N/C', 1, 10, 4),
      dial('电荷量 q', 'μC', -3, 3, 1, 0.5),
    ],
    formula: 'x = v₀t，y = qEt²/(2m)',
    question: '质量 1 mg 的粒子沿水平方向进入匀强电场。忽略重力，比较两种电性的轨迹。',
    calculate: ([t, v, e, q]) => {
      const a = q * e;
      return {
        readings: [
          ['竖直位移', (a * t * t) / 2, 'm'],
          ['水平位移', v * t, 'm'],
          ['竖直速度', a * t, 'm/s'],
          ['加速度', a, 'm/s²'],
        ],
        scene: { kind: 'trajectory', speed: v, time: t, acceleration: a },
        caption: '电场向上为正。横轴范围 0 至 24 m，纵轴范围 −60 至 60 m。虚线标出 2 秒内的轨迹。',
      };
    },
  },
  '/em/magnetic-field/basic': {
    controls: [
      angle(),
      field(),
      dial('电流 I', 'A', 0, 10, 4, 0.2),
      dial('导线长度 L', 'm', 0.1, 2, 0.5, 0.1),
    ],
    formula: 'F = BIL sin θ',
    question: '匀强磁场中转动一段直导线。电流平行于磁场时，导线还受安培力吗？',
    calculate: ([theta, b, i, l]) => {
      const force = theta === 180 ? 0 : b * i * l * Math.sin(radians(theta));
      return {
        readings: [
          ['安培力', force, 'N'],
          ['垂直磁场分量', theta === 180 ? 0 : b * Math.sin(radians(theta)), 'T'],
        ],
        scene: {
          kind: 'magnet',
          angle: radians(theta),
          direction: -force,
          field: b,
          magnitude: i,
          label: 'I',
        },
        caption: force
          ? '磁场向右，电流箭头在纸面内。⊗ 表示安培力垂直纸面向里。'
          : '此时安培力为零。',
      };
    },
  },
  '/em/magnetic-field/lorentz-force': {
    controls: [angle(), field(), charge('粒子电荷 q'), dial('速率 v', 'km/s', 1, 100, 40)],
    formula: 'F = |q|vB sin θ',
    question: '速度与磁场方向的夹角怎样影响洛伦兹力？切换电荷的正负，检查力的方向。',
    calculate: ([theta, b, q, v]) => {
      const force = theta === 180 ? 0 : q * v * b * Math.sin(radians(theta));
      return {
        readings: [
          ['磁力大小', Math.abs(force), 'mN'],
          ['垂直磁场的速率分量', theta === 180 ? 0 : v * Math.sin(radians(theta)), 'km/s'],
        ],
        scene: {
          kind: 'magnet',
          angle: radians(theta),
          direction: -force,
          field: b,
          magnitude: v,
          label: 'v',
        },
        caption:
          force === 0
            ? '此时磁力为零。'
            : force > 0
              ? '磁场向右，正电荷受力垂直纸面向里（⊗）。'
              : '磁场向右，负电荷受力垂直纸面向外（⊙）。',
      };
    },
  },
  '/em/magnetic-field/particle-motion': {
    controls: [
      dial('磁感应强度 B', 'T', 0.5, 4, 1.5, 0.025),
      dial('速率 v', 'm/s', 1, 8, 4),
      dial('时间 t', 's', 0, 10, 1, 0.1),
      dial('电荷符号', '', -1, 1, 1, 2),
    ],
    formula: 'r = mv/(|q|B)，T = 2πm/(|q|B)',
    question: '粒子垂直射入向纸面外的匀强磁场。质量 1 mg，电荷量大小 1 μC。速率会影响周期吗？',
    calculate: ([b, v, t, sign]) => ({
      readings: [
        ['半径', v / b, 'm'],
        ['周期', (2 * Math.PI) / b, 's'],
        ['洛伦兹力大小', v * b, 'μN'],
      ],
      scene: {
        kind: 'orbit',
        angle: -sign * b * t,
        radius: v / b / 16,
        clockwise: sign > 0,
        body: 'B ⊙',
      },
      caption:
        sign > 0
          ? '正电荷顺时针运动，磁力始终垂直于速度。'
          : '负电荷逆时针运动，磁力只改变速度方向。',
    }),
  },
  '/em/induction/flux': {
    controls: [dial('磁场与面法线夹角', '°', 0, 180, 45), field(), area()],
    formula: 'Φ = BS cos θ',
    question: '改变线圈朝向。当磁场平行于线圈平面时，磁通量是多少？',
    calculate: ([theta, b, s]) => {
      const cos = theta === 90 ? 0 : Math.cos(radians(theta));
      return {
        readings: [
          ['磁通量', b * s * 0.1 * cos, 'mWb'],
          ['磁场法向分量', b * cos, 'T'],
        ],
        scene: { kind: 'coil', angle: radians(theta), field: b, induced: 0, flux: true },
        caption: '橙色箭头为选定的面法线。磁场与法线反向时磁通量为负。',
      };
    },
  },
  '/em/induction/faraday': {
    controls: [
      dial('变化时间 Δt', 's', 0.1, 5, 1, 0.05),
      dial('磁场变化 ΔB', 'T', -2, 2, 1, 0.1),
      area(),
      turns(),
    ],
    formula: 'ℰ平均 = −NΔΦ/Δt，ΔΦ = SΔB',
    question: '线圈平面垂直于匀强磁场。磁通量变化相同时，缩短变化时间会怎样？',
    calculate: ([t, delta, s, n]) => {
      const flux = (delta * s) / 10000;
      const emf = (-n * flux) / t;
      return {
        readings: [
          ['平均电动势', emf, 'V'],
          ['每匝磁通量变化', flux * 1000, 'mWb'],
          ['磁场变化率', delta / t, 'T/s'],
        ],
        scene: { kind: 'coil', angle: 0, field: delta, induced: emf },
        caption: '向右为法线正向。蓝色表示磁场变化，橙色表示闭路时感应磁场的方向。',
      };
    },
  },
  '/em/induction/lenz': {
    controls: [
      dial('外磁场变化率', 'T/s', -5, 5, 2, 0.05),
      dial('回路电阻 R', 'Ω', 1, 40, 10),
      turns(),
      area(),
    ],
    formula: 'I = −(NS/R) · dB/dt',
    question: '闭合线圈垂直于外磁场。让向右的外磁场先增强再减弱，观察感应磁场。',
    calculate: ([rate, resistance, n, s]) => {
      const emf = (-n * s * rate) / 10000;
      return {
        readings: [
          ['感应电流', emf / resistance, 'A'],
          ['感应电动势', emf, 'V'],
        ],
        scene: { kind: 'coil', angle: 0, field: rate, induced: emf / resistance },
        caption:
          rate === 0
            ? '外磁通量不变，没有感应电流。'
            : '忽略自感。橙色感应磁场总与蓝色外场变化方向相反。约定向右为正法线。',
      };
    },
  },
  '/em/ac/sine': {
    controls: [
      periodControl(),
      voltage(),
      dial('频率 f', 'Hz', 25, 100, 50, 5),
      dial('初相 φ', '°', 0, 360, 0, 5),
    ],
    formula: 'u = Uₘ sin(2πft + φ)',
    question: '给正弦电压加入初相。曲线平移后，频率是否改变？',
    calculate: ([ms, u, f, phase]) => {
      const angle = (2 * Math.PI * f * ms) / 1000 + radians(phase);
      return {
        readings: [
          ['瞬时电压', u * Math.sin(angle), 'V'],
          ['周期', 1000 / f, 'ms'],
          ['有效值', u / Math.SQRT2, 'V'],
        ],
        scene: { kind: 'wave', phase: angle, cycles: 2, amplitude: u / 400 },
        caption: '橙点标出当前相位，向右显示此后两个周期。计算时将毫秒换算为秒。',
      };
    },
  },
  '/em/ac/effective-value': {
    controls: [voltage(), dial('纯电阻 R', 'Ω', 10, 200, 50, 5), dial('通电时间', 's', 1, 30, 10)],
    formula: 'U有效 = Uₘ/√2，Q = U有效²t/R',
    question: '50 Hz 正弦电压作用于电阻。产生同样热量的直流电压是多少？',
    calculate: ([u, r, t]) => {
      const rms = u / Math.SQRT2;
      return {
        readings: [
          ['电压有效值', rms, 'V'],
          ['电流有效值', rms / r, 'A'],
          ['发热量', (rms * rms * t) / r, 'J'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['交流峰值', u],
            ['交流有效值', rms],
            ['等效直流电压', rms],
          ],
          scale: 400,
        },
        caption: '通电时间取整周期。有效值依据电流的热效应定义，正弦电压在整周期内的平均值为零。',
      };
    },
  },
  '/em/ac/transformer': {
    controls: [
      dial('副线圈匝数 N₂', '匝', 10, 500, 150, 5),
      dial('原线圈匝数 N₁', '匝', 50, 500, 300, 10),
      dial('输入有效电压', 'V', 10, 240, 220, 10),
      dial('负载电阻', 'Ω', 20, 400, 100, 10),
    ],
    formula: 'U₂/U₁ = N₂/N₁，U₁I₁ = U₂I₂',
    question: '理想变压器接纯电阻负载。让副线圈匝数超过原线圈，比较两侧的电压与电流。',
    calculate: ([n2, n1, u, r]) => {
      const out = (u * n2) / n1;
      return {
        readings: [
          ['输出电压', out, 'V'],
          ['输入电流', (out * out) / (r * u), 'A'],
          ['输出电流', out / r, 'A'],
          ['输出功率', (out * out) / r, 'W'],
        ],
        scene: { kind: 'transformer', ratio: n2 / n1 },
        caption: '忽略损耗，输入功率等于输出功率。图中绕组疏密示意匝数比例。',
      };
    },
  },
};
