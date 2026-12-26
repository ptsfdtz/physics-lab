import { useState } from 'react';

import { recordSample } from '@/physics/playback';

import { useAnimationFrame } from './useAnimationFrame';

type Timed = { t: number };

// Update model, samples and playback atomically, once per frame. Updaters are pure in Strict Mode.
export function useMotion<Model extends Timed, Point extends Timed>(
  initial: Model,
  sample: (model: Model) => Point,
  options: {
    end?: (model: Model) => number;
    advance?: (model: Model, seconds: number) => Model;
  } = {}
) {
  const {
    end = () => Infinity,
    advance = (model, seconds) => ({ ...model, t: model.t + seconds }),
  } = options;
  const empty = { model: initial, isPlaying: false, chartData: [] as Point[] };
  const [state, setState] = useState(empty);
  useAnimationFrame(seconds => {
    setState(prev => {
      if (!prev.isPlaying) return prev;
      const stop = end(prev.model);
      const next = advance(prev.model, seconds);
      const model = next.t >= stop ? { ...next, t: stop } : next;
      return {
        model,
        isPlaying: model.t < stop,
        chartData: recordSample(prev.chartData, sample(model)),
      };
    });
  }, state.isPlaying);

  const handlePlayPause = () => {
    setState(prev => {
      if (prev.isPlaying) return { ...prev, isPlaying: false };
      const stop = end(prev.model);
      const restart = prev.model.t >= stop;
      const model = restart ? { ...prev.model, t: 0 } : prev.model;
      return {
        model,
        isPlaying: stop > 0,
        chartData: recordSample(restart ? [] : prev.chartData, sample(model)),
      };
    });
  };
  const setModel = (model: Model) => {
    setState(prev => {
      const stop = end(model);
      const next = model.t > stop ? { ...model, t: stop } : model;
      const history = next.t < prev.model.t ? [] : prev.chartData;
      return {
        model: next,
        isPlaying: prev.isPlaying && next.t < stop,
        chartData: recordSample(history, sample(next)),
      };
    });
  };
  return { ...state, setModel, handlePlayPause, handleReset: () => setState(empty) };
}
