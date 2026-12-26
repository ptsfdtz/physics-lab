import { useMemo } from 'react';

import { type Experiment, profile, type Reading } from '@/physics/explorations/model';

import { blue, Line, orange } from './geometry';
import { display } from './numbers';

export function Graph({
  experiment,
  fixed,
  position,
  reading,
}: {
  experiment: Experiment;
  fixed: number[];
  position: number;
  reading: Reading;
}) {
  const c = experiment.controls[0];
  const [label, value, unit] = reading;
  const data = useMemo(() => profile(experiment, fixed), [experiment, fixed]);
  const ys = data.flatMap(({ y }) => (y === null ? [] : [y]));
  const low = Math.min(0, ...ys);
  const high = Math.max(0, ...ys);
  const top = high === low ? 1 : high;
  const x = (n: number) => 80 + (400 * (n - c.min)) / (c.max - c.min);
  const y = (n: number) => 147 - (128 * (n - low)) / (top - low);
  // Stop at undefined points (a focal plane or total internal reflection).
  const path = data
    .map(({ x: a, y: b }, i) =>
      b === null ? '' : `${data[i - 1]?.y == null ? 'M' : 'L'}${x(a).toFixed(2)} ${y(b).toFixed(2)}`
    )
    .join(' ');
  const title = label + (unit ? ' / ' + unit : '');
  const axis = c.label + (c.unit ? ' / ' + c.unit : '');
  return (
    <figure className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <strong className="text-sm font-medium text-blue-700">{title}</strong>
        <span>{axis} →</span>
      </figcaption>
      <svg
        className="mx-auto block w-full max-h-56"
        viewBox="0 0 500 185"
        role="img"
        aria-label={`${label}随${c.label}变化的${experiment.discrete ? '离散图' : '曲线'}，橙色标出当前读数`}
      >
        {[low, (top + low) / 2, top].map(n => (
          <g key={n}>
            <Line x={80} y={y(n)} dx={400} dy={0} color="#e5edf6" />
            <text fill="#52637a" x={72} y={y(n) + 5} textAnchor="end" fontSize={14}>
              {display(n, 3)}
            </text>
          </g>
        ))}
        <Line x={80} y={19} dx={0} dy={128} />
        <Line x={80} y={y(0)} dx={400} dy={0} />
        {[c.min, c.max].map(n => (
          <text
            key={n}
            fill="#52637a"
            x={x(n)}
            y={173}
            fontSize={15}
            textAnchor={n === c.max ? 'end' : 'start'}
          >
            {display(n)}
          </text>
        ))}
        {experiment.discrete ? (
          data.map(point =>
            point.y === null ? null : (
              <circle key={point.x} cx={x(point.x)} cy={y(point.y)} r={4} fill={blue} />
            )
          )
        ) : (
          <path d={path} fill="none" stroke={blue} strokeWidth={2.5} strokeLinejoin="round" />
        )}
        <Line x={x(position)} y={19} dx={0} dy={128} color={orange} dash />
        {value !== null && (
          <circle
            cx={x(position)}
            cy={y(value)}
            r={6}
            fill={orange}
            stroke="white"
            strokeWidth={2}
          />
        )}
      </svg>
    </figure>
  );
}
