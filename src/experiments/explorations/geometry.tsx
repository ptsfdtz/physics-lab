import type { ReactNode } from 'react';

export const blue = '#2563eb',
  teal = '#0e9488',
  orange = '#e87926',
  slate = '#455a76',
  pale = '#a9b9ce';

export function Label({
  x,
  y,
  children,
  color = slate,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <text x={x} y={y} fontSize={15} fill={color} textAnchor={anchor} fontWeight={500}>
      {children}
    </text>
  );
}

export function Line({
  x,
  y,
  dx,
  dy,
  color = pale,
  dash = false,
  arrow = false,
}: {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color?: string;
  dash?: boolean;
  arrow?: boolean;
}) {
  const length = Math.hypot(dx, dy);
  if (length < 0.001) return null;
  const head = arrow ? Math.min(10, length * 0.55) : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}>
      <line
        x2={length - head * 0.6}
        stroke={color}
        strokeWidth={arrow ? 3 : 2}
        strokeLinecap="round"
        strokeDasharray={dash ? '5 5' : undefined}
      />
      {arrow && (
        <path d={`M ${length} 0 l ${-head} ${head * 0.55} v ${-head * 1.1} Z`} fill={color} />
      )}
    </g>
  );
}

export function Cart({
  x,
  y,
  color = blue,
  name,
}: {
  x: number;
  y: number;
  color?: string;
  name?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-33} y={-18} width={66} height={35} rx={9} fill={color} />
      <path d="M -23 -12 H 22" stroke="white" strokeOpacity=".4" strokeWidth={2} />
      {name && (
        <Label x={0} y={6} color="white">
          {name}
        </Label>
      )}
      {[-20, 20].map(dx => (
        <circle key={dx} cx={dx} cy={20} r={7} stroke={slate} strokeWidth={4} fill="white" />
      ))}
    </g>
  );
}
