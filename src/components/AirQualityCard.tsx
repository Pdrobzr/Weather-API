import { LuLeaf } from 'react-icons/lu';
import { AirQuality } from '../types/weather';
import { getAqiInfo } from '../utils/weatherFormatters';

interface AirQualityCardProps {
  airQuality?: AirQuality;
}

export function AirQualityCard({ airQuality }: AirQualityCardProps) {
  if (!airQuality) return null;

  const epaIndex = airQuality['us-epa-index'] ?? 1;
  const info = getAqiInfo(epaIndex);

  const pollutants = [
    { label: 'PM2.5', value: airQuality.pm2_5, unit: 'µg/m³' },
    { label: 'PM10', value: airQuality.pm10, unit: 'µg/m³' },
    { label: 'O₃', value: airQuality.o3, unit: 'µg/m³' },
    { label: 'NO₂', value: airQuality.no2, unit: 'µg/m³' },
    { label: 'SO₂', value: airQuality.so2, unit: 'µg/m³' },
    { label: 'CO', value: airQuality.co, unit: 'µg/m³' },
  ];

  return (
    <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-black/15 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/80 inline-flex items-center gap-2">
          <LuLeaf className="h-4 w-4 text-emerald-300" />
          Qualidade do Ar
        </span>

        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${info.badgeClass}`}
        >
          Índice {epaIndex} · {info.label}
        </span>
      </div>

      <div>
        <p className="text-sm text-white/80 leading-relaxed">
          {info.description}
        </p>

        {/* Gradient AQI bar with marker */}
        <div className="relative mt-4 h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 via-55% to-purple-500">
          <span
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white border-2 border-slate-900 shadow-md transition-all duration-500"
            style={{ left: `${info.indicatorPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-white/45 mt-1.5">
          <span>Boa</span>
          <span>Moderada</span>
          <span>Insalubre</span>
          <span>Perigosa</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
        {pollutants.map((p) => (
          <div
            key={p.label}
            className="rounded-xl bg-black/20 border border-white/10 px-2.5 py-2 text-center"
          >
            <div className="text-[11px] text-white/55 font-medium">
              {p.label}
            </div>
            <div className="text-sm font-bold tabular-nums mt-0.5">
              {Number.isFinite(p.value) ? p.value.toFixed(1) : '--'}
            </div>
            <div className="text-[10px] text-white/40">{p.unit}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
