import React, { useState } from 'react';
import {
  FileText,
  Edit3,
  Check,
  XCircle,
  Send,
  AlertTriangle,
  MapPin,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { LANGUAGES } from '../data/translations';

const INCIDENT_TYPES = [
  'Road Accident',
  'Medical Emergency',
  'Fire',
  'Personal Safety',
  'Other Emergency'
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function EmergencyReport({
  draftReport,
  contacts,
  onUpdateDraft,
  onConfirmSend,
  onCancelReport,
  onGoLocation
}) {
  const [editing, setEditing] = useState(false);

  if (!draftReport) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <FileText className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">No Emergency Report Prepared Yet</h2>
        <p className="mt-1 text-sm text-slate-600">
          Start by speaking or typing what happened in the Voice Assistant.
        </p>
      </div>
    );
  }

  const selectedContacts = contacts.filter((c) => c.notify);
  const langLabel =
    LANGUAGES.find((l) => l.code === draftReport.language)?.label || draftReport.language;

  const locationSummary = draftReport.location?.available
    ? `GPS: ${draftReport.location.latitude.toFixed(5)}, ${draftReport.location.longitude.toFixed(5)}${
        draftReport.location.address ? ` · ${draftReport.location.address}` : ''
      }`
    : draftReport.location?.address || 'Not provided';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {draftReport.alertStatus || 'Waiting for Confirmation'}
            </span>
            <h1 className="mt-2 text-xl font-bold text-slate-900">Emergency Report Review</h1>
            <p className="text-xs text-slate-500">
              Please verify all details before confirming. No alert is sent until you confirm.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {editing ? <Check className="h-4 w-4 text-emerald-600" /> : <Edit3 className="h-4 w-4" />}
            <span>{editing ? 'Done Editing' : 'Edit Report'}</span>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Incident Type & Severity */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Incident Type</div>
              {editing ? (
                <select
                  value={draftReport.incidentType}
                  onChange={(e) => onUpdateDraft({ incidentType: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold"
                >
                  {INCIDENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="mt-1 text-base font-bold text-slate-900">
                  {draftReport.incidentType}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-[11px] font-semibold uppercase text-slate-500">
                Severity Estimate
              </div>
              {editing ? (
                <select
                  value={draftReport.severity}
                  onChange={(e) => onUpdateDraft({ severity: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold"
                >
                  {SEVERITIES.map((sev) => (
                    <option key={sev} value={sev}>
                      {sev}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="mt-1 inline-flex items-center gap-1.5 text-base font-bold text-red-700">
                  <ShieldAlert className="h-4 w-4" />
                  <span>{draftReport.severity}</span>
                </div>
              )}
            </div>
          </div>

          {/* Spoken Description */}
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              Spoken / Entered Description ({langLabel})
            </div>
            {editing ? (
              <textarea
                rows={3}
                value={draftReport.description}
                onChange={(e) => onUpdateDraft({ description: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
              />
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-800">
                {draftReport.description || 'No description entered yet.'}
              </p>
            )}
          </div>

          {/* Location & Timestamp */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-red-600" />
                  Location
                </span>
                <button
                  type="button"
                  onClick={onGoLocation}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Change
                </button>
              </div>
              <div className="mt-1 text-sm font-medium text-slate-800">{locationSummary}</div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Date & Time
              </div>
              <div className="mt-1 text-sm font-medium text-slate-800">
                {new Date(draftReport.createdAt).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Missing Information */}
          {draftReport.missingInfo?.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4" />
                <span>Missing Information (Optional to add before sending)</span>
              </div>
              <ul className="mt-1.5 list-disc pl-5 text-xs text-amber-800">
                {draftReport.missingInfo.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Selected Contacts */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="text-xs font-bold text-slate-700">
              Trusted Contacts to Notify (Demo Simulation):
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {selectedContacts.length > 0
                ? selectedContacts.map((c) => `${c.name} (${c.phone})`).join(', ')
                : 'No contacts selected. You can still save the report or add contacts.'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onCancelReport}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <XCircle className="h-4 w-4 text-slate-500" />
            <span>Cancel Accidental Report</span>
          </button>

          <button
            type="button"
            onClick={onConfirmSend}
            disabled={!draftReport.description?.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Confirm & Send Demo Alert</span>
          </button>
        </div>
      </div>
    </div>
  );
}
