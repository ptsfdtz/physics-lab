import { dial, type Experiment } from './model.ts';

const level = (name: string, initial: number) => dial(name, '', 1, 6, initial);
const energy = (n: number, z = 1) => -13.6 * (z / n) ** 2;

export const modern: Record<string, Experiment> = {
  '/modern/atom': {
    controls: [level('主量子数 n', 2), dial('核电荷数 Z', '', 1, 6, 1)],
    formula: 'rₙ = a₀n²/Z，Eₙ = −13.6 Z²/n² eV',
    question: '用玻尔模型比较氢原子与类氢离子。主量子数加倍，轨道半径怎样变化？',
    discrete: true,
    calculate: ([n, z]) => ({
      readings: [
        ['轨道半径', (52.92 * n * n) / z, 'pm'],
        ['能量', energy(n, z), 'eV'],
        ['电离所需能量', -energy(n, z), 'eV'],
      ],
      scene: { kind: 'atom', n, z },
      caption: '仅考虑单电子原子或离子。圆环示意玻尔模型中允许的轨道，实际电子由量子态描述。',
    }),
  },
  '/modern/energy-level': {
    controls: [level('终态 n₂', 2), level('初态 n₁', 3)],
    formula: 'ΔE = E₂ − E₁，λ = hc/|ΔE|',
    question: '让氢原子在不同能级间跃迁，观察吸收或发射光子的能量。',
    discrete: true,
    calculate: ([final, initial]) => {
      const change = energy(final) - energy(initial);
      return {
        readings: [
          ['原子能量变化', change, 'eV'],
          ['光子能量', change === 0 ? null : Math.abs(change), 'eV'],
          ['光子波长', change === 0 ? null : 1239.84 / Math.abs(change), 'nm'],
        ],
        scene: { kind: 'levels', initial, final },
        caption:
          change === 0
            ? '初态和终态相同，没有跃迁。'
            : change > 0
              ? '原子吸收光子，跃迁至较高能级。'
              : '原子发射光子，跃迁至较低能级。',
      };
    },
  },
  '/modern/nuclear': {
    controls: [
      dial('反应前后质量差 Δm', 'u', -0.01, 0.01, 0.004, 0.0001),
      dial('反应次数', '次', 1, 100, 10),
    ],
    formula: 'Q = Δmc²，1 u · c² ≈ 931.494 MeV',
    question: '用反应物总静质量减去生成物总静质量。质量差的正负如何对应吸能和放能？',
    calculate: ([delta, count]) => {
      const q = delta * 931.494;
      return {
        readings: [
          ['单次反应能', q, 'MeV'],
          ['总反应能', q * count, 'MeV'],
          ['总反应能换算值', q * count * 0.1602176634, 'pJ'],
        ],
        scene: {
          kind: 'bars',
          data: [
            ['释放能量', Math.max(q, 0)],
            ['吸收能量', Math.max(-q, 0)],
          ],
          scale: 9.31494,
        },
        caption:
          '两条形图表示单次反应。' +
          (q > 0
            ? '生成物总静质量减小，反应释放能量。'
            : q < 0
              ? '生成物总静质量增大，反应吸收能量。'
              : '总静质量不变，反应能为零。'),
      };
    },
  },
};
