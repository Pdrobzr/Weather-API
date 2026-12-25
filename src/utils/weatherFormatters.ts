import { TemperatureUnit, WeatherLocation } from '../types/weather';

export function getWeatherIconUrl(iconPath: string, highRes = true): string {
  if (!iconPath) return '';
  const normalized = iconPath.startsWith('//')
    ? `https:${iconPath}`
    : iconPath;

  if (highRes) {
    return normalized.replace('/64x64/', '/128x128/');
  }

  return normalized;
}

export function formatTemp(
  tempC: number,
  tempF: number,
  unit: TemperatureUnit
): string {
  const value = unit === 'c' ? tempC : tempF;
  return `${Math.round(value)}°`;
}

export function formatTempWithUnit(
  tempC: number,
  tempF: number,
  unit: TemperatureUnit
): string {
  const value = unit === 'c' ? tempC : tempF;
  return `${Math.round(value)}°${unit.toUpperCase()}`;
}

export function formatSpeed(
  kph: number,
  mph: number,
  unit: TemperatureUnit
): string {
  if (unit === 'c') {
    return `${Math.round(kph)} km/h`;
  }
  return `${Math.round(mph)} mph`;
}

export function formatDistance(
  km: number,
  miles: number,
  unit: TemperatureUnit
): string {
  if (unit === 'c') {
    return `${km.toFixed(1).replace('.0', '')} km`;
  }
  return `${miles.toFixed(1).replace('.0', '')} mi`;
}

export function formatPrecipitation(
  mm: number,
  inches: number,
  unit: TemperatureUnit
): string {
  if (unit === 'c') {
    return `${mm.toFixed(1)} mm`;
  }
  return `${inches.toFixed(2)} pol`;
}

export function formatPressure(
  mb: number,
  inches: number,
  unit: TemperatureUnit
): string {
  if (unit === 'c') {
    return `${Math.round(mb)} hPa`;
  }
  return `${inches.toFixed(2)} inHg`;
}

export function formatLocationSubtitle(
  region: string,
  country: string
): string {
  const parts = [region, country].filter((p) => p && p.trim().length > 0);
  // Avoid duplicating when region === country
  return Array.from(new Set(parts)).join(', ');
}

export function formatLocalDateTime(localtime: string): {
  dateLabel: string;
  timeLabel: string;
} {
  // WeatherAPI format: "YYYY-MM-DD HH:mm"
  const [datePart, timePart] = localtime.split(' ');
  if (!datePart || !timePart) {
    return { dateLabel: localtime, timeLabel: '' };
  }

  const [year, month, day] = datePart.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return {
    dateLabel: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
    timeLabel: timePart,
  };
}

export function formatForecastDayLabel(dateStr: string, index: number): {
  primary: string;
  secondary: string;
} {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);

  const shortDate = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace('.', '');

  if (index === 0) {
    return { primary: 'Hoje', secondary: shortDate };
  }
  if (index === 1) {
    return { primary: 'Amanhã', secondary: shortDate };
  }

  const weekday = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(date);

  return {
    primary: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    secondary: shortDate,
  };
}

export function formatHourString(timeStr: string): string {
  const parts = timeStr.split(' ');
  return parts[1] || timeStr;
}

export function parseAstroTimeToMinutes(time12h: string): number | null {
  // Format: "06:14 AM" or "07:45 PM"
  const match = time12h.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
}

