import { LuClock, LuStar, LuX } from 'react-icons/lu';
import { SavedCity } from '../types/weather';

interface SavedCitiesBarProps {
  favorites: SavedCity[];
  recents: SavedCity[];
  activeCityId?: string;
  onSelectCity: (city: SavedCity) => void;
  onRemoveFavorite: (cityId: string) => void;
  onRemoveRecent: (cityId: string) => void;
}

export function SavedCitiesBar({
  favorites,
  recents,
  activeCityId,
  onSelectCity,
  onRemoveFavorite,
  onRemoveRecent,
}: SavedCitiesBarProps) {
  const favoriteIds = new Set(favorites.map((c) => c.id));
  const filteredRecents = recents.filter((c) => !favoriteIds.has(c.id));

  if (favorites.length === 0 && filteredRecents.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {favorites.map((city) => {
        const isActive = city.id === activeCityId;
        return (
          <div
            key={`fav-${city.id}`}
            className={`group inline-flex items-center rounded-full border text-xs backdrop-blur-md transition ${
              isActive
                ? 'bg-amber-400/20 border-amber-300/50 text-amber-100'
                : 'bg-white/10 hover:bg-white/15 border-white/15 text-white/85'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectCity(city)}
              className="flex items-center gap-1.5 pl-3 pr-2 py-1.5"
            >
              <LuStar className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
              <span className="font-medium">{city.name}</span>
              <span className="text-white/55 hidden sm:inline">· {city.country}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemoveFavorite(city.id)}
              aria-label={`Remover ${city.name} dos favoritos`}
              className="pr-2.5 pl-0.5 py-1.5 text-white/45 hover:text-white transition"
            >
              <LuX className="h-3 w-3" />
            </button>
          </div>
        );
      })}

      {filteredRecents.map((city) => {
        const isActive = city.id === activeCityId;
        return (
          <div
            key={`rec-${city.id}`}
            className={`group inline-flex items-center rounded-full border text-xs backdrop-blur-md transition ${
              isActive
                ? 'bg-sky-400/20 border-sky-300/50 text-sky-100'
                : 'bg-white/5 hover:bg-white/15 border-white/10 text-white/75'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectCity(city)}
              className="flex items-center gap-1.5 pl-3 pr-2 py-1.5"
            >
              <LuClock className="h-3.5 w-3.5 text-white/50 shrink-0" />
              <span className="font-medium">{city.name}</span>
              <span className="text-white/50 hidden sm:inline">· {city.country}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemoveRecent(city.id)}
              aria-label={`Remover ${city.name} das buscas recentes`}
              className="pr-2.5 pl-0.5 py-1.5 text-white/40 hover:text-white transition"
            >
              <LuX className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
