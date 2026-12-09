"use client";

import { MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Local } from "@/lib/data/schema";
import {
  CATEGORIES,
  getCategoryToken,
  type CategoryId,
} from "@/lib/theme/categories";

export interface SearchAndFiltersProps {
  query: string;
  onQueryChange: (nextQuery: string) => void;
  selectedCategories: ReadonlySet<CategoryId>;
  onToggleCategory: (categoryId: CategoryId) => void;
  suggestions?: readonly Local[];
  onSelectSuggestion?: (place: Local) => void;
}

export function SearchAndFilters({
  query,
  onQueryChange,
  selectedCategories,
  onToggleCategory,
  suggestions,
  onSelectSuggestion,
}: SearchAndFiltersProps) {
  const searchInputId = useId();
  const searchRowRef = useRef<HTMLDivElement | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);

  const hasQuery = query.trim().length > 0;
  const showSuggestions = Boolean(suggestions) && hasQuery && isDropdownOpen;

  useEffect(() => {
    if (!showSuggestions) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        searchRowRef.current &&
        !searchRowRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [showSuggestions]);

  return (
    <div
      role="search"
      aria-label="Busca e filtros de locais"
      className="pointer-events-none relative z-30 flex w-full shrink-0 flex-col gap-2"
    >
      {/* Top-left search bar alone in its row */}
      <div
        ref={searchRowRef}
        data-testid="search-bar-row"
        className="pointer-events-auto relative w-full"
      >
        <div className="relative flex min-h-11 items-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-mint shadow-md transition-shadow focus-within:shadow-lg focus-within:ring-2 focus-within:ring-tv-coral">
          <label htmlFor={searchInputId} className="sr-only">
            Buscar locais por nome
          </label>
          <Search
            className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-tv-purple-dark"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={query}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(event) => {
              setIsDropdownOpen(true);
              onQueryChange(event.target.value);
            }}
            placeholder="Buscar local por nome..."
            autoComplete="off"
            className="min-h-11 w-full bg-transparent px-2.5 py-2 text-sm font-medium text-tv-purple-deep placeholder:text-tv-purple-mid focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                setIsDropdownOpen(false);
              }}
              aria-label="Limpar busca"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-r-full text-tv-purple-dark transition-colors hover:bg-tv-cream-butter hover:text-tv-purple-deep"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {showSuggestions ? (
          <div
            data-testid="search-suggestions-dropdown"
            className="absolute top-full right-0 left-0 z-40 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-mint py-1.5 shadow-xl"
          >
            {suggestions && suggestions.length > 0 ? (
              <ul aria-label="Resultados da busca" className="divide-y divide-tv-lavender/40">
                {suggestions.map((place) => {
                  const category = getCategoryToken(place.categoria);
                  const CategoryIcon = category.icon;
                  return (
                    <li key={place.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          onSelectSuggestion?.(place);
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-tv-cream-butter"
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-tv-purple-deep/20 shadow-xs"
                          style={{
                            backgroundColor: category.markerBg,
                            color: category.markerIconColor,
                          }}
                        >
                          <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-tv-purple-deep">
                            {place.nome}
                          </span>
                          <span className="flex items-center gap-1 truncate text-xs font-medium text-tv-purple-dark">
                            <MapPin className="h-3 w-3 shrink-0 text-tv-coral" aria-hidden="true" />
                            <span className="truncate">
                              {place.distrito} · {category.label}
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-4 py-3 text-center text-xs font-semibold text-tv-purple-dark">
                Nenhum local encontrado para &ldquo;{query.trim()}&rdquo;.
              </p>
            )}
          </div>
        ) : null}
      </div>

      {/* Category filter chips (below search on mobile, beside search on desktop with hidden scrollbar) */}
      <div className="pointer-events-none flex items-center gap-2 md:fixed md:top-4 md:left-[calc(clamp(340px,32vw,420px)+2rem)] md:right-[23rem] md:z-30">
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="no-scrollbar pointer-events-auto flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto pb-1.5"
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategories.has(category.id);
            const CategoryIcon = category.icon;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onToggleCategory(category.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isSelected
                    ? "border-tv-purple-deep bg-tv-purple-deep text-tv-cream-mint shadow-md hover:bg-tv-purple-dark"
                    : "border-tv-lavender bg-tv-cream-mint text-tv-purple-deep shadow-xs hover:border-tv-purple-deep hover:bg-tv-cream-butter"
                }`}
              >
                <CategoryIcon
                  className={`h-4 w-4 shrink-0 ${
                    isSelected ? "text-tv-amber" : "text-tv-purple-dark"
                  }`}
                  aria-hidden="true"
                />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
