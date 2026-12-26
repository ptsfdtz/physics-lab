import { useMemo, useState } from 'react';
import { BlockMath } from 'react-katex';

import { ChartControls, ExperimentChart, ParameterController, PhysicsCanvas } from '@/components';
import { useMotion } from '@/hooks/useMotion';
import { landingTime } from '@/physics/playback';

import { buildSpec, samplePoint } from './echart';
import { defaultModel, modelConfigs } from './model';
import FreeFallRenderer from './renderer';

export default function FreeFallPage() {
  const { model, setModel, isPlaying, chartData, handlePlayPause, handleReset } = useMotion(
    defaultModel,
    samplePoint,
    { end: m => landingTime(m.y0, -m.v0, m.g) }
  );
  const [chartXKey, setChartXKey] = useState<'t' | 'y' | 'v'>('t');
  const [chartYKey, setChartYKey] = useState<'t' | 'y' | 'v'>('y');

  return (
    <div className="flex h-full w-full">
      <PhysicsCanvas
        overlay={useMemo(() => {
          const data = chartData;
          const spec = buildSpec(chartXKey, chartYKey);

          return (
            <div className="h-full flex flex-col items-center">
              <ChartControls
                xKey={chartXKey}
                yKey={chartYKey}
                onXChange={v => setChartXKey(v)}
                onYChange={v => setChartYKey(v)}
              />

              <div className="flex-1 p-1 w-full border-t border-gray-200">
                <ExperimentChart
                  spec={spec}
                  data={data}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>
          );
        }, [chartData, chartXKey, chartYKey])}
      >
        <FreeFallRenderer model={model} onModelChange={setModel} />
      </PhysicsCanvas>

      <ParameterController
        model={model}
        onChange={setModel}
        configs={modelConfigs}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        isPlaying={isPlaying}
        formula={<BlockMath math="y = \tfrac{1}{2} g t^{2}" />}
      />
    </div>
  );
}
