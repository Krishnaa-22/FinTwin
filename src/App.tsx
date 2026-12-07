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
import { DecisionLab } from '@/pages/DecisionLab';
import { GoalCardSkeleton } from '@/components/Skeleton';
import { Auth } from '@/pages/Auth';
import { hasAccessToken } from '@/lib/api';
import { Moon, Sun } from 'lucide-react';

export type Theme = 'light' | 'dark';

const pageTitles: Record<PageId, { title: string; subtitle: string }> = {
  overview: { title: 'Command Center', subtitle: 'Your financial position at a glance' },
  twin: { title: 'Financial Twin', subtitle: 'Your recorded balance sheet and cash flow' },
  goals: { title: 'Goals & Capital', subtitle: 'Track priorities and funding progress' },
  whatif: { title: 'What-If Lab', subtitle: 'Explore changes to your financial plan' },
  decision: { title: 'Decision Lab', subtitle: 'Compare financial alternatives' },
  stress: { title: 'Stress Test', subtitle: 'Explore resilience under financial shocks' },
  insights: { title: 'Insights', subtitle: 'Signals from your saved financial data' },
  autopsy: { title: 'Financial Autopsy', subtitle: 'Review changes across saved snapshots' },
  settings: { title: 'Ledger & Settings', subtitle: 'Manage your financial records' },
};

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem('fintwin-theme', theme);
}

function Dashboard({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [page, setPage] = useState<PageId>('overview');
  const { loading, apiError } = useFinancial();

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
      case 'decision': return <DecisionLab />;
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
        <header className="lg:hidden landing-header px-4 sm:px-6 h-[4.5rem] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="brand-mark shrink-0"><span className="text-white font-bold text-base">F</span></div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink-900 dark:text-white truncate">{pageTitles[page].title}</div>
              <div className="text-2xs text-sand-500 truncate">{pageTitles[page].subtitle}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="icon-button shrink-0"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {apiError && <div role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">Backend connection problem: {apiError}. Start the FastAPI server, then refresh this page.</div>}<div key={page} className="page-transition">{renderPage()}</div>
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
  const [authenticated, setAuthenticated] = useState(hasAccessToken());
  const productionAuth = import.meta.env.VITE_AUTH_MODE === 'production';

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

  if (productionAuth && !authenticated) return <Auth onAuthenticated={() => setAuthenticated(true)} />;

  return (
    <FinancialProvider>
      <Dashboard theme={theme} onToggleTheme={toggleTheme} />
    </FinancialProvider>
  );
}

export default App;
