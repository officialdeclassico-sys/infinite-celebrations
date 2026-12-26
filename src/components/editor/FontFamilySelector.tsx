import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Search, X} from 'lucide-react';
import {
  FONT_CATEGORIES,
  GOOGLE_FONTS_CATALOG,
  filterGoogleFonts,
  getFontCssStack,
  loadGoogleFont,
  preloadFontsBatch,
  type FontCategory,
} from '../../utils/googleFontsCatalog';

interface FontFamilySelectorProps {
  selectedFont: string;
  onSelectFont: (family: string) => void;
}

export const FontFamilySelector: React.FC<FontFamilySelectorProps> = ({
  selectedFont,
  onSelectFont,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [isBrowseOpen, setIsBrowseOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'All' | FontCategory>('All');

  // Preload the first 8 fonts so the visible strip renders in authentic typefaces immediately
  useEffect(() => {
    preloadFontsBatch(GOOGLE_FONTS_CATALOG.slice(0, 8).map((f) => f.family));
  }, []);

  useEffect(() => {
    if (selectedFont) {
      void loadGoogleFont(selectedFont);
    }
  }, [selectedFont]);

  const filteredFonts = useMemo(
    () => filterGoogleFonts(searchQuery, category),
    [searchQuery, category],
  );

  // When browsing all 100 fonts, lazily load visible batch
  useEffect(() => {
    if (isBrowseOpen) {
      preloadFontsBatch(filteredFonts.slice(0, 18).map((f) => f.family));
    }
  }, [isBrowseOpen, filteredFonts]);

  const scrollByAmount = (delta: number) => {
    scrollerRef.current?.scrollBy({left: delta, behavior: 'smooth'});
  };

  const handleChooseFont = (family: string) => {
    void loadGoogleFont(family);
    onSelectFont(family);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-extrabold tracking-[-0.01em] text-[#0851C9]">
          Font Family
        </span>
        <button
          type="button"
          onClick={() => setIsBrowseOpen((prev) => !prev)}
          aria-expanded={isBrowseOpen}
          className="inline-flex items-center gap-1 rounded-[7px] bg-[#E1EEFD] px-2 py-0.5 text-[10.5px] font-bold text-[#0A5FD9] hover:bg-[#D2E6FD]"
        >
          {isBrowseOpen ? (
            <>
              <X className="h-3 w-3" aria-hidden="true" />
              Close
            </>
          ) : (
            <>
              <Search className="h-3 w-3" aria-hidden="true" />
              All 100
            </>
          )}
        </button>
      </div>

      {/* Horizontal arrow-navigated strip with rectangular slightly-rounded font tiles */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollByAmount(-180)}
          aria-label="Scroll fonts left"
          className="editor-scroll-arrow flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          role="radiogroup"
          aria-label="Font Family"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-0.5 py-0.5"
        >
          {GOOGLE_FONTS_CATALOG.map((font) => {
            const isActive =
              selectedFont.toLowerCase() === font.family.toLowerCase();
            return (
              <button
                key={font.family}
                type="button"
                role="radio"
                aria-checked={isActive}
                data-active={isActive ? 'true' : 'false'}
                onMouseEnter={() => void loadGoogleFont(font.family)}
                onClick={() => handleChooseFont(font.family)}
                style={{fontFamily: getFontCssStack(font.family)}}
                className="editor-font-tile h-[30px] shrink-0 rounded-[8px] px-3 text-[11.5px] font-bold whitespace-nowrap"
              >
                {font.displayLabel ?? font.family}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(180)}
          aria-label="Scroll fonts right"
          className="editor-scroll-arrow flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      {/* Expandable 100 Google Fonts Search & Category Browser */}
      {isBrowseOpen ? (
        <div className="mt-1.5 rounded-[12px] border border-[#CFE2F7] bg-white/85 p-2.5 shadow-sm">
          <div className="flex items-center gap-2 rounded-[8px] border border-[#C6DCF4] bg-[#F5FAFF] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#4C6282]" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 100 Google Fonts..."
              aria-label="Search Google Fonts"
              className="w-full bg-transparent text-[12px] font-medium text-[#102342] placeholder:text-[#6B82A1] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear font search"
                className="text-[#4C6282] hover:text-[#102342]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {FONT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-[7px] px-2 py-1 text-[10.5px] font-bold transition-colors ${
                    active
                      ? 'bg-[#0B7AF4] text-white'
                      : 'bg-[#E9F2FD] text-[#0A58CC] hover:bg-[#DCEBFC]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-2 grid max-h-[150px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-3">
            {filteredFonts.map((font) => {
              const isActive =
                selectedFont.toLowerCase() === font.family.toLowerCase();
              return (
                <button
                  key={font.family}
                  type="button"
                  onMouseEnter={() => void loadGoogleFont(font.family)}
                  onClick={() => {
                    handleChooseFont(font.family);
                    setIsBrowseOpen(false);
                  }}
                  style={{fontFamily: getFontCssStack(font.family)}}
                  className={`truncate rounded-[8px] border px-2.5 py-2 text-left text-[12px] font-semibold transition-colors ${
                    isActive
                      ? 'border-[#0B7AF4] bg-[#DCEEFF] text-[#0550C2]'
                      : 'border-[#DCEBFA] bg-white text-[#102342] hover:bg-[#F1F7FE]'
                  }`}
                >
                  {font.family}
                </button>
              );
            })}
            {filteredFonts.length === 0 ? (
              <p className="col-span-full py-3 text-center text-[11.5px] font-medium text-[#4C6282]">
                No fonts matched “{searchQuery}”.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
