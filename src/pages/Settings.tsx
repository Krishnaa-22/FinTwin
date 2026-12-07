import { FinancialDataManager } from '@/components/FinancialDataManager';
import { TransactionLedger } from '@/components/TransactionLedger';
import { useState } from 'react';
import { User, Shield, Moon, Sliders, Check } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { clearAccessToken } from '@/lib/api';

export function Settings() {
  const { profile, financialMetrics, apiError, loading } = useFinancial();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('fintwin-theme') as 'light' | 'dark') || 'light');

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Settings</h1>
        <p className="text-sm text-sand-500 mt-1">Manage your FinTwin preferences.</p>
      </div>

      <FinancialDataManager />
      <TransactionLedger />

      {/* Profile */}
      <div className="panel p-6">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-sand-600" />
          <span className="label">Profile</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-olive-800 flex items-center justify-center">
            <span className="display-num text-sand-50 text-lg font-semibold">{profile.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-ink-800">{profile.name}</div>
            <div className="text-xs text-sand-500">{profile.reportMonth} · Financial outlook</div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <Field label="Monthly income" value={financialMetrics.monthly_income === null ? 'Not confirmed' : `₹${financialMetrics.monthly_income.toLocaleString('en-IN')}`} />
          <Field label="Monthly expenses" value={financialMetrics.monthly_expenses === null ? 'Not confirmed' : `₹${financialMetrics.monthly_expenses.toLocaleString('en-IN')}`} />
          <Field label="Cash / bank balances" value={financialMetrics.cash_balances === null ? 'Not confirmed' : `₹${financialMetrics.cash_balances.toLocaleString('en-IN')}`} />
          <Field label="Other assets" value={financialMetrics.other_assets === null ? 'Not confirmed' : `₹${financialMetrics.other_assets.toLocaleString('en-IN')}`} />
        </div>
      </div>

      {/* Preferences */}
      <div className="panel p-6">
        <div className="flex items-center gap-2 mb-5">
          <Sliders size={16} className="text-sand-600" />
          <span className="label">Preferences</span>
        </div>
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Moon size={14} className="text-sand-500" />
              <span className="text-sm font-medium text-ink-700">Theme</span>
            </div>
            <div className="flex gap-2">
              {['light', 'dark'].map((t) => (
                <button
                  key={t}
                  onClick={() => { setTheme(t as 'light' | 'dark'); localStorage.setItem('fintwin-theme', t); window.dispatchEvent(new CustomEvent('fintwin-theme-change', { detail: t })); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                    theme === t ? 'bg-olive-800 text-sand-50' : 'bg-sand-100 text-sand-600 hover:bg-sand-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {import.meta.env.VITE_AUTH_MODE === 'production' && <div className="panel p-5 flex items-center justify-between gap-3"><div><div className="font-semibold text-ink-800">Secure session</div><p className="text-xs text-sand-500 mt-1">Sign out of this authenticated FinTwin session.</p></div><button className="btn-secondary" onClick={() => { clearAccessToken(); window.location.reload(); }}>Log out</button></div>}

      {/* Account health */}
      <div className="panel p-6 bg-sand-50">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={16} className="text-sand-600" />
          <span className="label">Account</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Plan</div>
            <div className="text-sm font-semibold text-ink-700 mt-1">Development</div>
          </div>
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Backend status</div>
            <div className="text-sm font-semibold text-ink-700 mt-1">{loading ? 'Checking…' : apiError ? 'API unavailable' : 'Connected'}</div>
          </div>
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Identity mode</div>
            <div className="text-sm font-semibold text-ink-700 mt-1">{import.meta.env.VITE_AUTH_MODE === 'production' ? 'JWT bearer token' : 'Development header'}</div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-sand-400 justify-end">
        <Check size={13} />
        Financial records are saved by the backend; display preferences are local to this browser.
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-sand-50 border border-sand-200">
      <div className="text-2xs text-sand-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm font-semibold text-ink-700 num">{value}</div>
    </div>
  );
}

