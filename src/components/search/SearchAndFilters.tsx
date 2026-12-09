"use client";

import { Search, Shield, X } from "lucide-react";
import { useId } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/theme/categories";

export interface SearchAndFiltersProps {
  query: string;
  onQueryChange: (nextQuery: string) => void;
  selectedCategories: ReadonlySet<CategoryId>;
  onToggleCategory: (categoryId: CategoryId) => void;
  onOpenSelfDefense?: () => void;
}

export function SearchAndFilters({
  query,
  onQueryChange,
  selectedCategories,
  onToggleCategory,
  onOpenSelfDefense,
}: SearchAndFiltersProps) {
  const searchInputId = useId();

  return (
    <div
      role="search"
      aria-label="Busca e filtros de locais"
      className="pointer-events-none relative z-30 flex w-full shrink-0 flex-col gap-2"
    >
      {/* Top-left search bar alone in its row */}
      <div data-testid="search-bar-row" className="pointer-events-auto w-full">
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
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar local por nome..."
            autoComplete="off"
            className="min-h-11 w-full bg-transparent px-2.5 py-2 text-sm font-medium text-tv-purple-deep placeholder:text-tv-purple-mid focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Limpar busca"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-r-full text-tv-purple-dark transition-colors hover:bg-tv-cream-butter hover:text-tv-purple-deep"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Category filter chips (below search on mobile, beside search on desktop with hidden scrollbar) */}
      <div className="pointer-events-none flex items-center gap-2 md:fixed md:top-4 md:left-[calc(clamp(340px,32vw,420px)+2rem)] md:right-52 md:z-30">
        <button
          type="button"
          data-testid="self-defense-button"
          onClick={onOpenSelfDefense}
          className="pointer-events-auto mb-1.5 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 border-tv-purple-deep bg-tv-purple-deep px-3.5 py-1.5 text-xs font-bold text-tv-cream-mint shadow-md transition-colors hover:bg-tv-purple-dark"
        >
          <Shield className="h-4 w-4 shrink-0 text-tv-amber" aria-hidden="true" />
          <span>Defesa Pessoal</span>
        </button>

        <span
          aria-hidden="true"
          className="mb-1.5 shrink-0 select-none text-sm font-bold text-tv-purple-dark/60"
        >
          |
        </span>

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
