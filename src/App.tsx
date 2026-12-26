import { lazy, Suspense } from 'react';
import { HashRouter, Link, Route, Routes } from 'react-router-dom';

import MainLayout from '@/components/layout/MainLayout';
import Home from '@/experiments/Home';
import { physicsMenu } from '@/menu/physicsMenu';
import { experiments } from '@/physics/explorations';
import type { MenuItem } from '@/types/types';

const Exploration = lazy(() => import('@/experiments/explorations'));
const canvasPages = {
  '/mechanics/kinematics/uniform-motion': lazy(
    () => import('@/experiments/mechanics/kinematics/UniformMotion')
  ),
  '/mechanics/kinematics/vector-decomposition': lazy(
    () => import('@/experiments/mechanics/kinematics/VectorDecomposition')
  ),
  '/mechanics/kinematics/reference-frame': lazy(
    () => import('@/experiments/mechanics/kinematics/ReferenceFrame')
  ),
  '/mechanics/kinematics/uniform-acceleration': lazy(
    () => import('@/experiments/mechanics/kinematics/UniformAcceleration')
  ),
  '/mechanics/kinematics/free-fall': lazy(
    () => import('@/experiments/mechanics/kinematics/FreeFall')
  ),
  '/mechanics/kinematics/projectile': lazy(
    () => import('@/experiments/mechanics/kinematics/Projectile')
  ),
  '/mechanics/forces/force-types': lazy(() => import('@/experiments/mechanics/forces/ForceTypes')),
  '/mechanics/forces/force-analysis': lazy(
    () => import('@/experiments/mechanics/forces/ForceAnalysis')
  ),
  '/mechanics/forces/equilibrium': lazy(() => import('@/experiments/mechanics/forces/equilibrium')),
};

function menuRoutes(items: MenuItem[], subject: string[] = []): React.ReactNode {
  return items.map(({ label, path, children }) => {
    if (children) return menuRoutes(children, [...subject, label]);
    if (!path || !experiments[path]) return null;
    return (
      <Route
        key={path}
        path={path}
        element={
          <Exploration
            key={path}
            title={label}
            subject={subject.join(' / ')}
            experiment={experiments[path]}
          />
        }
      />
    );
  });
}

export default function App() {
  return (
    <HashRouter>
      <MainLayout>
        <Suspense
          fallback={
            <div role="status" className="p-8 text-slate-600">
              正在加载实验…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            {Object.entries(canvasPages).map(([path, Page]) => (
              <Route
                key={path}
                path={path}
                element={
                  <div className="canvas-experiment">
                    <Page />
                  </div>
                }
              />
            ))}
            {menuRoutes(physicsMenu)}
            <Route
              path="*"
              element={
                <div className="p-8">
                  <h1 className="text-xl mb-2">找不到这个实验</h1>
                  <Link className="text-blue-700 underline" to="/">
                    返回实验目录
                  </Link>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </MainLayout>
    </HashRouter>
  );
}
