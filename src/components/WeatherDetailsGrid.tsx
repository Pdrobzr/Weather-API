import {
  LuCloud,
  LuCloudRain,
  LuCompass,
  LuDroplets,
  LuEye,
  LuGauge,
  LuNavigation,
  LuSun,
  LuWind,
} from 'react-icons/lu';
import { CurrentWeather, TemperatureUnit } from '../types/weather';
import {
  formatDistance,
  formatPrecipitation,
  formatPressure,
  formatSpeed,
  formatTempWithUnit,
  getUvInfo,
  translateWindDirection,
} from '../utils/weatherFormatters';

interface WeatherDetailsGridProps {
  current: CurrentWeather;
  unit: TemperatureUnit;
}

export function WeatherDetailsGrid({
  current,
  unit,
}: WeatherDetailsGridProps) {
  const uvInfo = getUvInfo(current.uv);
  const uvPercent = Math.min((current.uv / 11) * 100, 100);

  const pressureLabel =
    current.pressure_mb >= 1020
      ? 'Pressão alta'
      : current.pressure_mb <= 1005
      ? 'Pressão baixa'
      : 'Pressão estável';

  const visibilityLabel =
    current.vis_km >= 10
      ? 'Visibilidade excelente'
      : current.vis_km >= 6
      ? 'Boa visibilidade'
      : current.vis_km >= 3
      ? 'Visibilidade moderada'
      : 'Visibilidade reduzida';

  return (
    <section
      aria-label="Detalhes meteorológicos"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {/* Wind */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
            <LuWind className="h-4 w-4 text-sky-300" />
            Vento
          </span>
          <div className="flex items-center gap-1.5 text-xs text-sky-200 bg-white/10 px-2.5 py-1 rounded-full">
            <LuNavigation
              className="h-3.5 w-3.5 transition-transform duration-500"
              style={{ transform: `rotate(${current.wind_degree}deg)` }}
            />
            <span>{current.wind_dir}</span>
          </div>
        </div>

        <div>
          <p className="text-2xl font-bold tabular-nums">
            {formatSpeed(current.wind_kph, current.wind_mph, unit)}
          </p>
          <p className="text-xs text-white/60 mt-1">
            Direção: {translateWindDirection(current.wind_dir)} ({current.wind_degree}°)
          </p>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
          <span className="inline-flex items-center gap-1">
            <LuCompass className="h-3.5 w-3.5 text-white/50" />
            Rajadas
          </span>
          <span className="font-semibold tabular-nums">
            {formatSpeed(current.gust_kph, current.gust_mph, unit)}
          </span>
        </div>
      </div>

      {/* Humidity */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
          <LuDroplets className="h-4 w-4 text-sky-300" />
          Umidade
        </span>

        <div>
          <p className="text-2xl font-bold tabular-nums">{current.humidity}%</p>
          <div className="mt-2.5 h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-500"
              style={{ width: `${Math.min(current.humidity, 100)}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-white/65">
          {current.dewpoint_c !== undefined && current.dewpoint_f !== undefined
            ? `Ponto de orvalho: ${formatTempWithUnit(
                current.dewpoint_c,
                current.dewpoint_f,
                unit
              )}`
            : current.humidity > 75
            ? 'Ar bastante úmido no momento.'
            : current.humidity < 35
            ? 'Ar seco — lembre-se de se hidratar.'
            : 'Nível confortável de umidade.'}
        </p>
      </div>

      {/* UV Index */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
            <LuSun className="h-4 w-4 text-amber-300" />
            Índice UV
          </span>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${uvInfo.badgeClass}`}
          >
            {uvInfo.label}
          </span>
        </div>

        <div>
          <p className="text-2xl font-bold tabular-nums">{current.uv}</p>
          <div className="mt-2.5 h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${uvInfo.barColor}`}
              style={{ width: `${Math.max(uvPercent, 6)}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-white/65">{uvInfo.advice}</p>
      </div>

      {/* Pressure */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
          <LuGauge className="h-4 w-4 text-sky-300" />
          Pressão Atmosférica
        </span>

        <div>
          <p className="text-2xl font-bold tabular-nums">
            {formatPressure(current.pressure_mb, current.pressure_in, unit)}
          </p>
        </div>

        <p className="text-xs text-white/65">{pressureLabel}</p>
      </div>

      {/* Visibility */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
          <LuEye className="h-4 w-4 text-sky-300" />
          Visibilidade
        </span>

        <div>
          <p className="text-2xl font-bold tabular-nums">
            {formatDistance(current.vis_km, current.vis_miles, unit)}
          </p>
        </div>

        <p className="text-xs text-white/65">{visibilityLabel}</p>
      </div>

      {/* Precipitation & Cloud cover */}
      <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/65 inline-flex items-center gap-1.5">
          <LuCloudRain className="h-4 w-4 text-sky-300" />
          Precipitação & Nuvens
        </span>

        <div>
          <p className="text-2xl font-bold tabular-nums">
            {formatPrecipitation(current.precip_mm, current.precip_in, unit)}
          </p>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <LuCloud className="h-3.5 w-3.5 text-white/55" />
            Nebulosidade
          </span>
          <span className="font-semibold tabular-nums">{current.cloud}%</span>
        </div>
      </div>
    </section>
  );
}
