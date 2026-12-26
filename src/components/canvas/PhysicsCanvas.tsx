import React, { useEffect, useRef, useState } from 'react';
import { Stage } from 'react-konva';

import { useUserSettings } from '../../store/userSettings';
import { GridBackground } from '../physics/GridBackground';
import { Button } from '../ui/Button';

interface PhysicsCanvasProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
}

export const PhysicsCanvas: React.FC<PhysicsCanvasProps> = ({ children, overlay }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const { showGrid } = useUserSettings();
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayPos, setOverlayPos] = useState<{ x: number; y: number } | null>(null);
  const dragOffset = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current!;
    const observer = new ResizeObserver(() => {
      setDimensions({ width: el.clientWidth, height: el.clientHeight });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Existing experiments use stage coordinates up to x=760 and y=640.
  // CSS scaling keeps Konva's drag and hit coordinates in the same coordinate system.
  const { width, height } = dimensions;
  const scale = Math.min(1, width / 800, height / 690);
  const stageWidth = scale ? Math.ceil(width / scale) : 0;
  const stageHeight = scale ? Math.ceil(height / scale) : 0;
  const graphWidth = Math.max(0, Math.min(384, width - 16));
  const graphHeight = Math.max(0, Math.min(360, height - 74));
  const left = Math.max(
    8,
    Math.min(width - graphWidth - 8, overlayPos?.x ?? width - graphWidth - 16)
  );
  const top = Math.max(
    8,
    Math.min(height - graphHeight - 64, overlayPos?.y ?? height - graphHeight - 64)
  );

  return (
    <div
      ref={containerRef}
      className="physics-stage flex-1 min-w-0 bg-white relative overflow-hidden rounded-lg shadow-inner border border-gray-200 m-2"
    >
      {scale > 0 && (
        <div style={{ transform: 'scale(' + scale + ')', transformOrigin: 'top left' }}>
          <Stage key={stageWidth + 'x' + stageHeight} width={stageWidth} height={stageHeight}>
            {showGrid && <GridBackground width={stageWidth} height={stageHeight} />}
            {children}
          </Stage>
        </div>
      )}
      <div className="absolute top-2 right-2 px-2 py-1 bg-white/80 backdrop-blur rounded text-xs text-gray-500 pointer-events-none">
        画布: {stageWidth}×{stageHeight}
      </div>
      {overlay && (
        <>
          <Button
            onClick={() => setShowOverlay(s => !s)}
            aria-expanded={showOverlay}
            className="absolute bottom-3 right-3 px-3 py-1"
          >
            {showOverlay ? '关闭图表' : '显示图表'}
          </Button>
          {showOverlay && (
            <div
              className="absolute flex flex-col rounded-xl border border-gray-200 bg-white/95 shadow-lg overflow-hidden"
              style={{ left, top, width: graphWidth, height: graphHeight }}
            >
              <div
                className="touch-none select-none cursor-move p-2 border-b text-xs text-center text-gray-600"
                onPointerDown={event => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  dragOffset.current = { x: event.clientX - left, y: event.clientY - top };
                }}
                onPointerMove={event => {
                  if (
                    dragOffset.current &&
                    event.currentTarget.hasPointerCapture(event.pointerId)
                  ) {
                    setOverlayPos({
                      x: event.clientX - dragOffset.current.x,
                      y: event.clientY - dragOffset.current.y,
                    });
                  }
                }}
                onLostPointerCapture={() => {
                  dragOffset.current = null;
                }}
              >
                拖动图表
              </div>
              <div className="w-full min-h-0 flex-1">{overlay}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
