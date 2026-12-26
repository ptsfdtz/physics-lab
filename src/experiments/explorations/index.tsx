import { useEffect, useState } from 'react';
import { Pause, Pin, PinOff, Play, RotateCcw } from 'lucide-react';

import { type Control, type Experiment, steps, tick } from '@/physics/explorations/model';

import { Graph } from './Graph';
import { display } from './numbers';
import { Illustration } from './renderer';

function Slider({
  control,
  value,
  onChange,
  reference,
}: {
  control: Control;
  value: number;
  onChange: (n: number) => void;
  reference?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="flex flex-wrap justify-between gap-1 font-medium text-slate-700">
        {control.label}
        <span className="rounded bg-blue-50 px-2 text-blue-700 tabular-nums">
          {display(value, 6)} {control.unit}
        </span>
      </span>
      <input
        type="range"
        aria-label={control.label}
        aria-valuetext={display(value, 6) + ' ' + control.unit}
        min={control.min}
        max={control.max}
        step={control.step}
        value={value}
        className="block w-full cursor-pointer accent-blue-600 h-8"
        onChange={e => onChange(e.currentTarget.valueAsNumber)}
      />
      {reference !== undefined && (
        <span className="text-xs text-slate-500">
          参考 {display(reference, 6)} {control.unit}
        </span>
      )}
    </label>
  );
}

export default function Exploration({
  title,
  subject,
  experiment,
}: {
  title: string;
  subject: string;
  experiment: Experiment;
}) {
  const [axis, ...controls] = experiment.controls;
  const [position, setPosition] = useState(axis.initial);
  const [fixed, setFixed] = useState(() => controls.map(c => c.initial));
  const [run, setRun] = useState<{ from: number; start: number } | null>(null);
  const [reference, setReference] = useState<number[] | null>(null);
  const { readings, scene, caption } = experiment.calculate([position, ...fixed]);
  const saved = reference && experiment.calculate(reference).readings;

  useEffect(() => {
    if (!run) return;
    let frame: number;
    const count = steps(axis);
    const animate = (now: number) => {
      // Sweep a parameter in eight seconds, independently of its physical unit.
      const next = Math.min(
        count,
        run.from + Math.floor((Math.max(0, now - run.start) * count) / 8000)
      );
      setPosition(tick(axis, next));
      if (next === count) setRun(null);
      else frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [axis, run]);

  const toggle = () => {
    if (run) {
      setRun(null);
      return;
    }
    const from = position === axis.max ? 0 : Math.round((position - axis.min) / axis.step);
    if (from === 0) setPosition(axis.min);
    setRun({ from, start: performance.now() });
  };
  const reset = () => {
    setRun(null);
    setPosition(axis.initial);
    setFixed(controls.map(c => c.initial));
    setReference(null);
  };

  return (
    <article className="mx-auto w-full max-w-6xl p-3 sm:p-6">
      <header className="mb-4">
        <p className="text-xs font-medium text-blue-700 mb-1">{subject}</p>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{experiment.question}</p>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <figure>
            <div className="bg-slate-50 bg-[radial-gradient(#cfdae7_1px,transparent_1px)] [background-size:18px_18px]">
              <svg
                className="mx-auto block w-full max-h-64"
                viewBox="0 0 500 216"
                role="img"
                aria-label={title + '示意图。' + caption}
              >
                <Illustration scene={scene} />
              </svg>
            </div>
            <figcaption className="px-4 py-3 text-sm text-slate-600 leading-relaxed">
              {caption}
            </figcaption>
          </figure>
          <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 p-4 sm:grid-cols-[repeat(auto-fit,minmax(110px,1fr))]">
            {readings.map(([label, n, unit], index) => (
              <div key={label}>
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd
                  className={`text-lg tabular-nums font-semibold ${index === 0 ? 'text-blue-700' : 'text-slate-800'}`}
                >
                  {display(n)} <span className="text-xs font-normal">{n === null ? '' : unit}</span>
                </dd>
                {saved && (
                  <dd className="text-xs text-slate-500">
                    参考 {display(saved[index][1])} {saved[index][1] === null ? '' : unit}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
        <section
          aria-label="实验控制"
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-start-2 lg:row-span-2"
        >
          <div className="flex items-center justify-between gap-1">
            <h2 className="font-semibold text-slate-800">控制面板</h2>
            <button
              type="button"
              className="flex items-center gap-1 rounded px-1 py-2 text-xs text-blue-700 hover:bg-blue-50"
              onClick={() => setReference(reference ? null : [position, ...fixed])}
            >
              {reference ? <PinOff size={14} /> : <Pin size={14} />}
              {reference ? '清除参考' : '固定参考值'}
            </button>
          </div>
          <Slider
            control={axis}
            value={position}
            reference={reference?.[0]}
            onChange={n => {
              setRun(null);
              setPosition(n);
            }}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggle}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {run ? <Pause size={16} /> : <Play size={16} />}
              {run ? '暂停扫描' : position === axis.max ? '重新扫描' : '开始扫描'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
            >
              <RotateCcw size={15} />
              重置
            </button>
          </div>
          <p className="text-xs leading-5 text-slate-500">
            扫描时只改变「{axis.label}」，其余参数可随时调节。
          </p>
          <hr className="border-slate-100" />
          {controls.map((control, i) => (
            <Slider
              key={control.label}
              control={control}
              value={fixed[i]}
              reference={reference?.[i + 1]}
              onChange={n => setFixed(prev => prev.map((v, j) => (i === j ? n : v)))}
            />
          ))}
          <div className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">
            <h2 className="mb-1 text-xs text-slate-500">实验公式</h2>
            <p className="break-words">{experiment.formula}</p>
          </div>
        </section>
        <Graph experiment={experiment} fixed={fixed} position={position} reading={readings[0]} />
      </div>
    </article>
  );
}
