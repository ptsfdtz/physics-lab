import type { Scene } from '@/physics/explorations/model';

import { blue, Cart, Label, Line, orange, pale, slate, teal } from './geometry';
import { points, trajectoryPoint } from './numbers';
import { Optics } from './optics';

// Keep direction and sign clear across several orders of magnitude.
const arrowLength = (value: number) =>
  Math.sign(value) * (18 + 55 * Math.tanh(Math.abs(value) / 14));

export function Illustration({ scene: s }: { scene: Scene }) {
  switch (s.kind) {
    case 'track': {
      const x = 250 + s.x * 134;
      return (
        <>
          <Line x={22} y={156} dx={456} dy={0} color={slate} />
          {Array.from({ length: 17 }, (_, i) => (
            <Line key={i} x={26 + i * 28} y={158} dx={0} dy={i % 4 === 0 ? 12 : 6} />
          ))}
          <Line x={250} y={50} dx={0} dy={104} dash />
          <Label x={250} y={192}>
            0
          </Label>
          <Cart x={x} y={129} />
          <Line x={x} y={84} dx={arrowLength(s.velocity)} dy={0} arrow color={blue} />
          <Label x={x} y={74} color={blue}>
            v
          </Label>
          {s.acceleration !== undefined && (
            <>
              <Line x={x} y={38} dx={arrowLength(s.acceleration)} dy={0} arrow color={orange} />
              <Label x={x} y={28} color={orange}>
                a
              </Label>
            </>
          )}
        </>
      );
    }
    case 'pair': {
      const max = Math.max(1, Math.abs(s.a), Math.abs(s.b));
      return (
        <>
          <Line x={28} y={151} dx={444} dy={0} color={slate} />
          {s.joined && <Line x={140} y={125} dx={220} dy={0} color={slate} />}
          {[s.a, s.b].map((value, i) => {
            const x = i ? 360 : 140;
            return (
              <g key={i}>
                <Label x={x} y={48}>
                  {i ? s.labelB : s.labelA}
                </Label>
                <Line x={x} y={72} dx={(100 * value) / max} dy={0} arrow color={i ? teal : blue} />
                <Cart x={x} y={124} color={i ? teal : blue} name={i ? 'B' : 'A'} />
              </g>
            );
          })}
        </>
      );
    }
    case 'force': {
      const dx = 132 * s.length * Math.cos(s.angle),
        dy = -132 * s.length * Math.sin(s.angle);
      return (
        <>
          <Line x={56} y={162} dx={388} dy={0} />
          <Line x={225} y={162} dx={dx} dy={0} color={orange} arrow />
          <Line x={225 + dx} y={162} dx={0} dy={dy} color={pale} dash />
          <Line x={225} y={162} dx={dx} dy={dy} color={blue} arrow />
          <Line x={225} y={190} dx={172 * s.distance} dy={0} color={teal} arrow />
          <circle cx={225} cy={162} r={6} fill={slate} />
          <Label x={225 + dx} y={150 + dy} color={blue}>
            F
          </Label>
          <Label x={208} y={195} color={teal}>
            s
          </Label>
        </>
      );
    }
    case 'bars':
      return (
        <>
          {s.data.map(([label, value], i) => {
            const y = 108 + (i - (s.data.length - 1) / 2) * 58;
            const color = [blue, teal, orange][i];
            return (
              <g key={label}>
                <Label x={138} y={y + 5} anchor="end">
                  {label}
                </Label>
                <rect x={154} y={y - 11} width={304} height={22} rx={6} fill="#dfe8f4" />
                <rect
                  x={154}
                  y={y - 11}
                  width={(304 * value) / s.scale}
                  height={22}
                  rx={6}
                  fill={color}
                />
              </g>
            );
          })}
        </>
      );
    case 'orbit': {
      const r = 37 + 47 * s.radius,
        x = Math.cos(s.angle),
        y = -Math.sin(s.angle);
      const px = 250 + r * x,
        py = 108 + r * y;
      const tangent = s.clockwise ? -42 : 42;
      return (
        <>
          <circle
            cx={250}
            cy={108}
            r={r}
            stroke={pale}
            strokeDasharray="6 4"
            strokeWidth={2}
            fill="none"
          />
          <Line x={250} y={108} dx={x * r} dy={y * r} />
          <circle cx={250} cy={108} r={s.body === '地球' ? 18 : 5} fill={teal} />
          <Label x={72} y={114}>
            {s.body}
          </Label>
          <Line x={108} y={108} dx={114} dy={0} dash />
          {s.inward !== undefined && (
            <Line
              x={px}
              y={py}
              dx={-x * (r - 8) * Math.sqrt(s.inward)}
              dy={-y * (r - 8) * Math.sqrt(s.inward)}
              arrow
              color={orange}
            />
          )}
          {s.moving !== false && (
            <Line x={px} y={py} dx={y * tangent} dy={-x * tangent} arrow color={blue} />
          )}
          <circle cx={px} cy={py} r={8} fill={blue} stroke="white" strokeWidth={2} />
        </>
      );
    }
    case 'charges': {
      const d = 66 + 70 * s.distance;
      return (
        <>
          <Line x={250 - d} y={109} dx={2 * d} dy={0} dash />
          <Label x={250} y={96}>
            r
          </Label>
          {[s.left, s.right].map((charge, i) => {
            const x = 250 + (i ? d : -d);
            const dx = arrowLength(s.force) * (i ? 1 : -1);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={109}
                  r={25}
                  fill={charge === 0 ? slate : charge > 0 ? orange : blue}
                />
                <Label x={x} y={114} color="white">
                  {s.gravity ? (i ? 'B' : 'A') : charge > 0 ? '+' : charge < 0 ? '−' : '0'}
                </Label>
                {(!s.probe || i === 1) && (
                  <>
                    <Line x={x} y={58} dx={dx} dy={0} arrow color={teal} />
                    {dx !== 0 && (
                      <Label x={x + dx / 2} y={45} color={teal}>
                        {s.probe ? 'E' : 'F'}
                      </Label>
                    )}
                  </>
                )}
              </g>
            );
          })}
        </>
      );
    }
    case 'trajectory': {
      const point = (t: number) => trajectoryPoint(t, s.speed, s.acceleration);
      const [x, y] = point(s.time);
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Line key={i} x={68 + i * 72} y={191} dx={0} dy={-162} color="#c8dbef" arrow />
          ))}
          <Label x={34} y={42}>
            E
          </Label>
          <Line x={52} y={108} dx={400} dy={0} />
          <polyline
            points={points(121, i => point(i / 60))}
            stroke={pale}
            strokeDasharray="6 5"
            strokeWidth={2}
            fill="none"
          />
          <polyline
            points={points(121, i => point((s.time * i) / 120))}
            stroke={blue}
            strokeWidth={3}
            fill="none"
          />
          <circle cx={x} cy={y} r={8} fill={orange} stroke="white" strokeWidth={2} />
        </>
      );
    }
    case 'magnet': {
      const dx = Math.cos(s.angle) * 90,
        dy = -Math.sin(s.angle) * 90;
      return (
        <>
          {s.field !== 0 &&
            [56, 125, 178].map(y => (
              <Line key={y} x={44} y={y} dx={406} dy={0} color={pale} arrow />
            ))}
          <Label x={462} y={61}>
            {s.field === 0 ? 'B = 0' : 'B'}
          </Label>
          {s.magnitude === 0 ? (
            <Label x={230} y={112} color={blue}>
              {s.label} = 0
            </Label>
          ) : (
            <>
              <Line x={230} y={125} dx={dx} dy={dy} color={blue} arrow />
              <Label x={230 + dx} y={112 + dy} color={blue}>
                {s.label}
              </Label>
              <circle cx={230} cy={125} r={6} fill={blue} />
            </>
          )}
          <text x={390} y={109} fontSize={30} fill={orange}>
            {s.direction > 0 ? '⊙' : s.direction < 0 ? '⊗' : '0'}
          </text>
        </>
      );
    }
    case 'coil': {
      const x = Math.cos(s.angle),
        y = -Math.sin(s.angle);
      return (
        <>
          {[56, 108, 160].map(height => (
            <Line
              key={height}
              x={250 - 175 * Math.sign(s.field)}
              y={height}
              dx={350 * Math.sign(s.field)}
              dy={0}
              color="#83b4ef"
              arrow
            />
          ))}
          <ellipse
            cx={250}
            cy={108}
            rx={24}
            ry={74}
            transform={`rotate(${(-s.angle * 180) / Math.PI} 250 108)`}
            stroke={teal}
            strokeWidth={6}
            fill="#bfe9df"
            fillOpacity=".4"
          />
          {s.flux ? (
            <Line x={250} y={108} dx={89 * x} dy={89 * y} color={orange} arrow />
          ) : (
            <Line x={250} y={108} dx={132 * Math.sign(s.induced)} dy={0} color={orange} arrow />
          )}
        </>
      );
    }
    case 'transformer':
      return (
        <>
          <rect
            x={138}
            y={36}
            width={224}
            height={144}
            rx={14}
            fill="none"
            stroke={slate}
            strokeWidth={26}
          />
          {[1, s.ratio].map((ratio, i) => {
            const count = Math.max(2, Math.round((14 * ratio) / Math.max(1, s.ratio)));
            const x = i ? 362 : 138;
            return (
              <g key={i}>
                <Label x={i ? 432 : 68} y={112}>
                  {i ? '副线圈' : '原线圈'}
                </Label>
                {Array.from({ length: count }, (_, n) => (
                  <rect
                    key={n}
                    x={x - 23}
                    y={57 + (96 * n) / (count - 1)}
                    width={46}
                    height={6}
                    rx={3}
                    fill={i ? teal : orange}
                  />
                ))}
              </g>
            );
          })}
        </>
      );
    case 'spring': {
      const x = 270 + 140 * s.position;
      return (
        <>
          <rect x={38} y={50} width={13} height={103} rx={3} fill={slate} />
          <Line x={38} y={153} dx={420} dy={0} color={slate} />
          <Line x={270} y={35} dx={0} dy={135} dash />
          <polyline
            points={points(25, i => [
              51 + ((x - 84) * i) / 24,
              i === 0 || i === 24 ? 126 : i % 2 ? 112 : 140,
            ])}
            stroke={teal}
            strokeWidth={3}
            fill="none"
          />
          <Cart x={x} y={126} />
          {[-1, 1].map(k => (
            <Line key={k} x={270 + 140 * s.amplitude * k} y={157} dx={0} dy={15} color={orange} />
          ))}
          <Label x={270} y={195}>
            平衡位置
          </Label>
        </>
      );
    }
    case 'atom': {
      const radius = (n: number) => 13 + (76 * (n / 6) ** 2) / Math.sqrt(s.z);
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <circle
              key={i}
              cx={250}
              cy={108}
              r={radius(i + 1)}
              fill="none"
              stroke={s.n === i + 1 ? blue : pale}
              strokeWidth={s.n === i + 1 ? 3 : 1}
            />
          ))}
          <circle cx={250} cy={108} r={10} fill={orange} />
          <circle
            cx={250 + radius(s.n)}
            cy={108}
            r={7}
            stroke="white"
            strokeWidth={2}
            fill={blue}
          />
          <Label x={94} y={112}>
            Z = {s.z}
          </Label>
          <Label x={396} y={112} color={blue}>
            n = {s.n}
          </Label>
        </>
      );
    }
    case 'levels': {
      const y = (n: number) => 222 - n * 33;
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <Line x={142} y={y(i + 1)} dx={216} dy={0} color={i + 1 === s.final ? blue : pale} />
              <Label x={94} y={y(i + 1) + 5}>
                n = {i + 1}
              </Label>
              <Label x={420} y={y(i + 1) + 5}>
                {(-13.6 / (i + 1) ** 2).toFixed(2)} eV
              </Label>
            </g>
          ))}
          <circle cx={250} cy={y(s.initial)} r={6} fill={orange} />
          <Line
            x={250}
            y={y(s.initial)}
            dx={0}
            dy={y(s.final) - y(s.initial)}
            arrow
            color={orange}
          />
        </>
      );
    }
    case 'wave':
    case 'ray':
    case 'lens':
    case 'fringes':
      return <Optics scene={s} />;
  }
}
