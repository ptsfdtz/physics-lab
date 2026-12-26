import { useMemo, useState } from 'react';
import { BlockMath } from 'react-katex';

import { ChartControls, ExperimentChart, ParameterController, PhysicsCanvas } from '@/components';
import { useMotion } from '@/hooks/useMotion';
import { projectileEnd } from '@/physics/playback';

import { buildSpec, samplePoint } from './echart';
import { defaultModel, modelConfigs } from './model';
import ProjectileRenderer from './renderer';

export default function ProjectilePage() {
  const { model, setModel, isPlaying, chartData, handlePlayPause, handleReset } = useMotion(
    defaultModel,
    samplePoint,
    { end: projectileEnd }
  );
  const [chartXKey, setChartXKey] = useState<'t' | 'x' | 'y' | 'v'>('t');
  const [chartYKey, setChartYKey] = useState<'t' | 'x' | 'y' | 'v'>('x');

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
                xOptions={[
                  { value: 't', label: '时间 (t)' },
                  { value: 'x', label: '横坐标 (x)' },
                  { value: 'y', label: '高度 (y)' },
                  { value: 'v', label: '速度 (v)' },
                ]}
                yOptions={[
                  { value: 'x', label: '横坐标 (x)' },
                  { value: 'y', label: '高度 (y)' },
                  { value: 'v', label: '速度 (v)' },
                  { value: 't', label: '时间 (t)' },
                ]}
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
        <ProjectileRenderer model={model} onModelChange={setModel} />
      </PhysicsCanvas>

      <ParameterController
        model={model}
        onChange={setModel}
        configs={modelConfigs}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        isPlaying={isPlaying}
        formula={
          <BlockMath math="\begin{cases}x = x_0 + v\cos\theta\,t\\y = y_0 + v\sin\theta\,t - \tfrac{1}{2}gt^2\end{cases}" />
        }
      />
    </div>
  );
}
