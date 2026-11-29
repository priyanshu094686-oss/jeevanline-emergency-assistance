import React, { useState } from 'react';
import { Radio, MapPin, Clock, Info } from 'lucide-react';

const STATUS_OPTIONS = ['Pending', 'Acknowledged', 'Responding', 'Resolved'];

const STATUS_COLORS = {
  Pending: 'bg-red-100 text-red-800',
  Acknowledged: 'bg-amber-100 text-amber-800',
  Responding: 'bg-blue-100 text-blue-800',
  Resolved: 'bg-emerald-100 text-emerald-800'
};

export default function ResponderDashboard({ incidents, onUpdateIncidentStatus }) {
  const [filter, setFilter] = useState('All');

  const filtered =
    filter === 'All' ? incidents : incidents.filter((inc) => inc.responderStatus === filter);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <strong>Simulated Demo Responder Dashboard:</strong> This view demonstrates how a local
            volunteer, campus security, or dispatch operator can review incoming voice reports and
            update status. It is not connected to official 112 emergency services.
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-red-600" />
          <h1 className="text-xl font-bold text-slate-900">Responder Dashboard</h1>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
            {incidents.length} Incidents
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...STATUS_OPTIONS].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setFilter(opt)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === opt
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            No incidents match this filter.
          </div>
        ) : (
          filtered.map((inc) => (
            <div
              key={inc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">{inc.id}</span>
                    <span className="text-base font-bold text-slate-900">{inc.incidentType}</span>
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">
                      {inc.severity}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        STATUS_COLORS[inc.responderStatus] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {inc.responderStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-800">{inc.description}</p>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-slate-500">
                    Update Status
                  </label>
                  <select
                    value={inc.responderStatus}
                    onChange={(e) => onUpdateIncidentStatus(inc.id, e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-red-600" />
                  {inc.location?.available
                    ? `${inc.location.latitude.toFixed(4)}, ${inc.location.longitude.toFixed(4)}${
                        inc.location.address ? ` (${inc.location.address})` : ''
                      }`
                    : inc.location?.address || 'Location unavailable'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(inc.createdAt).toLocaleString()}
                </span>
                <span>Alert: {inc.alertStatus}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
