import { useEffect, useState } from 'react';
import { CATEGORIES, getCategoryLabel } from '../utils/categories.js';

// Sort a list by a fixed order; unknown values go to the end
const sortByOrder = (list, order, getValue = (x) => x) =>
  [...list].sort((a, b) => {
    const ia = order.indexOf(getValue(a));
    const ib = order.indexOf(getValue(b));
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

// Sizes: clothing first, then shoe sizes. Colours: the order used in the design.
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '39', '40', '41', '42', '43', '44', 'One size'];
const COLOR_ORDER = ['Black', 'Sand', 'White', 'Navy', 'Olive', 'Grey'];
const CATEGORY_ORDER = CATEGORIES.map((c) => c.slug);

const headingClass = 'text-[12px] font-semibold tracking-[.18em]';
const groupClass = 'flex flex-col gap-3.5 border-t border-line pt-7';

// Left column of the shop page.
// options:  { total, categories, sizes, colors, maxPrice } from GET /api/products/filters
// filters:  the current values from the URL
// onChange: called with the values to change, e.g. { size: 'M' }
export default function FilterSidebar({ options, filters, onChange, onClear }) {
  const selectedCategories = filters.category ? filters.category.split(',') : [];
  const maxPrice = options.maxPrice || 0;

  // The slider moves freely; the URL is updated 300ms after the user stops moving it
  const [price, setPrice] = useState(filters.maxPrice ? Number(filters.maxPrice) : maxPrice);
  useEffect(() => {
    setPrice(filters.maxPrice ? Number(filters.maxPrice) : maxPrice);
  }, [filters.maxPrice, maxPrice]);
  useEffect(() => {
    const current = filters.maxPrice ? Number(filters.maxPrice) : maxPrice;
    if (!maxPrice || price === current) return;
    const timer = setTimeout(() => onChange({ maxPrice: price >= maxPrice ? '' : String(price) }), 300);
    return () => clearTimeout(timer);
  }, [price]);

  const toggleCategory = (slug) => {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((c) => c !== slug)
      : [...selectedCategories, slug];
    onChange({ category: next.join(',') });
  };

  return (
    <aside className="flex flex-[0_0_240px] flex-col gap-8">
      {/* Category */}
      <div className="flex flex-col gap-3.5">
        <span className={headingClass}>CATEGORY</span>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14.5px]">
          <input
            type="checkbox"
            className="h-[18px] w-[18px] accent-ink"
            checked={selectedCategories.length === 0}
            onChange={() => onChange({ category: '' })}
          />
          All <span className="ml-auto text-muted-light">{options.total}</span>
        </label>
        {sortByOrder(options.categories, CATEGORY_ORDER, (c) => c.category).map(({ category, count }) => (
          <label key={category} className="flex cursor-pointer items-center gap-2.5 text-[14.5px]">
            <input
              type="checkbox"
              className="h-[18px] w-[18px] accent-ink"
              checked={selectedCategories.includes(category)}
              onChange={() => toggleCategory(category)}
            />
            {getCategoryLabel(category)} <span className="ml-auto text-muted-light">{count}</span>
          </label>
        ))}
      </div>

      {/* Size */}
      <div className={groupClass}>
        <span className={headingClass}>SIZE</span>
        <div className="grid grid-cols-4 gap-2">
          {sortByOrder(options.sizes, SIZE_ORDER).map((size) => {
            const active = filters.size === size;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ size: active ? '' : size })}
                className={`h-11 text-[13px] ${size.length > 4 ? 'col-span-2' : ''} ${
                  active ? 'border-[1.5px] border-ink bg-ink text-white' : 'border border-line-strong bg-white hover:border-ink'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colour */}
      <div className={groupClass}>
        <span className={headingClass}>COLOUR</span>
        <div className="flex flex-wrap gap-2.5">
          {sortByOrder(options.colors, COLOR_ORDER, (c) => c.name).map((color) => {
            const active = filters.color?.toLowerCase() === color.name.toLowerCase();
            return (
              <button
                key={color.name}
                type="button"
                aria-label={color.name}
                title={color.name}
                aria-pressed={active}
                onClick={() => onChange({ color: active ? '' : color.name })}
                className="h-[30px] w-[30px] rounded-full border-2 border-page"
                style={{
                  background: color.hex,
                  boxShadow: active ? '0 0 0 1.5px #1A1816' : '0 0 0 1px #D6CEC2',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div className={groupClass}>
        <label htmlFor="price" className={headingClass}>
          PRICE
        </label>
        <input
          id="price"
          type="range"
          min="0"
          max={maxPrice}
          step="5"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="accent-ink"
        />
        <div className="flex justify-between text-[13.5px] text-body">
          <span>$0</span>
          <span>Up to ${price}</span>
        </div>
      </div>

      <button type="button" onClick={onClear} className="btn-outline h-12 text-[12.5px]">
        CLEAR FILTERS
      </button>
    </aside>
  );
}
