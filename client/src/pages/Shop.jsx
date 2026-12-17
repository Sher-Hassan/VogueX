import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import FilterSidebar from '../components/FilterSidebar.jsx';

const PAGE_SIZE = 9;

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

// Every filter lives in the URL query string (e.g. /shop?category=tops&size=M&page=2),
// so the back button, refresh and shared links all keep the same filters.
const FILTER_KEYS = ['q', 'category', 'collection', 'size', 'color', 'maxPrice', 'sort', 'sale', 'page'];

// Page title, based on the nav link that was used
const getTitle = (filters) => {
  if (filters.sale === 'true') return 'Sale';
  if (filters.collection) return filters.collection;
  if (filters.sort === 'newest') return 'New arrivals';
  return 'All products';
};

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const searchInput = useRef(null);

  // Current filters as a plain object, e.g. { category: 'tops', page: '2' }
  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) || '']));
  const page = Number(filters.page) || 1;

  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [options, setOptions] = useState({ total: 0, categories: [], sizes: [], colors: [], maxPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(filters.q);

  // Change some filters in the URL. Any change except paging goes back to page 1.
  const updateFilters = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!('page' in changes)) next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setQuery('');
    setSearchParams({});
  };

  // Load the filter options (category counts, sizes, colours, max price) once
  useEffect(() => {
    api.get('/products/filters').then((res) => setOptions(res.data)).catch(() => {});
  }, []);

  // Load products every time the URL filters change
  const queryString = searchParams.toString();
  useEffect(() => {
    let ignore = false; // ignore old responses if the filters changed again meanwhile
    setLoading(true);
    setError('');
    const params = Object.fromEntries(searchParams);
    api
      .get('/products', { params: { ...params, limit: PAGE_SIZE } })
      .then((res) => !ignore && setData(res.data))
      .catch(() => !ignore && setError('Could not load products. Is the server running?'))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [queryString]);

  // Search box: update the URL 400ms after the user stops typing
  useEffect(() => {
    setQuery(filters.q);
  }, [filters.q]);
  useEffect(() => {
    if (query === filters.q) return;
    const timer = setTimeout(() => updateFilters({ q: query.trim() }), 400);
    return () => clearTimeout(timer);
  }, [query]);

  // The search icon in the navbar opens the shop with the search box focused
  useEffect(() => {
    if (location.state?.focusSearch) searchInput.current?.focus();
  }, [location.state]);

  const goToPage = (newPage) => {
    updateFilters({ page: newPage > 1 ? String(newPage) : '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const from = data.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, data.total);

  return (
    <>
      <section className="bg-sand">
        <div className="container-wide flex flex-wrap items-end justify-between gap-6 py-11">
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] text-muted">
              <Link to="/">Home</Link> / Shop
            </span>
            <h1 className="font-display text-[52px] font-semibold">{getTitle(filters)}</h1>
          </div>
          <span className="max-w-[380px] text-[15px] leading-[1.55] text-body">
            Everyday essentials and modern classics for every season.
          </span>
        </div>
      </section>

      <main className="container-vx flex flex-wrap gap-12 pb-20 pt-12">
        <FilterSidebar options={options} filters={filters} onChange={updateFilters} onClear={clearFilters} />

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-[14px] text-body">
              {loading ? 'Loading products…' : `Showing ${from}–${to} of ${data.total} products`}
            </span>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-[240px] items-center gap-2 border border-line-strong bg-white px-3.5">
                <Search size={18} strokeWidth={1.6} className="text-muted-light" />
                <label htmlFor="q" className="sr-only">
                  Search products
                </label>
                <input
                  id="q"
                  ref={searchInput}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products"
                  className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
                />
              </div>
              <label htmlFor="sort" className="text-[14px] text-body">
                Sort by
              </label>
              <select
                id="sort"
                value={filters.sort || 'featured'}
                onChange={(e) => updateFilters({ sort: e.target.value === 'featured' ? '' : e.target.value })}
                className="h-11 border border-line-strong bg-white px-3 text-[14px]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="text-[14px] text-danger">{error}</p>}

          {!loading && !error && data.products.length === 0 ? (
            <div className="flex flex-col items-center gap-4 bg-card px-6 py-20 text-center">
              <h2 className="font-display text-[28px] font-semibold">No products found</h2>
              <p className="text-[15px] text-muted">Try another search or remove some filters.</p>
              <button onClick={clearFilters} className="btn-dark h-12 px-7 text-[12.5px]">
                CLEAR FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-x-6 gap-y-8">
              {loading
                ? Array.from({ length: PAGE_SIZE }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse bg-card" />)
                : data.products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          )}

          {data.pages > 1 && (
            <nav aria-label="Pagination" className="mt-4 flex justify-center gap-2">
              {page > 1 && (
                <button onClick={() => goToPage(page - 1)} className="flex h-11 items-center border border-line-strong px-[18px] text-[13px] font-semibold tracking-[.1em] hover:border-ink">
                  ← PREV
                </button>
              )}
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => goToPage(n)}
                  aria-current={n === page ? 'page' : undefined}
                  className={`flex h-11 w-11 items-center justify-center text-[14px] ${
                    n === page ? 'bg-ink font-semibold text-white' : 'border border-line-strong hover:border-ink'
                  }`}
                >
                  {n}
                </button>
              ))}
              {page < data.pages && (
                <button onClick={() => goToPage(page + 1)} className="flex h-11 items-center border border-line-strong px-[18px] text-[13px] font-semibold tracking-[.1em] hover:border-ink">
                  NEXT →
                </button>
              )}
            </nav>
          )}
        </div>
      </main>
    </>
  );
}
