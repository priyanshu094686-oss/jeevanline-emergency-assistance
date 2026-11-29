import React, { useState } from 'react';
import { MapPin, Navigation, AlertTriangle, ArrowRight, ExternalLink } from 'lucide-react';

export default function LocationScreen({ location, onUpdateLocation, onProceedReport, isOnline }) {
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [manualAddress, setManualAddress] = useState(location.address || '');

  const handleGetGps = () => {
    setStatusMsg('');
    if (!('geolocation' in navigator)) {
      setStatusMsg('Geolocation is not supported by this browser. Please enter your location manually.');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoading(false);
        const { latitude, longitude, accuracy } = pos.coords;
        onUpdateLocation({
          available: true,
          latitude,
          longitude,
          accuracy: Math.round(accuracy),
          address: manualAddress.trim(),
          source: 'gps'
        });
        setStatusMsg(`GPS location detected (accuracy ~${Math.round(accuracy)}m).`);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setStatusMsg('GPS permission denied. Please enter your landmark or address manually below.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setStatusMsg('GPS signal unavailable. Please enter your location manually below.');
        } else {
          setStatusMsg('GPS request timed out. Please try again or enter your location manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSaveManual = (e) => {
    e.preventDefault();
    if (!manualAddress.trim()) {
      setStatusMsg('Please type a landmark, street, or city name.');
      return;
    }
    onUpdateLocation({
      ...location,
      address: manualAddress.trim(),
      source: location.available ? 'gps+manual' : 'manual'
    });
    setStatusMsg('Manual location saved to report.');
  };

  const mapUrl =
    location.available && location.latitude && location.longitude
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.longitude - 0.01}%2C${
          location.latitude - 0.01
        }%2C${location.longitude + 0.01}%2C${location.latitude + 0.01}&layer=mapnik&marker=${
          location.latitude
        }%2C${location.longitude}`
      : null;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Location Detection</h1>
        <p className="mt-1 text-sm text-slate-600">
          We ask for GPS permission only when you tap the button below. We never invent coordinates.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleGetGps}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
          >
            <Navigation className="h-4 w-4" />
            <span>{loading ? 'Requesting GPS...' : 'Get Current Location (GPS)'}</span>
          </button>

          {location.available && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <MapPin className="h-3.5 w-3.5" />
              GPS Locked ({location.latitude.toFixed(5)}, {location.longitude.toFixed(5)})
            </span>
          )}
        </div>

        {statusMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Coordinates Breakdown */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Latitude</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">
              {location.available ? location.latitude.toFixed(6) : 'Unavailable'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Longitude</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">
              {location.available ? location.longitude.toFixed(6) : 'Unavailable'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Accuracy</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">
              {location.accuracy ? `±${location.accuracy} meters` : 'Not detected'}
            </div>
          </div>
        </div>
      </div>

      {/* Manual Location Entry */}
      <form
        onSubmit={handleSaveManual}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-bold text-slate-900">Manual Location / Landmark</h2>
        <p className="mt-1 text-xs text-slate-500">
          Helpful if GPS is denied, indoor, or inaccurate (e.g., &quot;Near Gate 2, Delhi Metro Sector 14&quot;).
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={manualAddress}
            onChange={(e) => setManualAddress(e.target.value)}
            placeholder="Enter landmark, road name, or city..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Save Location
          </button>
        </div>
      </form>

      {/* OpenStreetMap Preview (No API Key Required) */}
      {mapUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">Map Preview (OpenStreetMap)</span>
            <a
              href={`https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
            >
              Open Map <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          {isOnline ? (
            <iframe
              title="OpenStreetMap Location Preview"
              src={mapUrl}
              className="h-56 w-full rounded-xl border border-slate-200"
            />
          ) : (
            <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
              Map tiles require internet, but your GPS coordinates are saved locally.
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onProceedReport}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          <span>Continue to Emergency Report</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
