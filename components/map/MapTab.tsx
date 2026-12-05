"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  LocateFixed,
  MapPinned,
  Navigation,
  RefreshCw,
} from "lucide-react";
import { MapWrapper } from "@/components/map/MapWrapper";
import { DemoBadge } from "@/components/shell/DemoBadge";
import { useDemoMode } from "@/components/shell/DemoProvider";
import { DEMO_LOCATION, DEMO_QUAKE, LOCATION_PRESETS } from "@/lib/demo";
import { distanceKm, evacuationDirection, isHazardous } from "@/lib/geo";
import type { Earthquake, LatLng } from "@/lib/types";

const DEFAULT_LOCATION: LatLng = { lat: -6.2, lng: 106.816 };

function formatQuakeTime(value: string): string {
  return value.replace("T", " ").replace("+00:00", " UTC").slice(0, 24);
}

export function MapTab() {
  const { isDemo } = useDemoMode();
  const [quake, setQuake] = useState<Earthquake | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_LOCATION);
  const [locationLabel, setLocationLabel] = useState("Jakarta (default)");
  const [locationError, setLocationError] = useState<string | null>(null);
  const isDemoRef = useRef(isDemo);

  useEffect(() => {
    isDemoRef.current = isDemo;
  }, [isDemo]);

  const loadQuake = useCallback(async () => {
    if (isDemo) {
      setQuake(DEMO_QUAKE);
      setFetchedAt(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/earthquake", { cache: "no-store" });
      const data = (await response.json()) as {
        earthquake?: Earthquake;
        fetchedAt?: string;
        error?: string;
      };

      if (isDemoRef.current) return;

      if (!response.ok || !data.earthquake) {
        throw new Error(data.error ?? "Data gempa tidak tersedia.");
      }

      setQuake(data.earthquake);
      setFetchedAt(data.fetchedAt ?? null);
    } catch (caught) {
      if (isDemoRef.current) return;
      setQuake(null);
      setError(caught instanceof Error ? caught.message : "Data gempa tidak tersedia.");
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  const requestLocation = useCallback(() => {
    if (isDemo) {
      setUserLocation(DEMO_LOCATION);
      setLocationLabel("Sekolah (demo)");
      setLocationError(null);
      return;
    }

    if (!("geolocation" in navigator)) {
      setLocationError("Perangkat ini tidak mendukung lokasi. Pilih lokasi manual.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (isDemoRef.current) return;
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationLabel("Lokasi perangkat");
        setLocationError(null);
      },
      () => {
        if (isDemoRef.current) return;
        setLocationError(
          "Izin lokasi ditolak. Pilih lokasi manual di bawah agar peringatan radius tetap bisa dihitung.",
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }, [isDemo]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadQuake();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadQuake]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      requestLocation();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [requestLocation]);

  const hazardous = quake ? isHazardous(quake, userLocation) : false;
  const distance = quake ? distanceKm(userLocation, {
    lat: quake.coordinates[0],
    lng: quake.coordinates[1],
  }) : null;
  const direction = quake ? evacuationDirection(userLocation, quake) : null;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPinned className="h-5 w-5 text-red-300" aria-hidden="true" />
              <h1 className="text-xl font-black tracking-tight text-white">Peta Bencana</h1>
              {isDemo && <DemoBadge />}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Gempa terbaru BMKG dan radius bahaya di sekitar lokasi kamu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadQuake()}
            disabled={loading}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Muat ulang
          </button>
        </div>

        {loading && !quake && (
          <div className="mt-4 h-24 animate-pulse rounded-xl border border-slate-800 bg-slate-950/70" />
        )}

        {error && !loading && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
            <p className="font-semibold">Data BMKG belum bisa dimuat.</p>
            <p className="mt-1 text-amber-100/80">{error}</p>
            <p className="mt-2 text-xs text-amber-100/70">
              P3K tetap bisa dipakai. Coba muat ulang atau gunakan Mode demo untuk presentasi.
            </p>
          </div>
        )}

        {quake && (
          <div className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr]">
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-red-400/30 bg-red-500/10">
              <span className="text-2xl font-black text-red-200">M{quake.magnitude}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-300/80">
                Magnitudo
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold text-white">{quake.region}</p>
              <p className="mt-1 text-sm text-slate-400">
                {formatQuakeTime(quake.dateTime)} · Kedalaman {quake.depthKm} km
              </p>
              <p className="mt-1 text-sm text-slate-400">{quake.potentialTsunami}</p>
              <p className="mt-1 text-xs text-slate-500">
                {isDemo ? "Sumber: skenario simulasi" : "Sumber: BMKG autogempa.json"}
                {fetchedAt ? ` · ${formatQuakeTime(fetchedAt)}` : ""}
              </p>
            </div>
          </div>
        )}

        {hazardous && direction && distance !== null && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/40 px-3 py-2 text-sm font-bold text-red-100">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
            <span>
              Radius bahaya · {distance.toFixed(1)} km · menjauh ke {direction.compass}
            </span>
            <Navigation
              className="ml-auto h-4 w-4 shrink-0"
              style={{ transform: `rotate(${direction.bearingDeg}deg)` }}
              aria-hidden="true"
            />
          </div>
        )}
      </section>

      {quake ? (
        <MapWrapper
          quake={quake}
          userLocation={userLocation}
          hazardous={hazardous}
          evacuation={direction ?? evacuationDirection(userLocation, quake)}
        />
      ) : (
        <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 text-sm text-slate-500">
          Peta menunggu data gempa…
        </div>
      )}

      {hazardous && direction && distance !== null && (
        <section className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-300" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-black uppercase tracking-wide text-red-100">
                Kamu berada dalam radius bahaya
              </h2>
              <p className="mt-1 text-sm text-red-100/90">
                Jarak ke episentrum sekitar {distance.toFixed(1)} km. Menjauh ke arah{" "}
                <strong>{direction.compass}</strong>, ikuti jalur evakuasi resmi.
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/50 px-3 py-2 text-xs font-bold text-red-100">
                <Navigation
                  className="h-4 w-4"
                  style={{ transform: `rotate(${direction.bearingDeg}deg)` }}
                  aria-hidden="true"
                />
                Arah aman kasar: {direction.compass} ({Math.round(direction.bearingDeg)}°)
              </div>
            </div>
          </div>
        </section>
      )}

      {quake && direction && !hazardous && (
        <section className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-emerald-100">
              Tidak ada peringatan radius untuk lokasi ini
            </h2>
            <p className="mt-1 text-sm text-emerald-100/80">
              {distance !== null ? `Jarak ke episentrum sekitar ${distance.toFixed(1)} km. ` : ""}
              Peringatan hanya muncul untuk gempa M6.0+ dalam radius 50 km.
            </p>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">Lokasi perhitungan radius</h2>
            <p className="mt-0.5 text-xs text-slate-400">{locationLabel}</p>
          </div>
          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            Lokasi saya
          </button>
        </div>

        {locationError && (
          <p className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
            {locationError}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {LOCATION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setUserLocation(preset.location);
                setLocationLabel(preset.label);
                setLocationError(null);
              }}
              className="min-h-11 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:border-red-400/40 hover:text-red-100"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <a
          href="https://www.bmkg.go.id/gempabumi/gempabumi-terkini.bmkg"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
        >
          Buka data BMKG
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}