export function formatAstroTime24h(time12h: string): string {
  const totalMinutes = parseAstroTimeToMinutes(time12h);
  if (totalMinutes === null) {
    return time12h;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function getSunProgress(
  localtime: string,
  sunrise: string,
  sunset: string
): number {
  const timePart = localtime.split(' ')[1];
  if (!timePart) return 0;

  const [currH, currM] = timePart.split(':').map(Number);
  const currentMinutes = currH * 60 + currM;
  const sunriseMinutes = parseAstroTimeToMinutes(sunrise);
  const sunsetMinutes = parseAstroTimeToMinutes(sunset);

  if (
    sunriseMinutes === null ||
    sunsetMinutes === null ||
    sunsetMinutes <= sunriseMinutes
  ) {
    return 0;
  }

  if (currentMinutes <= sunriseMinutes) return 0;
  if (currentMinutes >= sunsetMinutes) return 1;

  return (currentMinutes - sunriseMinutes) / (sunsetMinutes - sunriseMinutes);
}

export function translateMoonPhase(phase: string): string {
  const map: Record<string, string> = {
    'New Moon': 'Lua Nova',
    'Waxing Crescent': 'Lua Crescente',
    'First Quarter': 'Quarto Crescente',
    'Waxing Gibbous': 'Gibosa Crescente',
    'Full Moon': 'Lua Cheia',
    'Waning Gibbous': 'Gibosa Minguante',
    'Last Quarter': 'Quarto Minguante',
    'Waning Crescent': 'Lua Minguante',
  };

  return map[phase] || phase;
}

export function translateWindDirection(dir: string): string {
  const map: Record<string, string> = {
    N: 'Norte',
    NNE: 'Nor-nordeste',
    NE: 'Nordeste',
    ENE: 'Lés-nordeste',
    E: 'Leste',
    ESE: 'Lés-sudeste',
    SE: 'Sudeste',
    SSE: 'Sul-sudeste',
    S: 'Sul',
    SSW: 'Sul-sudoeste',
    SW: 'Sudoeste',
    WSW: 'Oés-sudoeste',
    W: 'Oeste',
    WNW: 'Oés-noroeste',
    NW: 'Noroeste',
    NNW: 'Nor-noroeste',
  };

  return map[dir] || dir;
}

export interface UvLevelInfo {
  label: string;
  advice: string;
  badgeClass: string;
  barColor: string;
}

export function getUvInfo(uv: number): UvLevelInfo {
  if (uv <= 2) {
    return {
      label: 'Baixo',
      advice: 'Proteção mínima necessária.',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
      barColor: 'bg-emerald-400',
    };
  }
  if (uv <= 5) {
    return {
      label: 'Moderado',
      advice: 'Use óculos de sol e protetor solar.',
      badgeClass: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30',
      barColor: 'bg-yellow-400',
    };
  }
  if (uv <= 7) {
    return {
      label: 'Alto',
      advice: 'Reduza exposição ao sol entre 10h e 16h.',
      badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/30',
      barColor: 'bg-orange-400',
    };
  }
  if (uv <= 10) {
    return {
      label: 'Muito Alto',
      advice: 'Proteção reforçada e sombra recomendadas.',
      badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
      barColor: 'bg-rose-500',
    };
  }
  return {
    label: 'Extremo',
    advice: 'Evite exposição direta ao sol.',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
    barColor: 'bg-purple-500',
  };
}

export interface AqiLevelInfo {
  label: string;
  description: string;
  badgeClass: string;
  indicatorPercent: number;
}

export function getAqiInfo(usEpaIndex: number): AqiLevelInfo {
  switch (usEpaIndex) {
    case 1:
      return {
        label: 'Boa',
        description: 'Qualidade do ar satisfatória com risco mínimo.',
        badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
        indicatorPercent: 12,
      };
    case 2:
      return {
        label: 'Moderada',
        description: 'Aceitável, mas pessoas muito sensíveis podem sentir leve desconforto.',
        badgeClass: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30',
        indicatorPercent: 32,
      };
    case 3:
      return {
        label: 'Sensível',
        description: 'Grupos sensíveis podem apresentar efeitos respiratórios.',
        badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/30',
        indicatorPercent: 52,
      };
    case 4:
      return {
        label: 'Insalubre',
        description: 'Todos podem sentir efeitos; reduza atividades intensas ao ar livre.',
        badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
        indicatorPercent: 72,
      };
    case 5:
      return {
        label: 'Muito Insalubre',
        description: 'Alerta de saúde: evite esforço físico prolongado fora de casa.',
        badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
        indicatorPercent: 88,
      };
    default:
      return {
        label: 'Perigosa',
        description: 'Condição crítica de poluição do ar. Permaneça em locais fechados.',
        badgeClass: 'bg-red-700/40 text-red-100 border-red-400/40',
        indicatorPercent: 98,
      };
  }
}

export function getWeatherBackgroundClass(
  conditionCode?: number,
  isDay?: number
): string {
  if (conditionCode === undefined || isDay === undefined) {
    return 'from-slate-950 via-blue-950 to-slate-900';
  }

  // Thunderstorms
  if ([1087, 1273, 1276, 1279, 1282].includes(conditionCode)) {
    return 'from-slate-950 via-indigo-950 to-slate-900';
  }

  // Snow / Ice
  if (
    [
      1066, 1069, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255,
      1258, 1261, 1264,
    ].includes(conditionCode)
  ) {
    return isDay
      ? 'from-slate-700 via-sky-800 to-slate-800'
      : 'from-slate-950 via-slate-800 to-indigo-950';
  }

  // Rain / Drizzle
  if (
    [
      1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195,
      1198, 1201, 1204, 1207, 1240, 1243, 1246, 1249, 1252,
    ].includes(conditionCode)
  ) {
    return isDay
      ? 'from-slate-800 via-sky-900 to-slate-900'
      : 'from-slate-950 via-slate-900 to-sky-950';
  }

  // Fog / Mist
  if ([1030, 1135, 1147].includes(conditionCode)) {
    return isDay
      ? 'from-slate-700 via-slate-600 to-slate-800'
      : 'from-slate-950 via-slate-800 to-slate-900';
  }

  // Cloudy / Overcast
  if ([1006, 1009].includes(conditionCode)) {
    return isDay
      ? 'from-slate-700 via-blue-900 to-slate-800'
      : 'from-slate-950 via-slate-900 to-indigo-950';
  }

  // Partly Cloudy
  if (conditionCode === 1003) {
    return isDay
      ? 'from-sky-700 via-blue-800 to-indigo-900'
      : 'from-slate-950 via-indigo-950 to-blue-950';
  }

  // Clear / Sunny (1000)
  return isDay
    ? 'from-sky-600 via-blue-700 to-indigo-800'
    : 'from-slate-950 via-indigo-950 to-slate-900';
}

export function buildCityId(location: Pick<WeatherLocation, 'name' | 'region' | 'country'>): string {
  return `${location.name}|${location.region}|${location.country}`.toLowerCase();
}
