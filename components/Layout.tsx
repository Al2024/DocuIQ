
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  user: { name: string } | null;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-96 w-96 rounded-full bg-brand-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[28rem] w-[28rem] rounded-full bg-pink-500/10 blur-3xl" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="bg-dark-950/70 text-white shadow-xl shadow-black/20 sticky top-0 z-50 border-b border-white/10 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-[0_0_18px_rgba(99,102,241,0.35)]">
                  <span className="text-sm font-black tracking-tight">IB</span>
                </div>
                <span className="text-xl font-bold tracking-tight">Docu<span className="text-brand-400">IQ</span></span>
              </div>
              {user && (
                <div className="flex items-center space-x-4">
                  <div className="hidden sm:block text-xs uppercase tracking-[0.25em] text-slate-500">
                    Operator <span className="text-white font-semibold">{user.name}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="text-sm bg-white/5 hover:bg-white/10 px-3 py-1 rounded transition-colors border border-white/10"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
        <footer className="border-t border-white/10 py-4">
          <div className="max-w-7xl mx-auto px-4 text-center text-xs uppercase tracking-[0.3em] text-slate-500">
            &copy; {new Date().getFullYear()} DocuIQ. Enterprise Document Management System.
          </div>
        </footer>
      </div>
    </div>
  );
};
