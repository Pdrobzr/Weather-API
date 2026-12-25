import { getWeatherBackgroundClass } from '../utils/weatherFormatters';

interface WeatherBackgroundProps {
  conditionCode?: number;
  isDay?: number;
}

type WeatherMood =
  | 'default'
  | 'clear-day'
  | 'clear-night'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog';

function getWeatherMood(conditionCode?: number, isDay?: number): WeatherMood {
  if (conditionCode === undefined || isDay === undefined) {
    return 'default';
  }

  if ([1087, 1273, 1276, 1279, 1282].includes(conditionCode)) {
    return 'storm';
  }

  if (
    [
      1066, 1069, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255,
      1258, 1261, 1264,
    ].includes(conditionCode)
  ) {
    return 'snow';
  }

  if (
    [
      1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195,
      1198, 1201, 1204, 1207, 1240, 1243, 1246, 1249, 1252,
    ].includes(conditionCode)
  ) {
    return 'rain';
  }

  if ([1030, 1135, 1147].includes(conditionCode)) {
    return 'fog';
  }

  if ([1003, 1006, 1009].includes(conditionCode)) {
    return 'cloudy';
  }

  return isDay ? 'clear-day' : 'clear-night';
}

const STARS = [
  { top: '8%', left: '12%', size: 2, delay: '0s' },
  { top: '14%', left: '28%', size: 2.5, delay: '1.2s' },
  { top: '9%', left: '46%', size: 2, delay: '2.1s' },
  { top: '18%', left: '64%', size: 3, delay: '0.6s' },
  { top: '11%', left: '82%', size: 2, delay: '1.7s' },
  { top: '26%', left: '18%', size: 2, delay: '2.8s' },
  { top: '23%', left: '74%', size: 2.5, delay: '0.9s' },
  { top: '32%', left: '90%', size: 2, delay: '2.4s' },
  { top: '38%', left: '8%', size: 2.5, delay: '1.5s' },
  { top: '42%', left: '54%', size: 2, delay: '3.1s' },
  { top: '29%', left: '39%', size: 2, delay: '0.3s' },
  { top: '16%', left: '92%', size: 2.5, delay: '2.6s' },
];

const RAIN_DROPS = Array.from({ length: 24 }, (_, idx) => ({
  left: `${(idx * 4.3 + 2) % 100}%`,
  delay: `${(idx * 0.23) % 2.4}s`,
  duration: `${1.1 + (idx % 4) * 0.22}s`,
  opacity: 0.14 + (idx % 3) * 0.06,
}));

const SNOW_FLAKES = Array.from({ length: 20 }, (_, idx) => ({
  left: `${(idx * 5.2 + 3) % 100}%`,
  size: 4 + (idx % 3) * 2,
  delay: `${(idx * 0.45) % 5}s`,
  duration: `${6 + (idx % 4) * 1.8}s`,
}));

export function WeatherBackground({
  conditionCode,
  isDay,
}: WeatherBackgroundProps) {
  const baseGradient = getWeatherBackgroundClass(conditionCode, isDay);
  const mood = getWeatherMood(conditionCode, isDay);

  const orbColors: Record<
    WeatherMood,
    { first: string; second: string; third: string }
  > = {
    default: {
      first: 'bg-sky-400/25',
      second: 'bg-indigo-500/25',
      third: 'bg-cyan-300/20',
    },
    'clear-day': {
      first: 'bg-amber-300/35',
      second: 'bg-sky-300/25',
      third: 'bg-cyan-200/20',
    },
    'clear-night': {
      first: 'bg-indigo-400/25',
      second: 'bg-violet-500/20',
      third: 'bg-sky-400/15',
    },
    cloudy: {
      first: isDay ? 'bg-sky-300/25' : 'bg-indigo-400/20',
      second: 'bg-slate-300/15',
      third: 'bg-blue-400/20',
    },
    rain: {
      first: 'bg-cyan-400/20',
      second: 'bg-blue-500/20',
      third: 'bg-slate-400/15',
    },
    storm: {
      first: 'bg-violet-500/25',
      second: 'bg-sky-500/20',
      third: 'bg-indigo-400/20',
    },
    snow: {
      first: 'bg-sky-200/30',
      second: 'bg-cyan-200/20',
      third: 'bg-indigo-300/20',
    },
    fog: {
      first: 'bg-slate-200/20',
      second: 'bg-sky-200/15',
      third: 'bg-slate-300/15',
    },
  };

  const orbs = orbColors[mood];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Primary sky gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${baseGradient} transition-colors duration-1000`}
      />

      {/* Ambient mesh light orbs */}
      <div
        className={`weather-orb-1 absolute -top-28 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-1000 ${orbs.first}`}
      />
      <div
        className={`weather-orb-2 absolute top-1/3 -left-32 h-[30rem] w-[30rem] rounded-full blur-3xl transition-colors duration-1000 ${orbs.second}`}
      />
      <div
        className={`weather-orb-3 absolute -bottom-32 right-1/4 h-[26rem] w-[26rem] rounded-full blur-3xl transition-colors duration-1000 ${orbs.third}`}
      />

      {/* Subtle atmospheric radial sheen */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(255,255,255,0.10) 0%, transparent 45%), radial-gradient(circle at 80% 85%, rgba(56,189,248,0.10) 0%, transparent 50%)',
        }}
      />

      {/* Fine subtle dot texture for depth */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.75) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Warm sun rays glow on clear day */}
      {mood === 'clear-day' && (
        <div
          className="absolute -top-24 right-8 h-96 w-96 rounded-full opacity-55 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(251,191,36,0.22) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Soft twinkling stars on night or default welcome sky */}
      {(mood === 'clear-night' ||
        mood === 'default' ||
        (mood === 'cloudy' && isDay === 0)) && (
        <div className="absolute inset-0">
          {STARS.map((star, idx) => (
            <span
              key={idx}
              className="weather-star absolute rounded-full bg-white"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Soft drifting cloud wisps on cloudy / fog / clear-day */}
      {(mood === 'cloudy' || mood === 'fog' || mood === 'clear-day') && (
        <div className="absolute inset-0 opacity-35">
          <div className="weather-cloud-1 absolute top-20 left-[8%] h-28 w-72 rounded-full bg-white/15 blur-2xl" />
          <div className="weather-cloud-2 absolute top-44 right-[10%] h-32 w-80 rounded-full bg-white/15 blur-3xl" />
        </div>
      )}

      {/* Subtle animated rain streaks */}
      {(mood === 'rain' || mood === 'storm') && (
        <div className="absolute inset-0">
          {RAIN_DROPS.map((drop, idx) => (
            <span
              key={idx}
              className="weather-rain-drop absolute -top-16 w-[1.5px] h-16 rounded-full bg-gradient-to-b from-transparent via-sky-200 to-white/70"
              style={{
                left: drop.left,
                opacity: drop.opacity,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle animated snowfall */}
      {mood === 'snow' && (
        <div className="absolute inset-0">
          {SNOW_FLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="weather-snow-flake absolute -top-6 rounded-full bg-white/65 blur-[0.5px]"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Soft bottom vignette so glass cards stay legible */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/15 via-transparent to-slate-950/45" />
    </div>
  );
}
