import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { fetchProducts } from '../services/productService';
import useDebounce from '../hooks/useDebounce';
import { formatCurrency } from '../utils/formatCurrency';

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const debouncedQuery = useDebounce(query, 250);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const runSearch = async () => {
      setLoading(true);
      try {
        const data = await fetchProducts({
          search: debouncedQuery.trim() || undefined,
          limit: 6,
          sort: 'popularity',
        });
        if (active) setResults(data.products || []);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    runSearch();
    return () => {
      active = false;
    };
  }, [debouncedQuery, isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Search catalog" onClick={onClose}>
      <div className="modal-content search-palette" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AERA bottles, pitchers, filters..."
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.96rem', background: 'transparent' }}
          />
          <button type="button" onClick={onClose} className="btn-ghost" style={{ padding: '4px' }} aria-label="Close search">
            <X size={18} />
          </button>
        </div>

        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '14px 20px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>
            {loading ? 'Searching...' : query.trim() ? `Matches for "${query.trim()}"` : 'Popular Hardware'}
          </div>

          {!loading && results.length === 0 ? (
            <p className="text-muted" style={{ padding: '24px 0', textAlign: 'center', fontSize: '0.9rem' }}>
              No products matched your query.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {results.map((item) => (
                <Link
                  key={item._id}
                  to={`/products/${item._id}`}
                  onClick={onClose}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr auto',
                    gap: '14px',
                    alignItems: 'center',
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    background: 'var(--bg-surface-soft)',
                  }}
                >
                  <div style={{ width: '56px', height: '56px', borderRadius: '6px', background: '#fff', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={item.images?.[0] || '/images/bottle-obsidian.jpg'}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{item.category}</div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {formatCurrency(item.price)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: '12px 20px', background: 'var(--bg-surface-soft)', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
          <span className="text-muted">Press ESC to close</span>
          <Link
            to={query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : '/shop'}
            onClick={onClose}
            style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            View all in Shop <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
