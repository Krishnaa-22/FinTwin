import { useState } from 'react';
import { User, Bell, Shield, Globe, Moon, Sliders, Check } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';

export function Settings() {
  const { profile, model } = useFinancial();
  const [notifications, setNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [collisionAlerts, setCollisionAlerts] = useState(true);
  const [earlyWarnings, setEarlyWarnings] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('fintwin-theme') as 'light' | 'dark') || 'light');

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Settings</h1>
        <p className="text-sm text-sand-500 mt-1">Manage your FinTwin preferences.</p>
      </div>

      {/* Profile */}
      <div className="panel p-6">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-sand-600" />
          <span className="label">Profile</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-olive-800 flex items-center justify-center">
            <span className="display-num text-sand-50 text-lg font-semibold">A</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-ink-800">{profile.name}</div>
            <div className="text-xs text-sand-500">{profile.reportMonth} · Financial outlook</div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <Field label="Monthly income" value={`₹${profile.monthlyIncome.toLocaleString('en-IN')}`} />
          <Field label="Essential expenses" value={`₹${profile.essentialExpenses.toLocaleString('en-IN')}`} />
          <Field label="Existing savings" value={`₹${profile.existingSavings.toLocaleString('en-IN')}`} />
          <Field label="Investments" value={`₹${profile.investments.toLocaleString('en-IN')}`} />
        </div>
      </div>

      {/* Notifications */}
      <div className="panel p-6">
        <div className="flex items-center gap-2 mb-5">
          <Bell size={16} className="text-sand-600" />
          <span className="label">Notifications</span>
        </div>
        <div className="space-y-4">
          <Toggle label="Push notifications" desc="Receive alerts in real time" value={notifications} onChange={setNotifications} />
          <Toggle label="Weekly digest" desc="Summary of your financial week every Monday" value={weeklyDigest} onChange={setWeeklyDigest} />
          <Toggle label="Goal collision alerts" desc="Notify when goals compete for capital" value={collisionAlerts} onChange={setCollisionAlerts} />
          <Toggle label="Early warnings" desc="Predictive alerts for at-risk goals" value={earlyWarnings} onChange={setEarlyWarnings} />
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
              <Globe size={14} className="text-sand-500" />
              <span className="text-sm font-medium text-ink-700">Currency</span>
            </div>
            <div className="flex gap-2">
              {['INR', 'USD', 'EUR'].map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    currency === c ? 'bg-olive-800 text-sand-50' : 'bg-sand-100 text-sand-600 hover:bg-sand-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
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

      {/* Account health */}
      <div className="panel p-6 bg-sand-50">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={16} className="text-sand-600" />
          <span className="label">Account</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Plan</div>
            <div className="text-sm font-semibold text-ink-700 mt-1">FinTwin Pro</div>
          </div>
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Health score</div>
            <div className="text-sm font-semibold text-ink-700 num mt-1">{model.healthScore} / 100</div>
          </div>
          <div>
            <div className="text-2xs text-sand-500 uppercase tracking-wide">Member since</div>
            <div className="text-sm font-semibold text-ink-700 mt-1">Jun 2026</div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-sand-400 justify-end">
        <Check size={13} />
        All changes saved automatically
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

function Toggle({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-sm font-medium text-ink-700">{label}</div>
        <div className="text-xs text-sand-500 mt-0.5">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 ${value ? 'bg-olive-700' : 'bg-sand-300'}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-subtle transition-all duration-200`}
          style={{ left: value ? '22px' : '2px' }}
        />
      </button>
    </div>
  );
}
