import { degrees, dial, type Experiment, radians, steps, tick } from './model.ts';

const tau = 2 * Math.PI;
const amplitude = () => dial('振幅 A', 'cm', 1, 10, 6, 0.5);
const frequency = () => dial('频率 f', 'Hz', 0.5, 3, 1, 0.1);
const time = () => dial('时间 t', 's', 0, 4, 0.4, 0.02);
const index = (name: string) => dial(name, '', 1, 2, 1.5, 0.01);
const screenPosition = dial('屏上位置 x', 'mm', -10, 10, 0, 0.05);

export function intensity(position: number, spacing: number, width: number) {
  const beta = (Math.PI * position) / width;
  const envelope = beta === 0 ? 1 : Math.sin(beta) / beta;
  return (envelope * Math.cos((Math.PI * position) / spacing)) ** 2;
}

// Sample every selectable x, including both ends of the screen.
export function fringeSamples(spacing: number, width: number) {
  return Array.from({ length: steps(screenPosition) + 1 }, (_, i) => {
    const x = tick(screenPosition, i);
    return { x, brightness: intensity(x, spacing, width) };
  });
}

export const waves: Record<string, Experiment> = {
  '/waves/shm': {
    controls: [
      time(),
      amplitude(),
      dial('劲度系数 k', 'N/m', 2, 40, 16, 0.5),
      dial('质量 m', 'kg', 0.5, 4, 1, 0.1),
    ],
    formula: 'x = A cos(ωt)，ω = √(k/m)',
    question: '把弹簧振子拉到最右端后释放。改变振幅会改变周期吗？',
    calculate: ([t, a, k, m]) => {
      const w = Math.sqrt(k / m);
      const x = a * Math.cos(w * t);
      return {
        readings: [
          ['位移', x, 'cm'],
          ['速度', -a * w * Math.sin(w * t), 'cm/s'],
          ['加速度', -w * w * x, 'cm/s²'],
          ['周期', tau / w, 's'],
        ],
        scene: { kind: 'spring', position: x / 10, amplitude: a / 10 },
        caption: '忽略摩擦和弹簧质量，虚线为平衡位置。振子经过平衡位置时速率最大。',
      };
    },
  },
  '/waves/mechanical-wave': {
    controls: [time(), frequency(), dial('波长 λ', 'm', 1, 6, 3, 0.2), amplitude()],
    formula: 'y = A sin[2π(ft − x/λ)]，v = fλ',
    question: '波沿水平方向传播。追踪 x = 0 处的橙色质点，它随波峰向右移动吗？',
    calculate: ([t, f, wavelength, a]) => ({
      readings: [
        ['原点位移', a * Math.sin(tau * f * t), 'cm'],
        ['波速', wavelength * f, 'm/s'],
        ['周期', 1 / f, 's'],
      ],
      scene: { kind: 'wave', phase: tau * f * t, cycles: -6 / wavelength, amplitude: a / 10 },
      caption: '图示从原点向右 6 m 内的横波。各质点仅在平衡位置上下振动。',
    }),
  },
  '/waves/interference': {
    controls: [dial('初相差 Δφ', '°', 0, 360, 120, 2), amplitude(), frequency(), time()],
    formula: 'A合 = 2A |cos(Δφ/2)|',
    question: '叠加同向、同频、等振幅的两列简谐波。把相差调到 180°，观察合成波。',
    calculate: ([delta, a, f, t]) => {
      const phase = tau * f * t;
      const second = radians(delta);
      return {
        readings: [
          ['合振幅', 2 * a * Math.abs(Math.cos(second / 2)), 'cm'],
          ['原点合位移', a * (Math.sin(phase) + Math.sin(phase + second)), 'cm'],
        ],
        scene: { kind: 'wave', phase, second, cycles: -2, amplitude: a / 20 },
        caption: '虚线表示两个分波，实线表示逐点相加的合成波。相位差为半个周期时完全抵消。',
      };
    },
  },
  '/optics/reflection-refraction': {
    controls: [
      dial('入射角 i', '°', 0, 89, 40),
      { ...index('入射介质 n₁'), initial: 1 },
      index('折射介质 n₂'),
    ],
    formula: '反射角 = i，n₁ sin i = n₂ sin r',
    question: '让光从高折射率介质射入低折射率介质，增大入射角，寻找全反射的条件。',
    calculate: ([angle, n1, n2]) => {
      const incident = radians(angle);
      const sine = (n1 * Math.sin(incident)) / n2;
      const refracted = sine > 1 + 1e-12 ? null : Math.asin(Math.min(1, sine));
      return {
        readings: [
          ['折射角', refracted === null ? null : degrees(refracted), '°'],
          ['反射角', angle, '°'],
          ['临界角', n1 > n2 ? degrees(Math.asin(n2 / n1)) : null, '°'],
        ],
        scene: { kind: 'ray', incident, refracted },
        caption:
          refracted === null
            ? '已发生全反射，没有透射光线。'
            : '角度从法线量起。蓝色为入射与折射光，橙色为反射光。',
      };
    },
  },
  '/optics/imaging': {
    controls: [
      dial('物距 u', 'cm', 2, 60, 30, 0.25),
      dial('凸透镜焦距 f', 'cm', 5, 25, 10),
      dial('物高 H', 'cm', 1, 8, 4, 0.5),
    ],
    formula: '1/f = 1/u + 1/v，M = −v/u',
    question: '把物体从两倍焦距外移到焦点内侧，比较像的虚实、方向和大小。',
    calculate: ([u, f, h]) => {
      const v = u === f ? null : (u * f) / (u - f);
      return {
        readings: [
          ['像距', v, 'cm'],
          ['放大率', v === null ? null : -v / u, ''],
          ['像高', v === null ? null : (-v * h) / u, 'cm'],
        ],
        scene: { kind: 'lens', distance: u, focal: f, image: v, height: h },
        caption:
          v === null
            ? '物体位于焦点，出射光平行，没有有限距离的像。'
            : v < 0
              ? '虚线是反向延长线。物体同侧成正立虚像，像距为负。'
              : '橙色为倒立实像，负像高表示倒立。画面按物距与像距缩放。',
      };
    },
  },
  '/optics/wave-optics': {
    controls: [
      screenPosition,
      dial('波长 λ', 'nm', 400, 750, 550, 5),
      dial('双缝间距 d', 'mm', 0.15, 0.5, 0.25, 0.01),
      dial('屏距 L', 'm', 1, 3, 1.5, 0.1),
    ],
    formula: 'Δx = λL/d，I/I₀ = sinc²(πax/λL) cos²(πdx/λL)',
    question: '双缝各宽 0.05 mm。改变狭缝间距，观察单缝衍射包络内的干涉条纹。',
    calculate: ([x, lambda, d, l]) => {
      const spacing = (lambda * l) / 1000 / d;
      const width = (lambda * l) / 1000 / 0.05;
      return {
        readings: [
          ['相对光强', intensity(x, spacing, width) * 100, '%'],
          ['干涉间距', spacing, 'mm'],
          ['衍射首暗纹距离', width, 'mm'],
        ],
        scene: { kind: 'fringes', spacing, width, position: x },
        caption: '远场小角度近似，sinc β = sin β/β。指针标记屏上位置，亮度表示相对光强。',
      };
    },
  },
};
