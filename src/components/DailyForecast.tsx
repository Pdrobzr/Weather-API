import { LuCalendarDays, LuDroplets } from 'react-icons/lu';
import { ForecastDay, TemperatureUnit } from '../types/weather';
import {
  formatForecastDayLabel,
  formatTemp,
  getWeatherIconUrl,
} from '../utils/weatherFormatters';

interface DailyForecastProps {
  forecastDays: ForecastDay[];
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
  unit: TemperatureUnit;
}

export function DailyForecast({
  forecastDays,
  selectedDayIndex,
  onSelectDay,
  unit,
}: DailyForecastProps) {
  if (forecastDays.length === 0) return null;

  const overallMin = Math.min(
    ...forecastDays.map((d) =>
      unit === 'c' ? d.day.mintemp_c : d.day.mintemp_f
    )
  );
  const overallMax = Math.max(
    ...forecastDays.map((d) =>
      unit === 'c' ? d.day.maxtemp_c : d.day.maxtemp_f
    )
  );
  const range = Math.max(overallMax - overallMin, 1);

  return (
    <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-black/15">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <LuCalendarDays className="h-4 w-4 text-sky-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80">
            Previsão para {forecastDays.length}{' '}
            {forecastDays.length === 1 ? 'Dia' : 'Dias'}
          </h3>
        </div>
        <span className="text-xs text-white/50">
          Clique em um dia para ver por hora
        </span>
      </div>

      <div className="space-y-2">
        {forecastDays.map((item, idx) => {
          const isSelected = idx === selectedDayIndex;
          const label = formatForecastDayLabel(item.date, idx);
          const dayMin = unit === 'c' ? item.day.mintemp_c : item.day.mintemp_f;
          const dayMax = unit === 'c' ? item.day.maxtemp_c : item.day.maxtemp_f;
          const leftPercent = ((dayMin - overallMin) / range) * 100;
          const widthPercent = Math.max(((dayMax - dayMin) / range) * 100, 12);
          const rainChance = Math.max(
            item.day.daily_chance_of_rain,
            item.day.daily_chance_of_snow
          );

          return (
            <button
              key={item.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              className={`w-full rounded-2xl px-3.5 py-3 border text-left transition flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-sky-400/20 border-sky-300/45'
                  : 'bg-black/20 border-white/10 hover:bg-white/10'
              }`}
            >
              {/* Day name */}
              <div className="w-24 sm:w-32 shrink-0">
                <p className="text-sm font-semibold text-white truncate">
                  {label.primary}
                </p>
                <p className="text-xs text-white/55">{label.secondary}</p>
              </div>

              {/* Condition icon & rain */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <img
                  src={getWeatherIconUrl(item.day.condition.icon, false)}
                  alt={item.day.condition.text}
                  className="h-9 w-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-white/85 truncate">
                    {item.day.condition.text}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] tabular-nums ${
                      rainChance > 0 ? 'text-sky-300' : 'text-white/40'
                    }`}
                  >
                    <LuDroplets className="h-3 w-3" />
                    {rainChance}% chuva
                  </span>
                </div>
              </div>

              {/* Min / Bar / Max */}
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs sm:text-sm text-sky-200/85 font-medium w-8 text-right tabular-nums">
                  {formatTemp(item.day.mintemp_c, item.day.mintemp_f, unit)}
                </span>

                <div className="hidden sm:block relative w-24 h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-orange-400"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${Math.min(widthPercent, 100 - leftPercent)}%`,
                    }}
                  />
                </div>

                <span className="text-xs sm:text-sm text-white font-bold w-8 text-right tabular-nums">
                  {formatTemp(item.day.maxtemp_c, item.day.maxtemp_f, unit)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
