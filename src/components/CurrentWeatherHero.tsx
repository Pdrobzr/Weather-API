import {
  LuCalendar,
  LuClock,
  LuDroplets,
  LuMapPin,
  LuRefreshCw,
  LuStar,
  LuThermometer,
  LuX,
} from 'react-icons/lu';
import {
  CurrentWeather,
  DayForecast,
  TemperatureUnit,
  WeatherLocation,
} from '../types/weather';
import {
  formatLocalDateTime,
  formatLocationSubtitle,
  formatTemp,
  formatTempWithUnit,
  getWeatherIconUrl,
} from '../utils/weatherFormatters';

interface CurrentWeatherHeroProps {
  location: WeatherLocation;
  current: CurrentWeather;
  today?: DayForecast;
  unit: TemperatureUnit;
  isFavorite: boolean;
  isRefreshing: boolean;
  onToggleFavorite: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export function CurrentWeatherHero({
  location,
  current,
  today,
  unit,
  isFavorite,
  isRefreshing,
  onToggleFavorite,
  onRefresh,
  onClose,
}: CurrentWeatherHeroProps) {
  const { dateLabel, timeLabel } = formatLocalDateTime(location.localtime);
  const subtitle = formatLocationSubtitle(location.region, location.country);
  const iconUrl = getWeatherIconUrl(current.condition.icon, true);

  return (
    <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/20">
      {/* Top row: location info + actions */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 text-sky-200 text-xs font-medium uppercase tracking-wider">
            <LuMapPin className="h-3.5 w-3.5 shrink-0" />
            <span>{location.country}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {location.name}
          </h2>

          {subtitle && (
            <p className="text-sm sm:text-base text-white/75">{subtitle}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs sm:text-sm text-white/65">
            <span className="inline-flex items-center gap-1.5">
              <LuCalendar className="h-3.5 w-3.5 text-sky-300" />
              {dateLabel}
            </span>
            {timeLabel && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <LuClock className="h-3.5 w-3.5 text-sky-300" />
                Hora local: {timeLabel}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            title={
              isFavorite ? 'Remover dos favoritos' : 'Salvar cidade favorita'
            }
            aria-label={
              isFavorite ? 'Remover dos favoritos' : 'Salvar cidade favorita'
            }
            className={`h-10 w-10 rounded-xl border flex items-center justify-center transition ${
              isFavorite
                ? 'bg-amber-400/20 border-amber-300/50 text-amber-300'
                : 'bg-white/10 hover:bg-white/20 border-white/15 text-white/75 hover:text-white'
            }`}
          >
            <LuStar
              className={`h-4 w-4 ${isFavorite ? 'fill-amber-300' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Atualizar dados"
            aria-label="Atualizar dados"
            className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white flex items-center justify-center transition disabled:opacity-50"
          >
            <LuRefreshCw
              className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Fechar cidade"
            aria-label="Fechar cidade"
            className="h-10 w-10 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 hover:border-rose-400/40 text-white/75 hover:text-white flex items-center justify-center transition"
          >
            <LuX className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main temperature + condition */}
      <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-white/10 border border-white/10 shrink-0">
            <img
              src={iconUrl}
              alt={current.condition.text}
              className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-lg"
            />
          </div>

          <div>
            <div className="text-6xl sm:text-7xl font-extrabold tracking-tighter tabular-nums leading-none">
              {formatTempWithUnit(current.temp_c, current.temp_f, unit)}
            </div>
            <p className="mt-2 text-base sm:text-lg font-medium text-sky-100">
              {current.condition.text}
            </p>
          </div>
        </div>

        {/* Summary pills */}
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 sm:min-w-[210px]">
          <div className="rounded-2xl bg-black/20 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-xs text-white/65 inline-flex items-center gap-1.5">
              <LuThermometer className="h-3.5 w-3.5 text-sky-300" />
              Sensação
            </span>
            <span className="text-sm font-bold tabular-nums">
              {formatTempWithUnit(
                current.feelslike_c,
                current.feelslike_f,
                unit
              )}
            </span>
          </div>

          {today && (
            <div className="rounded-2xl bg-black/20 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-xs text-white/65">Máx / Mín</span>
              <span className="text-sm font-bold tabular-nums">
                <span className="text-amber-200">
                  {formatTemp(today.maxtemp_c, today.maxtemp_f, unit)}
                </span>
                <span className="text-white/40 mx-1">/</span>
                <span className="text-sky-200">
                  {formatTemp(today.mintemp_c, today.mintemp_f, unit)}
                </span>
              </span>
            </div>
          )}

          {today && (
            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-black/20 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-xs text-white/65 inline-flex items-center gap-1.5">
                <LuDroplets className="h-3.5 w-3.5 text-sky-300" />
                Chance de chuva hoje
              </span>
              <span className="text-sm font-bold tabular-nums text-sky-200">
                {today.daily_chance_of_rain}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Subtle footer metadata */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/45">
        <span>
          Fuso: {location.tz_id} · Coordenadas: {location.lat.toFixed(2)}°,{' '}
          {location.lon.toFixed(2)}°
        </span>
        <span>Atualizado em {current.last_updated}</span>
      </div>
    </section>
  );
}
