import React from 'react';
import {
  ShieldAlert,
  Mic,
  MapPin,
  FileText,
  Users,
  BellRing,
  Radio,
  PhoneCall,
  Wifi,
  WifiOff,
  Home
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'voice', label: 'Voice', icon: Mic },
  { id: 'location', label: 'Location', icon: MapPin },
  { id: 'report', label: 'Report', icon: FileText },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'status', label: 'Alert Status', icon: BellRing },
  { id: 'responder', label: 'Responder', icon: Radio }
];

export default function Navbar({ activeScreen, onNavigate, isOnline, backendConnected }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">JeevanLine</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                PROTOTYPE
              </span>
            </div>
            <p className="text-xs text-slate-500">Voice-First Emergency Assistance</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`hidden items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
            title={backendConnected ? 'Backend connected' : 'Local offline mode'}
          >
            {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {isOnline ? (backendConnected ? 'Online · Demo API' : 'Online · Local') : 'Offline Mode'}
          </span>

          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <PhoneCall className="h-3.5 w-3.5 text-red-400" />
            <span>Call 112</span>
          </a>
        </div>
      </div>

      {!isOnline && (
        <div className="bg-amber-600 px-4 py-1.5 text-center text-xs font-medium text-white">
          No internet connection detected. Reports will be saved on this device and marked &quot;Saved on this device – not sent&quot;.
        </div>
      )}

      <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2 pt-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
