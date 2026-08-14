import { useEffect, useState } from 'react';
import { FinancialProvider, useFinancial } from '@/context/FinancialContext';
import { Sidebar, MobileNav, type PageId } from '@/components/Sidebar';
import { Landing } from '@/pages/Landing';
import { Overview } from '@/pages/Overview';
import { Goals } from '@/pages/Goals';
import { FinancialTwin } from '@/pages/FinancialTwin';
import { WhatIf } from '@/pages/WhatIf';
import { StressTest } from '@/pages/StressTest';
import { Insights } from '@/pages/Insights';
import { Autopsy } from '@/pages/Autopsy';
import { Settings } from '@/pages/Settings';
import { GoalCardSkeleton } from '@/components/Skeleton';

export type Theme = 'light' | 'dark';

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem('fintwin-theme', theme);
}

function Dashboard({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [page, setPage] = useState<PageId>('overview');
  const { loading } = useFinancial();

  const handleNavigate = (p: PageId) => {
    setPage(p);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const renderPage = () => {
    if (loading) {
      return (
        <div className="space-y-6">
          <div className="skeleton h-8 w-64 rounded-lg" />
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="skeleton h-64 rounded-xl2" />
            <div className="lg:col-span-2 space-y-5">
              <div className="skeleton h-20 rounded-xl2" />
              <div className="skeleton h-20 rounded-xl2" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <GoalCardSkeleton />
            <GoalCardSkeleton />
            <GoalCardSkeleton />
          </div>
        </div>
      );
    }

    switch (page) {
      case 'overview': return <Overview onNavigate={handleNavigate} />;
      case 'goals': return <Goals />;
      case 'twin': return <FinancialTwin />;
      case 'whatif': return <WhatIf />;
      case 'stress': return <StressTest />;
      case 'insights': return <Insights />;
      case 'autopsy': return <Autopsy />;
      case 'settings': return <Settings />;
      default: return <Overview onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-shell min-h-screen">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grid-overlay" />
      <Sidebar current={page} onNavigate={handleNavigate} theme={theme} onToggleTheme={onToggleTheme} />
      <main className="relative flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div key={page} className="page-transition">{renderPage()}</div>
        </div>
      </main>
      <MobileNav current={page} onNavigate={handleNavigate} theme={theme} onToggleTheme={onToggleTheme} />
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('fintwin-theme') as Theme | null;
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const syncTheme = (event: Event) => {
      const next = (event as CustomEvent<Theme>).detail;
      if (next === 'light' || next === 'dark') setTheme(next);
    };
    window.addEventListener('fintwin-theme-change', syncTheme);
    return () => window.removeEventListener('fintwin-theme-change', syncTheme);
  }, []);

  // Never lock the document scroll. The previous implementation disabled body
  // scrolling on the landing screen, which made the home page appear frozen.
  useEffect(() => {
    document.body.classList.remove('overflow-hidden');
    document.documentElement.classList.remove('overflow-hidden');
    return () => {
      document.body.classList.remove('overflow-hidden');
      document.documentElement.classList.remove('overflow-hidden');
    };
  }, []);

  const toggleTheme = () => setTheme((current) => current === 'light' ? 'dark' : 'light');

  if (!entered) {
    return (
      <Landing
        onEnter={() => setEntered(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <FinancialProvider>
      <Dashboard theme={theme} onToggleTheme={toggleTheme} />
    </FinancialProvider>
  );
}

export default App;
