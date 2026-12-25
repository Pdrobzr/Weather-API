import { useCallback, useRef, useState } from 'react';
import {
  LuAlertCircle,
  LuCloudSun,
  LuCompass,
  LuGlobe,
  LuLocateFixed,
  LuX,
} from 'react-icons/lu';
import { AirQualityCard } from './components/AirQualityCard';
import { AstronomyCard } from './components/AstronomyCard';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { DailyForecast } from './components/DailyForecast';
import { HourlyForecast } from './components/HourlyForecast';
import { SavedCitiesBar } from './components/SavedCitiesBar';
import { SearchBar } from './components/SearchBar';
import { WeatherAlerts } from './components/WeatherAlerts';
import { WeatherBackground } from './components/WeatherBackground';
import { WeatherDetailsGrid } from './components/WeatherDetailsGrid';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { useLocalStorage } from './hooks/useLocalStorage';
import { fetchWeatherForecast } from './services/weatherApi';
import {
  SavedCity,
  SearchLocation,
  TemperatureUnit,
  WeatherForecastResponse,
} from './types/weather';
import { buildCityId } from './utils/weatherFormatters';

const FEATURED_CITIES: SavedCity[] = [
  {
    id: 'sao paulo|sao paulo|brazil',
    name: 'São Paulo',
    region: 'São Paulo',
    country: 'Brasil',
    query: '-23.5505,-46.6333',
  },
  {
    id: 'rio de janeiro|rio de janeiro|brazil',
    name: 'Rio de Janeiro',
    region: 'Rio de Janeiro',
    country: 'Brasil',
    query: '-22.9068,-43.1729',
  },
  {
    id: 'lisbon|lisboa|portugal',
    name: 'Lisboa',
    region: 'Lisboa',
    country: 'Portugal',
    query: '38.7223,-9.1393',
  },
  {
    id: 'tokyo|tokyo|japan',
    name: 'Tóquio',
    region: 'Tokyo',
    country: 'Japão',
    query: '35.6762,139.6503',
  },
  {
    id: 'london|city of london, greater london|united kingdom',
    name: 'Londres',
    region: 'Greater London',
    country: 'Reino Unido',
    query: '51.5072,-0.1276',
  },
  {
    id: 'new york|new york|united states of america',
    name: 'Nova York',
    region: 'New York',
    country: 'Estados Unidos',
    query: '40.7128,-74.006',
  },
];

