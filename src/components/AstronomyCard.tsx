import { LuMoon, LuSunrise, LuSunset } from 'react-icons/lu';
import { AstroData } from '../types/weather';
import {
  formatAstroTime24h,
  getSunProgress,
  translateMoonPhase,
} from '../utils/weatherFormatters';

interface AstronomyCardProps {
  astro?: AstroData;
  localTime: string;
  isToday?: boolean;
}

export function AstronomyCard({
  astro,
  localTime,
  isToday = true,
}: AstronomyCardProps) {
  if (!astro) return null;

  const progress = isToday
    ? getSunProgress(localTime, astro.sunrise, astro.sunset)
    : 0;
  // Semicircle path from (20, 88) to (220, 88) with center (120, 88) and radius 100
  const angle = Math.PI * (1 - progress);
  const sunX = 120 + 100 * Math.cos(angle);
  const sunY = 88 - 72 * Math.sin(angle);

  return (
    <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-black/15 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/80 inline-flex items-center gap-2">
          <LuSunrise className="h-4 w-4 text-amber-300" />
          Sol & Lua
        </span>
        <span className="text-xs text-white/55">
          {astro.is_sun_up ? 'Dia' : 'Noite'}
        </span>
      </div>

      {/* Sun trajectory SVG */}
      <div className="flex flex-col items-center">
        <svg
          viewBox="0 0 240 105"
          className="w-full max-w-[260px] overflow-visible"
          aria-hidden="true"
        >
          {/* Horizon line */}
          <line
            x1="12"
            y1="88"
            x2="228"
            y2="88"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {/* Full arc track */}
          <path
            d="M 20 88 A 100 72 0 0 1 220 88"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Sun glow & dot */}
          {progress > 0 && progress < 1 && (
            <>
              <circle
                cx={sunX}
                cy={sunY}
                r="11"
                fill="rgba(251, 191, 36, 0.25)"
              />
              <circle
                cx={sunX}
                cy={sunY}
                r="5.5"
                fill="#fcd34d"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </>
          )}
        </svg>

        <div className="w-full flex items-center justify-between text-xs mt-1">
          <div className="flex items-center gap-1.5">
            <LuSunrise className="h-4 w-4 text-amber-300" />
            <div>
              <div className="text-white/50 text-[11px]">Nascer do sol</div>
              <div className="font-bold tabular-nums">
                {formatAstroTime24h(astro.sunrise)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-right">
            <div>
              <div className="text-white/50 text-[11px]">Pôr do sol</div>
              <div className="font-bold tabular-nums">
                {formatAstroTime24h(astro.sunset)}
              </div>
            </div>
            <LuSunset className="h-4 w-4 text-orange-300" />
          </div>
        </div>
      </div>

      {/* Moon section */}
      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-indigo-400/20 border border-indigo-300/30 flex items-center justify-center text-indigo-200">
            <LuMoon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              {translateMoonPhase(astro.moon_phase)}
            </p>
            <p className="text-xs text-white/55 tabular-nums">
              Iluminação: {astro.moon_illumination}%
            </p>
          </div>
        </div>

        <div className="text-right text-[11px] text-white/55 tabular-nums space-y-0.5">
          <div>Nascer: {formatAstroTime24h(astro.moonrise)}</div>
          <div>Pôr: {formatAstroTime24h(astro.moonset)}</div>
        </div>
      </div>
    </section>
  );
}
