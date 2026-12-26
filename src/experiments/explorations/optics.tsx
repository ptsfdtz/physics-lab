import type { Scene } from '@/physics/explorations/model';
import { fringeSamples } from '@/physics/explorations/waves';

import { blue, Label, Line, orange, pale, slate, teal } from './geometry';
import { points } from './numbers';

export function Optics({
  scene: s,
}: {
  scene: Extract<Scene, { kind: 'ray' | 'lens' | 'fringes' | 'wave' }>;
}) {
  switch (s.kind) {
    case 'ray': {
      const dx = 90 * Math.sin(s.incident),
        dy = 90 * Math.cos(s.incident);
      return (
        <>
          <rect x={0} y={108} width={500} height={108} fill="#daeafc" opacity=".75" />
          <Line x={32} y={108} dx={436} dy={0} />
          <Line x={250} y={8} dx={0} dy={200} dash color={slate} />
          <Line x={250 - dx} y={108 - dy} dx={dx} dy={dy} arrow color={blue} />
          <Line x={250} y={108} dx={dx} dy={-dy} arrow color={orange} />
          {s.refracted !== null && (
            <Line
              x={250}
              y={108}
              dx={90 * Math.sin(s.refracted)}
              dy={90 * Math.cos(s.refracted)}
              arrow
              color={blue}
            />
          )}
          <Label x={56} y={88}>
            介质 1
          </Label>
          <Label x={56} y={138}>
            介质 2
          </Label>
          <Label x={290} y={23}>
            法线
          </Label>
        </>
      );
    }
    case 'lens': {
      const { distance: u, focal: f, image: v, height: h } = s;
      // Scale x and y separately so distant images and low magnifications stay in frame.
      const xScale = 210 / Math.max(u, Math.abs(v ?? 0), f * 1.2);
      const objectHeight = Math.min(62, h * 10, (74 * u) / Math.max(1, Math.abs(v ?? 0)));
      const imageHeight = v === null ? 0 : (objectHeight * v) / u;
      const source = 250 - u * xScale,
        end = 250 + (v ?? 0) * xScale;
      const top = 108 - objectHeight;
      const ray = (y: number, slope: number) => {
        const length = Math.min(225, Math.abs((slope > 0 ? 205 - y : y - 11) / slope));
        return <Line x={250} y={y} dx={length} dy={slope * length} color={teal} />;
      };
      return (
        <>
          <Line x={12} y={108} dx={476} dy={0} />
          <ellipse cx={250} cy={108} rx={7} ry={92} fill="#addafb" stroke={blue} />
          {[-1, 1].map(direction => (
            <g key={direction}>
              <circle cx={250 + direction * f * xScale} cy={108} r={3} fill={slate} />
              {f * xScale > 15 && (
                <Label x={250 + direction * f * xScale} y={130}>
                  F
                </Label>
              )}
            </g>
          ))}
          <Line x={source} y={108} dx={0} dy={-objectHeight} arrow color={blue} />
          <Line x={source} y={top} dx={250 - source} dy={0} color={teal} />
          <Line x={source} y={top} dx={250 - source} dy={objectHeight} color={teal} />
          {ray(top, objectHeight / (f * xScale))}
          {ray(108, objectHeight / (u * xScale))}
          {v !== null && (
            <>
              {v < 0 &&
                [top, 108].map(y => (
                  <Line
                    key={y}
                    x={250}
                    y={y}
                    dx={end - 250}
                    dy={108 + imageHeight - y}
                    color={orange}
                    dash
                  />
                ))}
              <Line x={end} y={108} dx={0} dy={imageHeight} color={orange} arrow />
            </>
          )}
          <Label x={36} y={25} color={blue}>
            物体
          </Label>
          <Label x={458} y={25} color={orange}>
            {v === null ? '无像' : v > 0 ? '实像' : '虚像'}
          </Label>
        </>
      );
    }
    case 'fringes': {
      const screenX = (position: number) => 250 + 20 * position;
      const x = screenX(s.position);
      return (
        <>
          <rect x={44} y={46} width={412} height={118} rx={8} fill="#14213a" />
          {fringeSamples(s.spacing, s.width).map(({ x: position, brightness }) => (
            <rect
              key={position}
              x={screenX(position) - 0.5}
              y={52}
              width={1}
              height={106}
              fill="#77efff"
              opacity={brightness}
            />
          ))}
          <path d={`M${x - 7} 29 h14 l-7 12 Z`} fill={orange} />
          <Line x={x} y={48} dx={0} dy={113} color={orange} />
          {[-10, -5, 0, 5, 10].map(n => (
            <Label key={n} x={screenX(n)} y={190}>
              {n} mm
            </Label>
          ))}
        </>
      );
    }
    case 'wave': {
      const { amplitude, phase, cycles, second } = s;
      const value = (i: number, shift: number) =>
        amplitude * 78 * Math.sin(phase + (Math.PI * 2 * cycles * i) / 240 + shift);
      const result = (i: number) => value(i, 0) + (second === undefined ? 0 : value(i, second));
      return (
        <>
          <Line x={36} y={108} dx={428} dy={0} />
          <Line x={40} y={20} dx={0} dy={176} />
          {second !== undefined &&
            [0, second].map((shift, index) => (
              <polyline
                key={index}
                points={points(241, i => [40 + (420 * i) / 240, 108 - value(i, shift)])}
                fill="none"
                stroke={index ? teal : pale}
                strokeDasharray="5 4"
                strokeWidth={2}
              />
            ))}
          <polyline
            points={points(241, i => [40 + (420 * i) / 240, 108 - result(i)])}
            stroke={blue}
            strokeWidth={3}
            fill="none"
          />
          <circle cx={40} cy={108 - result(0)} r={6} fill={orange} stroke="white" strokeWidth={2} />
          <Label x={462} anchor="end" y={204}>
            {cycles > 0 ? '时间 →' : '位置 →'}
          </Label>
        </>
      );
    }
  }
}
