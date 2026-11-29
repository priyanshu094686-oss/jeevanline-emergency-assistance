import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Home,
  Radio,
  PhoneCall,
  Info
} from 'lucide-react';

export default function AlertStatusScreen({ latestAlert, onNavigate }) {
  const status = latestAlert?.alertStatus || 'Report Prepared';

  const isOfflineSaved = status === 'Saved on this device – not sent';
  const isSent = status === 'Demo Alert Sent';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          {isSent ? (
            <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
          ) : isOfflineSaved ? (
            <AlertTriangle className="h-8 w-8 shrink-0 text-amber-600" />
          ) : (
            <Clock className="h-8 w-8 shrink-0 text-slate-500" />
          )}

          <div>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                isSent
                  ? 'bg-emerald-100 text-emerald-800'
                  : isOfflineSaved
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {status}
            </span>
            <h1 className="mt-2 text-xl font-bold text-slate-900">Emergency Alert Status</h1>
            <p className="mt-1 text-sm text-slate-600">
              {isSent
                ? 'Demo alert has been logged and pushed to the Simulated Responder Dashboard.'
                : isOfflineSaved
                ? 'Internet or demo server was unavailable. Your report is safely saved on this device, not sent.'
                : 'Your report is ready. Confirm it from the Report tab to trigger a demo alert.'}
            </p>
          </div>
        </div>

        {/* Clear Simulation Disclaimer */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <strong>Simulated Prototype Notice:</strong> No real SMS, WhatsApp, or official
            ambulance/police dispatch was triggered. Service not configured for live telecom
            messaging.
          </div>
        </div>

        {/* Status Timeline */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">1. Report Prepared</div>
            <div className="mt-0.5 text-sm font-bold text-emerald-700">
              {latestAlert ? 'Completed' : 'Pending'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">2. User Confirmation</div>
            <div className="mt-0.5 text-sm font-bold text-emerald-700">
              {latestAlert ? 'Confirmed' : 'Waiting for Confirmation'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">3. Notification Status</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">{status}</div>
          </div>
        </div>

        {latestAlert && (
          <div className="mt-5 rounded-xl border border-slate-200 p-4 text-sm">
            <div className="font-bold text-slate-900">
              Incident {latestAlert.id} · {latestAlert.incidentType} ({latestAlert.severity})
            </div>
            <p className="mt-1 text-slate-700">{latestAlert.description}</p>
            <div className="mt-2 text-xs text-slate-500">
              Simulated contacts notified:{' '}
              {latestAlert.notifiedContacts?.length > 0
                ? latestAlert.notifiedContacts.join(', ')
                : 'None selected'}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            <span>Return to Home</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('responder')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
          >
            <Radio className="h-4 w-4 text-red-600" />
            <span>View Responder Dashboard</span>
          </button>

          <a
            href="tel:112"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call 112 Directly</span>
          </a>
        </div>
      </div>
    </div>
  );
}
