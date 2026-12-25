import { useState } from 'react';
import { LuAlertTriangle, LuChevronDown, LuChevronUp } from 'react-icons/lu';
import { WeatherAlert } from '../types/weather';

interface WeatherAlertsProps {
  alerts?: WeatherAlert[];
}

export function WeatherAlerts({ alerts }: WeatherAlertsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (!alerts || alerts.length === 0) {
    return null;
  }

  // Deduplicate alerts that share the same headline and effective timestamp
  const uniqueAlerts = alerts.filter((alert, index, list) => {
    const key = `${alert.headline}|${alert.effective}`;
    return (
      list.findIndex((a) => `${a.headline}|${a.effective}` === key) === index
    );
  });

  return (
    <section aria-label="Alertas meteorológicos" className="space-y-2.5">
      {uniqueAlerts.map((alert, idx) => {
        const isExpanded = expandedIndex === idx;
        return (
          <div
            key={`${alert.headline}-${alert.effective}-${idx}`}
            className="rounded-2xl bg-amber-500/15 border border-amber-400/35 backdrop-blur-md overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setExpandedIndex(isExpanded ? null : idx)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-amber-500/10 transition"
            >
              <div className="flex items-start gap-3 min-w-0">
                <LuAlertTriangle className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      {alert.event || 'Alerta Meteorológico'}
                    </span>
                    {alert.severity && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-100 border border-amber-300/30">
                        {alert.severity}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white mt-0.5 line-clamp-2">
                    {alert.headline || alert.desc}
                  </p>
                </div>
              </div>
              <span className="text-amber-200 shrink-0">
                {isExpanded ? (
                  <LuChevronUp className="h-5 w-5" />
                ) : (
                  <LuChevronDown className="h-5 w-5" />
                )}
              </span>
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 pt-1 border-t border-amber-400/20 text-xs sm:text-sm text-amber-50/90 space-y-2">
                {alert.areas && (
                  <p>
                    <strong className="text-amber-200">Áreas afetadas:</strong>{' '}
                    {alert.areas}
                  </p>
                )}
                {alert.desc && (
                  <p className="whitespace-pre-line leading-relaxed">
                    {alert.desc}
                  </p>
                )}
                {alert.instruction && (
                  <p className="whitespace-pre-line text-amber-100/90">
                    <strong className="text-amber-200">Recomendações:</strong>{' '}
                    {alert.instruction}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
