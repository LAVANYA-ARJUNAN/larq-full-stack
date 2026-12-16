import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  LayoutGrid,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { fetchProducts } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Reveal from '../components/Reveal';
import useDebounce from '../hooks/useDebounce';
import useSettings from '../hooks/useSettings';
import { formatCurrency } from '../utils/formatCurrency';
import { getApiErrorMessage } from '../utils/validators';

const PRICE_PRESETS = [
  { id: 'all', label: 'All Prices', min: '', max: '' },
  { id: 'under50', label: 'Under $50', min: '', max: '50' },
  { id: '50to120', label: '$50 – $120', min: '50', max: '120' },
  { id: '120plus', label: '$120+', min: '120', max: '' },
];

const COMPARISON_ROWS = [
  {
    model: 'PureVis™ Pro 500ml',
    category: 'Self-Cleaning Bottle',
    purification: '280nm UV-C LED',
    thermal: '24h Cold / 12h Hot',
    capacity: '500 ml / 17 oz',
    idealFor: 'Daily Commute & Studio',
  },
  {
    model: 'PureVis™ Studio 740ml',
    category: 'Self-Cleaning Bottle',
    purification: 'Dual-Mode UV-C LED',
    thermal: '24h Cold / 12h Hot',
    capacity: '740 ml / 25 oz',
    idealFor: 'All-Day Travel & Trail',
  },
  {
    model: 'PurePitcher Smart Carafe',
    category: 'Filtration Pitcher',
    purification: 'Nano Zero + UV-C Wand',
    thermal: 'Countertop & Fridge',
    capacity: '1.9 L / 8 Cups',
    idealFor: 'Home & Kitchen',
  },
  {
    model: 'Nomad Tumbler 470ml',
    category: 'Insulated Drinkware',
    purification: 'Ceramic True-Taste Liner',
    thermal: '18h Cold / 12h Hot',
    capacity: '470 ml / 16 oz',
    idealFor: 'Espresso & Matcha',
  },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings } = useSettings();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [gridCols, setGridCols] = useState(4);

  const debouncedSearch = useDebounce(searchInput, 300);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: gridCols === 3 ? 6 : 8,
        sort,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (category && category !== 'All') params.category = category;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;

      const data = await fetchProducts(params);
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load products right now.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page, gridCols]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const nextParams = {};
    if (debouncedSearch.trim()) nextParams.search = debouncedSearch.trim();
    if (category && category !== 'All') nextParams.category = category;
    if (minPrice !== '') nextParams.minPrice = minPrice;
    if (maxPrice !== '') nextParams.maxPrice = maxPrice;
    if (sort !== 'popularity') nextParams.sort = sort;
    if (page > 1) nextParams.page = String(page);
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page, setSearchParams]);

  const handleResetFilters = () => {
    setSearchInput('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('popularity');
    setPage(1);
  };

  const categoryPills = ['All', ...categories];
  const hasActiveFilters = Boolean(searchInput || category !== 'All' || minPrice || maxPrice);

  return (
    <div>
      {/* Section 1: Editorial Header */}
      <section className="section-sm section-surface" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '24px', flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow">AERA Collection</span>
            <h1 className="heading-xl" style={{ marginBottom: '10px' }}>
              Precision <span className="serif-italic">Hydration</span> Hardware
            </h1>
            <p className="text-secondary" style={{ maxWidth: '580px' }}>
              Filter by category, finish, or budget—hover any vessel for Quick View or switch finishes
              directly on the card.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
                {pagination.total}
              </div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>Active Models</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
                {categories.length || 4}
              </div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>Collections</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Catalog Filters & Grid */}
      <section className="section-sm">
        <div className="container">
          <div className="category-pills" role="tablist" aria-label="Product categories">
            {categoryPills.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`pill-btn ${category === cat ? 'active' : ''}`}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
              >
                {cat === 'All' ? 'All Products' : cat}
              </button>
            ))}
          </div>

          <div className="shop-toolbar">
            <div className="shop-filters-row">
              <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '300px' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search bottles, pitchers..."
                  aria-label="Search products"
                  className="form-input"
                  style={{ paddingLeft: '40px', borderRadius: 'var(--radius-full)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {PRICE_PRESETS.map((preset) => {
                  const isActive = minPrice === preset.min && maxPrice === preset.max;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setMinPrice(preset.min);
                        setMaxPrice(preset.max);
                        setPage(1);
                      }}
                      className={`pill-btn ${isActive ? 'active' : ''}`}
                      style={{ padding: '7px 13px', fontSize: '0.78rem' }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="number"
                  min="0"
                  placeholder="Min $"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Minimum price"
                  className="form-input"
                  style={{ width: '84px', borderRadius: 'var(--radius-full)', padding: '8px 12px' }}
                />
                <span className="text-muted">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max $"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Maximum price"
                  className="form-input"
                  style={{ width: '84px', borderRadius: 'var(--radius-full)', padding: '8px 12px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  setGridCols((c) => (c === 4 ? 3 : 4));
                  setPage(1);
                }}
                aria-label="Toggle grid columns"
              >
                <LayoutGrid size={14} /> {gridCols} Col
              </button>

              <SlidersHorizontal size={15} className="text-muted" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort products"
                className="form-select"
                style={{ width: 'auto', minWidth: '175px', borderRadius: 'var(--radius-full)', padding: '9px 14px' }}
              >
                <option value="popularity">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="active-chips">
              {category !== 'All' && (
                <button type="button" className="filter-chip" onClick={() => { setCategory('All'); setPage(1); }}>
                  Category: {category} <X size={13} />
                </button>
              )}
              {searchInput && (
                <button type="button" className="filter-chip" onClick={() => { setSearchInput(''); setPage(1); }}>
                  Search: “{searchInput}” <X size={13} />
                </button>
              )}
              {(minPrice || maxPrice) && (
                <button type="button" className="filter-chip" onClick={() => { setMinPrice(''); setMaxPrice(''); setPage(1); }}>
                  Price: {minPrice || '0'} – {maxPrice || '∞'} <X size={13} />
                </button>
              )}
              <button type="button" onClick={handleResetFilters} className="btn btn-sm btn-ghost" style={{ padding: '4px 10px' }}>
                Clear all
              </button>
            </div>
          )}

          {!loading && !error && (
            <div style={{ marginBottom: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing {products.length} of {pagination.total} product(s)
            </div>
          )}

          {loading ? (
            <LoadingSpinner label="Fetching AERA collection..." />
          ) : error ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
              <p className="alert alert-error" style={{ maxWidth: '460px', margin: '0 auto 18px' }}>
                {error}
              </p>
              <button type="button" onClick={loadProducts} className="btn btn-primary">
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: '72px 24px' }}>
              <h2 className="heading-md" style={{ marginBottom: '8px' }}>No matching products found</h2>
              <p className="text-muted" style={{ marginBottom: '24px' }}>
                Try clearing your search keywords, category, or price range.
              </p>
              <button type="button" onClick={handleResetFilters} className="btn btn-primary">
                Show All Products
              </button>
            </div>
          ) : (
            <>
              <div className={gridCols === 3 ? 'grid-3' : 'grid-4'}>
                {products.map((product, idx) => (
                  <Reveal key={product._id} delay={(idx % 4) * 60}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination" aria-label="Product pagination">
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  {Array.from({ length: pagination.pages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`page-btn ${page === pageNum ? 'active' : ''}`}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Section 3: Technical Comparison Table */}
      <section className="section section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ marginBottom: '28px' }}>
            <span className="eyebrow">Side-by-Side Specs</span>
            <h2 className="heading-lg">Compare AERA Hardware</h2>
          </div>

          <div className="panel-card">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Vessel</th>
                    <th>Category</th>
                    <th>Purification / Liner</th>
                    <th>Thermal Rating</th>
                    <th>Capacity</th>
                    <th>Best For</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.model}>
                      <td style={{ fontWeight: 600 }}>{row.model}</td>
                      <td>{row.category}</td>
                      <td>{row.purification}</td>
                      <td>{row.thermal}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{row.capacity}</td>
                      <td>{row.idealFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Storefront Guarantees */}
      <section className="section-sm">
        <div className="container">
          <div className="grid-4">
            <div className="panel-card">
              <Truck size={20} style={{ marginBottom: '12px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '6px' }}>
                Free Express Shipping
              </h3>
              <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                Complimentary shipping on all orders over {formatCurrency(settings.freeShippingThreshold ?? 100)}.
              </p>
            </div>
            <div className="panel-card">
              <ShieldCheck size={20} style={{ marginBottom: '12px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '6px' }}>
                2-Year Warranty
              </h3>
              <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                Every PureVis™ cap and insulated body is backed by full coverage.
              </p>
            </div>
            <div className="panel-card">
              <RefreshCw size={20} style={{ marginBottom: '12px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '6px' }}>
                30-Day Home Trial
              </h3>
              <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                Experience crisp daily hydration at home with hassle-free returns.
              </p>
            </div>
            <div className="panel-card">
              <Sparkles size={20} style={{ marginBottom: '12px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '6px' }}>
                Lab Verified Purity
              </h3>
              <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                Tested to neutralize 99.99% of bio-contaminants in 60 seconds.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ShopPage;
