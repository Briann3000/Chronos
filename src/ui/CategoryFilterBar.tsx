import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import {
  AFRICAN_REGIONS,
  CATEGORY_META,
  EVENT_CATEGORIES,
  REGION_META,
} from '../domain/constants';
import type { AfricanRegion, EventCategory } from '../domain/types';

interface CategoryFilterBarProps {
  open: boolean;
  activeCategories: readonly EventCategory[];
  activeRegion: AfricanRegion | 'all';
  searchQuery: string;
  onToggleCategory: (category: EventCategory) => void;
  onClearCategories: () => void;
  onRegionChange: (region: AfricanRegion | 'all') => void;
  onSearchChange: (query: string) => void;
  onClose: () => void;
}

/**
 * Collapsible archival filter drawer — keeps the top of the 3D landscape completely clear
 * until the user opens Filters.
 */
export function CategoryFilterBar({
  open,
  activeCategories,
  activeRegion,
  searchQuery,
  onToggleCategory,
  onClearCategories,
  onRegionChange,
  onSearchChange,
  onClose,
}: CategoryFilterBarProps) {
  const isAllActive = activeCategories.length === 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-none px-4 pt-2 sm:px-6"
          role="region"
          aria-label="Category and search filters"
        >
          <div className="pointer-events-auto max-w-4xl rounded-md border border-[#3D3426] bg-[#1A1815]/96 p-3 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3D3426]">
              {/* Search */}
              <div className="relative flex items-center flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#8E7F69]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search sites, peoples, events…"
                  aria-label="Search historical events"
                  className="w-full rounded border border-[#3D3426] bg-[#141210] py-1.5 pl-8 pr-7 text-xs text-[#F2EAD9] placeholder-[#8E7F69] outline-none focus:border-[#C5A059]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2 text-[#9A8B74] hover:text-[#F2EAD9]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Region Filter */}
              <select
                aria-label="Filter by region"
                value={activeRegion}
                onChange={(e) =>
                  onRegionChange(e.target.value as AfricanRegion | 'all')
                }
                className="rounded border border-[#3D3426] bg-[#141210] px-2.5 py-1.5 text-xs text-[#F2EAD9] outline-none focus:border-[#C5A059]"
              >
                <option value="all">All African Regions</option>
                {AFRICAN_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {REGION_META[region].label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="rounded border border-[#3D3426] bg-[#141210] p-1.5 text-[#9A8B74] hover:text-[#F2EAD9]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Category Chips */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onClearCategories}
                aria-pressed={isAllActive}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition ${
                  isAllActive
                    ? 'border border-[#C5A059] bg-[#252017] text-[#E8D292]'
                    : 'border border-transparent text-[#A3947C] hover:text-[#F2EAD9]'
                }`}
              >
                All Categories
              </button>

              {EVENT_CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const active = activeCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onToggleCategory(category)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'border-[#C5A059] bg-[#252017] text-[#F2EAD9]'
                        : 'border-[#3D3426]/60 bg-[#141210] text-[#A3947C] hover:text-[#F2EAD9]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-xs"
                      style={{ backgroundColor: meta.color }}
                      aria-hidden="true"
                    />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