function App() {
  const [unit, setUnit] = useLocalStorage<TemperatureUnit>(
    'weather-app:unit',
    'c'
  );
  const [favorites, setFavorites] = useLocalStorage<SavedCity[]>(
    'weather-app:favorites',
    []
  );
  const [recents, setRecents] = useLocalStorage<SavedCity[]>(
    'weather-app:recents',
    []
  );

  const [weather, setWeather] = useState<WeatherForecastResponse | null>(null);
  const [activeQuery, setActiveQuery] = useState<string>('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requestControllerRef = useRef<AbortController | null>(null);

  const loadWeather = useCallback(
    async (query: string, options?: { isRefresh?: boolean }) => {
      requestControllerRef.current?.abort();
      const controller = new AbortController();
      requestControllerRef.current = controller;

      setErrorMessage(null);
      if (options?.isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const data = await fetchWeatherForecast(query, 7, controller.signal);
        setWeather(data);
        setActiveQuery(query);
        setSelectedDayIndex(0);

        const savedEntry: SavedCity = {
          id: buildCityId(data.location),
          name: data.location.name,
          region: data.location.region,
          country: data.location.country,
          query: `${data.location.lat},${data.location.lon}`,
        };

        setRecents((prev) => {
          const withoutCurrent = prev.filter((item) => item.id !== savedEntry.id);
          return [savedEntry, ...withoutCurrent].slice(0, 6);
        });
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Erro inesperado ao buscar dados do clima.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [setRecents]
  );

  const handleSelectSearchLocation = (location: SearchLocation) => {
    void loadWeather(`${location.lat},${location.lon}`);
  };

  const handleDirectSearch = (query: string) => {
    void loadWeather(query);
  };

  const handleSelectSavedCity = (city: SavedCity) => {
    void loadWeather(city.query);
  };

  const handleUseCurrentLocation = () => {
    setErrorMessage(null);
    setIsLocating(true);

    if (!navigator.geolocation) {
      setIsLocating(false);
      void loadWeather('auto:ip');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setIsLocating(false);
        void loadWeather(`${latitude.toFixed(4)},${longitude.toFixed(4)}`);
      },
      () => {
        // Fallback to WeatherAPI IP-based auto-location if GPS permission is denied
        setIsLocating(false);
        void loadWeather('auto:ip');
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  };

  const activeCityId = weather ? buildCityId(weather.location) : undefined;
  const isFavorite = Boolean(
    activeCityId && favorites.some((city) => city.id === activeCityId)
  );

  const handleToggleFavorite = () => {
    if (!weather || !activeCityId) return;

    if (isFavorite) {
      setFavorites((prev) => prev.filter((city) => city.id !== activeCityId));
    } else {
      const entry: SavedCity = {
        id: activeCityId,
        name: weather.location.name,
        region: weather.location.region,
        country: weather.location.country,
        query: `${weather.location.lat},${weather.location.lon}`,
      };
      setFavorites((prev) => [entry, ...prev].slice(0, 8));
    }
  };

  const handleRefresh = () => {
    if (!activeQuery) return;
    void loadWeather(activeQuery, { isRefresh: true });
  };

  const handleClose = () => {
    requestControllerRef.current?.abort();
    setWeather(null);
    setActiveQuery('');
    setSelectedDayIndex(0);
    setErrorMessage(null);
  };

  const forecastDays = weather?.forecast.forecastday ?? [];
  const selectedDay = forecastDays[selectedDayIndex] ?? forecastDays[0];

  return (
    <div className="relative min-h-screen text-white">
      <WeatherBackground
        conditionCode={weather?.current.condition.code}
        isDay={weather?.current.is_day}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-3 text-left group"
          >
            <span className="h-11 w-11 rounded-2xl bg-sky-400/20 border border-sky-300/35 flex items-center justify-center text-sky-200 shadow-lg shadow-sky-950/30 group-hover:scale-105 transition">
              <LuCloudSun className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-none">
                Clima Agora
              </h1>
              <p className="text-xs text-white/60 mt-0.5">
                Previsão em tempo real · WeatherAPI
              </p>
            </div>
          </button>

          {/* Temperature & Unit Toggle */}
          <div
            role="group"
            aria-label="Unidade de medida"
            className="inline-flex rounded-xl bg-white/10 border border-white/15 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setUnit('c')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                unit === 'c'
                  ? 'bg-sky-400 text-slate-950 shadow'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => setUnit('f')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                unit === 'f'
                  ? 'bg-sky-400 text-slate-950 shadow'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>
        </header>

        {/* Search & Saved Cities */}
        <div className="space-y-3">
          <SearchBar
            onSelectLocation={handleSelectSearchLocation}
            onDirectSearch={handleDirectSearch}
            onUseCurrentLocation={handleUseCurrentLocation}
            isLocating={isLocating}
            isLoadingWeather={isLoading}
          />

          <SavedCitiesBar
            favorites={favorites}
            recents={recents}
            activeCityId={activeCityId}
            onSelectCity={handleSelectSavedCity}
            onRemoveFavorite={(id) =>
              setFavorites((prev) => prev.filter((c) => c.id !== id))
            }
            onRemoveRecent={(id) =>
              setRecents((prev) => prev.filter((c) => c.id !== id))
            }
          />
        </div>

        {/* Inline Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/20 border border-rose-400/40 backdrop-blur-md px-4 py-3.5 flex items-center justify-between gap-3 text-sm text-rose-100"
          >
            <div className="flex items-center gap-2.5">
              <LuAlertCircle className="h-5 w-5 text-rose-300 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Fechar aviso de erro"
              className="text-rose-200 hover:text-white transition"
            >
              <LuX className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Content */}
        <main>
          {isLoading ? (
            <WeatherSkeleton />
          ) : weather ? (
            <div className="space-y-5">
              <WeatherAlerts alerts={weather.alerts?.alert} />

              <CurrentWeatherHero
                location={weather.location}
                current={weather.current}
                today={forecastDays[0]?.day}
                unit={unit}
                isFavorite={isFavorite}
                isRefreshing={isRefreshing}
                onToggleFavorite={handleToggleFavorite}
                onRefresh={handleRefresh}
                onClose={handleClose}
              />

              <HourlyForecast
                forecastDays={forecastDays}
                selectedDayIndex={selectedDayIndex}
                localTime={weather.location.localtime}
                unit={unit}
              />

              <DailyForecast
                forecastDays={forecastDays}
                selectedDayIndex={selectedDayIndex}
                onSelectDay={setSelectedDayIndex}
                unit={unit}
              />

              <WeatherDetailsGrid current={weather.current} unit={unit} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AirQualityCard airQuality={weather.current.air_quality} />
                <AstronomyCard
                  astro={selectedDay?.astro}
                  localTime={weather.location.localtime}
                  isToday={selectedDayIndex === 0}
                />
              </div>
            </div>
          ) : (
            /* Empty / Welcome State */
            <section className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl p-8 sm:p-10 text-center shadow-2xl shadow-black/20">
              <div className="mx-auto h-16 w-16 rounded-3xl bg-sky-400/20 border border-sky-300/30 flex items-center justify-center text-sky-200 mb-5">
                <LuCompass className="h-8 w-8" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Consulte o clima em qualquer lugar do mundo
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-white/70 max-w-xl mx-auto">
                Digite o nome de uma cidade acima para ver sugestões com estado
                e país em tempo real, previsão por hora, próximos dias,
                qualidade do ar, índice UV e astronomia.
              </p>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isLocating}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-slate-950 font-semibold text-sm transition shadow-lg shadow-sky-950/30 disabled:opacity-50"
                >
                  <LuLocateFixed className="h-4 w-4" />
                  <span>Usar minha localização atual</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/55 mb-3.5">
                  Cidades em destaque
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  {FEATURED_CITIES.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleSelectSavedCity(city)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-black/20 hover:bg-white/15 border border-white/10 hover:border-sky-300/40 text-xs sm:text-sm text-white/85 hover:text-white transition"
                    >
                      <LuGlobe className="h-3.5 w-3.5 text-sky-300" />
                      <span className="font-medium">{city.name}</span>
                      <span className="text-white/50">· {city.country}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Footer */}
        <footer className="pt-2 pb-4 text-center text-xs text-white/45">
          Dados meteorológicos fornecidos por{' '}
          <a
            href="https://www.weatherapi.com/"
            target="_blank"
            rel="noreferrer"
            className="text-sky-300/80 hover:text-sky-200 underline underline-offset-2"
          >
            WeatherAPI.com
          </a>
        </footer>
      </div>
    </div>
  );
}

export default App;
