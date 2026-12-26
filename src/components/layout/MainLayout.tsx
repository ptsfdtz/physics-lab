import { type ReactNode, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { Sidebar } from './Sidebar';

export default function MainLayout({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    drawer.current?.close();
    main.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 64rem)');
    const close = () => drawer.current?.close();
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-gray-50 text-gray-900 lg:flex-row">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3 py-1 lg:hidden">
        <button
          className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-blue-700"
          aria-haspopup="dialog"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu size={21} />
          实验目录
        </button>
        <Link to="/" className="ml-auto px-2 font-semibold text-slate-700">
          Physics Lab
        </Link>
      </header>
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <dialog
        ref={drawer}
        aria-label="实验目录"
        className="m-0 h-dvh max-h-none max-w-[92vw] backdrop:bg-slate-950/40"
        onClick={event => {
          if (
            event.target === event.currentTarget ||
            (event.target instanceof Element && event.target.closest('a'))
          )
            drawer.current?.close();
        }}
      >
        <button
          aria-label="关闭目录"
          className="absolute right-2 top-3 p-3 text-slate-600"
          onClick={() => drawer.current?.close()}
        >
          <X size={19} />
        </button>
        <Sidebar />
      </dialog>
      <main ref={main} className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
