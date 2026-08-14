import {
  LayoutDashboard, Target, Network, FlaskConical, ShieldAlert, Lightbulb,
  FileSearch, Settings, Bell, CircleUser, Sun, Moon
} from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';

export type PageId =
  | 'overview' | 'goals' | 'twin' | 'whatif' | 'stress' | 'insights' | 'autopsy' | 'settings';

interface SidebarProps {
  current: PageId;
  onNavigate: (page: PageId) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const navItems: { id: PageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'twin', label: 'Financial Twin', icon: Network },
  { id: 'whatif', label: 'What-If', icon: FlaskConical },
  { id: 'stress', label: 'Stress Test', icon: ShieldAlert },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'autopsy', label: 'Autopsy', icon: FileSearch },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ current, onNavigate, theme = 'light', onToggleTheme }: SidebarProps) {
  const { model } = useFinancial();
  const score = model.healthScore;
  const scoreColor = score >= 80 ? 'text-success-500' : score >= 65 ? 'text-warning-500' : 'text-danger-500';
  const dotColor = score >= 80 ? 'bg-success-400' : score >= 65 ? 'bg-warning-400' : 'bg-danger-400';
  const isDark = theme === 'dark';

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 sidebar-glass h-screen sticky top-0 z-40">
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="brand-mark"><span className="display-num text-sand-50 text-sm font-semibold">F</span></div>
          <div>
            <div className="text-sm font-semibold text-ink-800 tracking-tight-2">FinTwin</div>
            <div className="text-2xs text-sand-500 tracking-wide">Financial Life Optimizer</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        <div className="label px-3 mb-2">Workspace</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active ? 'nav-item-active' : 'text-sand-600 hover:bg-sand-100 hover:text-ink-700'
              }`}
            >
              <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
              {item.label}
              {item.id === 'insights' && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-warning-400 shadow-[0_0_10px_rgba(201,145,64,.45)]" />}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-sand-200/80">
        <div className="panel p-4 bg-sand-50/60">
          <div className="flex items-center justify-between mb-2">
            <div className="label">Financial Health</div>
            <span className={`status-dot ${dotColor}`} />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`display-num text-3xl ${scoreColor}`}>{score}</span>
            <span className="text-xs text-sand-500">/ 100</span>
          </div>
          <div className="text-xs text-sand-600 font-medium mt-1">{model.healthLabel}</div>
        </div>

        <div className="flex items-center justify-between mt-4 px-1">
          <button className="icon-button relative" aria-label="Notifications">
            <Bell size={17} />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-warning-400 border border-white dark:border-olive-900" />
          </button>
          <button
            onClick={onToggleTheme}
            className="icon-button"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="icon-button" aria-label="Profile"><CircleUser size={18} /></button>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav({ current, onNavigate, theme = 'light', onToggleTheme }: SidebarProps) {
  const items = navItems.filter((i) => ['overview', 'goals', 'whatif', 'stress', 'insights'].includes(i.id));
  return (
    <nav className="lg:hidden mobile-nav fixed bottom-0 left-0 right-0 z-50 px-2 py-1.5 flex justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const active = current === item.id;
        return (
          <button key={item.id} onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors ${active ? 'text-olive-800 dark:text-olive-200' : 'text-sand-500'}`}>
            <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
            <span className="text-2xs font-medium">{item.label}</span>
          </button>
        );
      })}
      <button onClick={onToggleTheme} className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-sand-500">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        <span className="text-2xs font-medium">Theme</span>
      </button>
    </nav>
  );
}
