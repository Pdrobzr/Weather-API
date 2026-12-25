import { LuClock, LuDroplets } from 'react-icons/lu';
import { ForecastDay, HourForecast, TemperatureUnit } from '../types/weather';
import {
  formatForecastDayLabel,
  formatHourString,
  formatTemp,
  getWeatherIconUrl,
} from '../utils/weatherFormatters';

interface HourlyForecastProps {
  forecastDays: ForecastDay[];
  selectedDayIndex: number;
  localTime: string;
  unit: TemperatureUnit;
}

export function HourlyForecast({
  forecastDays,
  selectedDayIndex,
  localTime,
  unit,
}: HourlyForecastProps) {
  const selectedDay = forecastDays[selectedDayIndex];
  if (!selectedDay) return null;

  const currentHourNumber = Number(
    localTime.split(' ')[1]?.split(':')[0] ?? '0'
  );

  let hoursToDisplay: { hour: HourForecast; isNow: boolean }[] = [];

  if (selectedDayIndex === 0) {
    // Show upcoming 24 hours starting from the city's current local hour
    const todayRemaining = selectedDay.hour
      .slice(currentHourNumber)
      .map((hour, idx) => ({ hour, isNow: idx === 0 }));
    const nextDayHours = (forecastDays[1]?.hour ?? [])
      .slice(0, Math.max(0, 24 - todayRemaining.length))
      .map((hour) => ({ hour, isNow: false }));

    hoursToDisplay = [...todayRemaining, ...nextDayHours];
  } else {
    hoursToDisplay = selectedDay.hour.map((hour) => ({
      hour,
      isNow: false,
    }));
  }

  const dayMeta = formatForecastDayLabel(selectedDay.date, selectedDayIndex);

  return (
    <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-black/15">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <LuClock className="h-4 w-4 text-sky-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80">
            {selectedDayIndex === 0
              ? 'Previsão por Hora (Próximas 24h)'
              : `Previsão por Hora — ${dayMeta.primary} (${dayMeta.secondary})`}
          </h3>
        </div>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-2 custom-scrollbar">
        {hoursToDisplay.map(({ hour, isNow }) => {
          const rainChance = Math.max(
            hour.chance_of_rain,
            hour.chance_of_snow
          );
          return (
            <div
              key={hour.time_epoch}
              className={`flex flex-col items-center justify-between min-w-[82px] rounded-2xl px-3 py-3.5 border transition shrink-0 ${
                isNow
                  ? 'bg-sky-400/25 border-sky-300/50 shadow-lg shadow-sky-950/30'
                  : 'bg-black/20 border-white/10 hover:bg-white/10'
              }`}
            >
              <span
                className={`text-xs font-semibold tabular-nums ${
                  isNow ? 'text-sky-100' : 'text-white/70'
                }`}
              >
                {isNow ? 'Agora' : formatHourString(hour.time)}
              </span>

              <img
                src={getWeatherIconUrl(hour.condition.icon, false)}
                alt={hour.condition.text}
                title={hour.condition.text}
                className="h-11 w-11 my-1.5 object-contain"
              />

              <span className="text-base font-bold tabular-nums">
                {formatTemp(hour.temp_c, hour.temp_f, unit)}
              </span>

              <span
                className={`mt-1 inline-flex items-center gap-0.5 text-[11px] tabular-nums ${
                  rainChance > 0 ? 'text-sky-300' : 'text-white/35'
                }`}
              >
                <LuDroplets className="h-3 w-3" />
                {rainChance}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
