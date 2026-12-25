import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  LuGlobe,
  LuLoader2,
  LuLocateFixed,
  LuMapPin,
  LuSearch,
  LuX,
} from 'react-icons/lu';
import { useDebounce } from '../hooks/useDebounce';
import { searchLocations } from '../services/weatherApi';
import { SearchLocation } from '../types/weather';

interface SearchBarProps {
  onSelectLocation: (location: SearchLocation) => void;
  onDirectSearch: (query: string) => void;
  onUseCurrentLocation: () => void;
  isLocating: boolean;
  isLoadingWeather: boolean;
}

export function SearchBar({
  onSelectLocation,
  onDirectSearch,
  onUseCurrentLocation,
  isLocating,
  isLoadingWeather,
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<SearchLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searchError, setSearchError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipNextFetchRef = useRef(false);

  const debouncedQuery = useDebounce(inputValue, 260);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setSearchError(null);

    searchLocations(trimmed, controller.signal)
      .then((results) => {
        setSuggestions(results);
        setActiveIndex(-1);
        setIsOpen(true);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setSuggestions([]);
        setSearchError(
          error instanceof Error
            ? error.message
            : 'Erro ao buscar sugestões de cidades.'
        );
        setIsOpen(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  const handleSelectSuggestion = (location: SearchLocation) => {
    skipNextFetchRef.current = true;
    setInputValue(
      location.region
        ? `${location.name}, ${location.region} - ${location.country}`
        : `${location.name}, ${location.country}`
    );
    setIsOpen(false);
    setActiveIndex(-1);
    setSuggestions([]);
    onSelectLocation(location);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelectSuggestion(suggestions[activeIndex]);
      return;
    }

    if (isOpen && suggestions.length > 0 && activeIndex === -1) {
      // If the user typed a city name and pressed Enter while suggestions are visible,
      // pick the top exact/best match from WeatherAPI search for accurate resolution.
      handleSelectSuggestion(suggestions[0]);
      return;
    }

    setIsOpen(false);
    onDirectSearch(trimmed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const handleClear = () => {
    setInputValue('');
    setSuggestions([]);
    setSearchError(null);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const isPendingDebounce =
    inputValue.trim().length >= 2 &&
    inputValue.trim() !== debouncedQuery.trim();

  const showDropdown =
    isOpen &&
    inputValue.trim().length >= 2 &&
    (isSearching ||
      isPendingDebounce ||
      suggestions.length > 0 ||
      searchError !== null ||
      debouncedQuery.trim().length >= 2);

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-white/60">
            {isSearching ? (
              <LuLoader2 className="h-5 w-5 animate-spin text-sky-300" />
            ) : (
              <LuSearch className="h-5 w-5" />
            )}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (e.target.value.trim().length >= 2) {
                setIsOpen(true);
              } else {
                setIsOpen(false);
              }
            }}
            onFocus={() => {
              if (inputValue.trim().length >= 2 && (suggestions.length > 0 || searchError)) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder="Pesquisar cidade, estado ou país (ex: São Paulo, Lisboa, Tokyo)..."
            aria-label="Pesquisar cidade"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            aria-controls="city-search-results"
            role="combobox"
            autoComplete="off"
            className="w-full h-12 pl-12 pr-11 rounded-2xl bg-white/10 hover:bg-white/15 focus:bg-white/15 border border-white/15 focus:border-sky-300/60 text-white placeholder:text-white/50 text-sm sm:text-base outline-none backdrop-blur-md transition shadow-lg shadow-black/10"
          />

          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Limpar pesquisa"
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-white/55 hover:text-white transition"
            >
              <LuX className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoadingWeather}
            className="flex-1 sm:flex-none h-12 px-5 rounded-2xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-sky-950/30"
          >
            <LuSearch className="h-4 w-4" />
            <span>Buscar</span>
          </button>

          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating || isLoadingWeather}
            title="Usar minha localização atual"
            aria-label="Usar minha localização atual"
            className="h-12 px-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-[0.98] disabled:opacity-50 border border-white/15 text-white text-sm font-medium flex items-center justify-center gap-2 backdrop-blur-md transition"
          >
            {isLocating ? (
              <LuLoader2 className="h-4 w-4 animate-spin text-sky-300" />
            ) : (
              <LuLocateFixed className="h-4 w-4 text-sky-300" />
            )}
            <span className="hidden md:inline">Localização</span>
          </button>
        </div>
      </form>

      {showDropdown && (
        <div
          id="city-search-results"
          role="listbox"
          className="absolute left-0 right-0 mt-2 z-50 rounded-2xl bg-slate-900/95 border border-white/15 backdrop-blur-xl shadow-2xl shadow-black/40 overflow-hidden"
        >
          {(isSearching || isPendingDebounce) && suggestions.length === 0 && (
            <div className="flex items-center gap-2.5 px-4 py-3.5 text-sm text-white/70">
              <LuLoader2 className="h-4 w-4 animate-spin text-sky-400" />
              <span>Buscando cidades correspondentes...</span>
            </div>
          )}

          {searchError && !isPendingDebounce && (
            <div className="px-4 py-3.5 text-sm text-rose-300">
              {searchError}
            </div>
          )}

          {!isSearching &&
            !isPendingDebounce &&
            !searchError &&
            suggestions.length === 0 && (
              <div className="px-4 py-4 text-sm text-white/60 text-center">
                Nenhuma cidade encontrada para &ldquo;{debouncedQuery.trim()}&rdquo;.
              </div>
            )}

          {suggestions.length > 0 && (
            <ul className="divide-y divide-white/10 max-h-80 overflow-y-auto custom-scrollbar">
              {suggestions.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={`${item.id}-${item.lat}-${item.lon}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(item);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition ${
                        isActive ? 'bg-sky-500/20' : 'hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            isActive
                              ? 'bg-sky-400/20 border-sky-300/40 text-sky-200'
                              : 'bg-white/5 border-white/10 text-sky-300'
                          }`}
                        >
                          <LuMapPin className="h-4 w-4" />
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-white truncate">
                              {item.name}
                            </span>
                            {item.region && item.region !== item.name && (
                              <span className="text-xs text-white/60 truncate">
                                {item.region}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-white/45 mt-0.5 tabular-nums">
                            Lat {item.lat.toFixed(2)}°, Lon {item.lon.toFixed(2)}°
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/10 text-sky-100">
                        <LuGlobe className="h-3.5 w-3.5 text-sky-300" />
                        <span>{item.country}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {suggestions.length > 0 && (
            <div className="px-4 py-2 bg-white/5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/45">
              <span>Use ↑ ↓ para navegar e Enter para selecionar</span>
              <span>{suggestions.length} resultado{suggestions.length > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
