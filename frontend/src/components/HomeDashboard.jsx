import React from 'react';
import {
  AlertTriangle,
  Mic,
  Car,
  HeartPulse,
  Flame,
  Shield,
  MapPin,
  Users,
  PhoneCall,
  Globe,
  CheckCircle2
} from 'lucide-react';
import { LANGUAGES, UI_TEXT } from '../data/translations';

const SHORTCUTS = [
  {
    type: 'Road Accident',
    icon: Car,
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    sample: 'Mera road accident ho gaya hai, please help.'
  },
  {
    type: 'Medical Emergency',
    icon: HeartPulse,
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    sample: 'Urgent medical emergency, chest pain and trouble breathing.'
  },
  {
    type: 'Fire',
    icon: Flame,
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    sample: 'There is a fire and smoke here, need help immediately.'
  },
  {
    type: 'Personal Safety',
    icon: Shield,
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    sample: 'I feel unsafe, someone is following me, please help.'
  }
];

export default function HomeDashboard({
  language,
  onChangeLanguage,
  location,
  contacts,
  onStartVoice,
  onQuickCategory,
  onNavigate
}) {
  const t = UI_TEXT[language] || UI_TEXT['en-IN'];
  const activeContacts = contacts.filter((c) => c.notify);

  return (
    <div className="space-y-6">
      {/* Language Selector + Welcome */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Voice-First Emergency Prototype</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Globe className="h-4 w-4 text-slate-500" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  language === lang.code
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lang.native}
              </button>
            ))}
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {t.welcomeTitle}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 sm:text-base">{t.welcomeSubtitle}</p>

        {/* Primary SOS & Speak for Help Actions */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onStartVoice({ sos: true })}
            className="flex items-center justify-center gap-3 rounded-2xl bg-red-600 px-6 py-5 text-white shadow-md transition hover:bg-red-700 active:scale-[0.99]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <div className="text-left">
              <div className="text-lg font-extrabold tracking-wide">{t.sosButton}</div>
              <div className="text-xs text-red-100">{t.sosSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartVoice({ sos: false })}
            className="flex items-center justify-center gap-3 rounded-2xl border-2 border-slate-900 bg-slate-900 px-6 py-5 text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
              <Mic className="h-7 w-7 text-red-400" />
            </div>
            <div className="text-left">
              <div className="text-lg font-bold">{t.speakForHelp}</div>
              <div className="text-xs text-slate-300">{t.speakSub}</div>
            </div>
          </button>
        </div>

        {/* Direct 112 Access */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <span className="text-slate-600">
            In life-threatening emergencies, never wait—call India&apos;s national helpline directly:
          </span>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 font-bold text-red-700 hover:underline"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {t.call112}
          </a>
        </div>
      </section>

      {/* Emergency Category Shortcuts */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Quick Emergency Shortcuts
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onQuickCategory(item)}
                className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition hover:shadow-sm ${item.color}`}
              >
                <Icon className="h-6 w-6" />
                <span className="text-sm font-bold">{item.type}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Location & Contacts Status Cards */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-red-600" />
              <span>Location Status</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('location')}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Update
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            {location.available
              ? `GPS Ready (${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)})`
              : location.address
              ? `Manual: ${location.address}`
              : 'Not detected yet. Tap Update to share GPS or enter manually.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Users className="h-4 w-4 text-red-600" />
              <span>Emergency Contacts</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Manage
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            {activeContacts.length} trusted contact{activeContacts.length === 1 ? '' : 's'} selected
            for demo notifications.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">{t.howItWorksTitle}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {t.steps.map((step, index) => (
            <div key={index} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-xs leading-relaxed text-slate-700">{step}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
