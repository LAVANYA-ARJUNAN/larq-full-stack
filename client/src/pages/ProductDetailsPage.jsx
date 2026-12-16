import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BatteryCharging,
  Check,
  CheckCircle2,
  Droplets,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { fetchProductById } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Reveal from '../components/Reveal';
import useCart from '../hooks/useCart';
import useSettings from '../hooks/useSettings';
import { formatCurrency, getColorHex } from '../utils/formatCurrency';
import { getApiErrorMessage } from '../utils/validators';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProductById(id);
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
        setSelectedImage(data.product.images?.[0] || '');
        setSelectedColor(data.product.colors?.[0] || '');
        setQuantity(1);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Product could not be loaded.'));
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product specifications..." />;

  if (error || !product) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center', maxWidth: '520px' }}>
          <div className="alert alert-error">{error || 'Product not found.'}</div>
          <Link to="/shop" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Shop
          </Link>
        </div>
      </section>
    );
  }

  const outOfStock = product.stock < 1;
  const specEntries = Object.entries(product.specifications || {});

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product, quantity, selectedColor);
    setAdding(false);
  };

  return (
    <div>
      {/* Section 1: Sticky Gallery & Buy Box */}
      <section className="section-sm">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '26px', flexWrap: 'wrap' }}>
            <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <ArrowLeft size={14} /> Collection
            </Link>
            <span>/</span>
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{product.name}</span>
          </div>

          <div className="pdp-grid">
            <div className="pdp-gallery">
              <div className="pdp-main-image">
                <img
                  key={selectedImage || product.images?.[0]}
                  src={selectedImage || product.images?.[0]}
                  alt={product.name}
                  className="stage-swap"
                />
              </div>

              {product.images?.length > 1 && (
                <div className="pdp-thumbs">
                  {product.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`pdp-thumb ${selectedImage === imgUrl ? 'active' : ''}`}
                      aria-label={`View image ${idx + 1} of ${product.name}`}
                    >
                      <img src={imgUrl} alt={`${product.name} thumbnail ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <span className="eyebrow">{product.category}</span>
              <h1 className="heading-lg" style={{ marginBottom: '12px' }}>{product.name}</h1>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 600, marginBottom: '18px' }}>
                {formatCurrency(product.price)}
              </div>

              <p className="text-secondary" style={{ lineHeight: 1.78, marginBottom: '28px' }}>
                {product.description}
              </p>

              {product.colors?.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.83rem', fontWeight: 600, marginBottom: '10px' }}>
                    Finish: <span className="text-secondary">{selectedColor}</span>
                  </div>
                  <div className="swatch-row">
                    {product.colors.map((color, idx) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(color);
                          if (product.images?.[idx]) {
                            setSelectedImage(product.images[idx]);
                          }
                        }}
                        className={`swatch-btn ${selectedColor === color ? 'active' : ''}`}
                      >
                        <span className="swatch-dot" style={{ backgroundColor: getColorHex(color) }} />
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '24px', fontSize: '0.88rem' }}>
                {outOfStock ? (
                  <span className="badge badge-cancelled">Currently Out of Stock</span>
                ) : product.stock <= 10 ? (
                  <span className="badge badge-pending">Low Stock — Only {product.stock} left</span>
                ) : (
                  <span className="badge badge-delivered">In Stock ({product.stock} ready to ship)</span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '30px' }}>
                <div className="qty-selector" aria-label="Quantity selector">
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={outOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={outOfStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  style={{ flex: '1 1 220px' }}
                  disabled={outOfStock || adding}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} />
                  {outOfStock ? 'Out of Stock' : adding ? 'Adding to Bag...' : 'Add to Bag'}
                </button>
              </div>

              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '20px',
                  display: 'grid',
                  gap: '11px',
                  marginBottom: '32px',
                  fontSize: '0.88rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Truck size={16} /> Free express shipping on orders over{' '}
                  {formatCurrency(settings.freeShippingThreshold ?? 100)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={16} /> 2-year {settings.brandName || 'AERA'} hardware warranty included
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Check size={16} /> 30-day risk-free home trial
                </div>
              </div>

              <div>
                <div className="spec-tabs-bar" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'specs'}
                    className={`spec-tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                    onClick={() => setActiveTab('specs')}
                  >
                    Specifications
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'care'}
                    className={`spec-tab-btn ${activeTab === 'care' ? 'active' : ''}`}
                    onClick={() => setActiveTab('care')}
                  >
                    Care &amp; Technology
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'shipping'}
                    className={`spec-tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
                    onClick={() => setActiveTab('shipping')}
                  >
                    Shipping &amp; Warranty
                  </button>
                </div>

                {activeTab === 'specs' &&
                  (specEntries.length > 0 ? (
                    <table className="specs-table">
                      <tbody>
                        {specEntries.map(([key, value]) => (
                          <tr key={key}>
                            <th>{key}</th>
                            <td>{String(value)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                      Engineered from medical-grade BPA-free materials.
                    </p>
                  ))}

                {activeTab === 'care' && (
                  <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.75 }}>
                    Rinse your vessel with warm soapy water weekly. For UV-C caps, wipe the quartz
                    window gently with a microfiber cloth and keep the waterproof USB-C port dry while
                    charging. Nano Zero cartridges should be replaced every 3 months or 150 liters.
                  </p>
                )}

                {activeTab === 'shipping' && (
                  <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.75 }}>
                    Orders ship within 1 business day from our San Francisco fulfillment hub.
                    Complimentary express shipping applies automatically on orders of{' '}
                    {formatCurrency(settings.freeShippingThreshold ?? 100)} or more.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Engineering Architecture Strip */}
      <section className="section section-dark">
        <div className="container">
          <div style={{ maxWidth: '600px', marginBottom: '36px' }}>
            <span className="eyebrow">
              <span className="uv-dot" /> Built Without Compromise
            </span>
            <h2 className="heading-lg">Precision engineering in every detail</h2>
          </div>

          <div className="grid-3">
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '28px', background: 'rgba(255,255,255,0.03)' }}>
              <Sparkles size={20} style={{ color: 'var(--accent-uv)', marginBottom: '14px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '8px' }}>Optical Purity</h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                Solid-state 280nm UV-C technology and nano-zero carbon filtration work without chemicals
                or plastic aftertaste.
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '28px', background: 'rgba(255,255,255,0.03)' }}>
              <Droplets size={20} style={{ color: '#e4e4e7', marginBottom: '14px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '8px' }}>18/8 Surgical Steel</h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                Electropolished inner walls resist flavor transfer and biofilm adhesion across years of
                daily use.
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '28px', background: 'rgba(255,255,255,0.03)' }}>
              <BatteryCharging size={20} style={{ color: '#86efac', marginBottom: '14px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '8px' }}>Sealed IPX7 Hardware</h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                Waterproof USB-C charging and precision platinum silicone seals keep electronics safe
                on any expedition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: In The Box & Daily Cadence */}
      <section className="section">
        <div className="container grid-2" style={{ gap: '32px' }}>
          <div className="panel-card" style={{ padding: '32px' }}>
            <span className="eyebrow">Packaging</span>
            <h2 className="heading-md" style={{ marginBottom: '16px' }}>What’s in the box</h2>
            <ul style={{ display: 'grid', gap: '12px', fontSize: '0.92rem' }}>
              {[
                `${product.name} in ${selectedColor || 'selected finish'}`,
                'USB-C braided charging cable or filter documentation',
                'Quick-start optical hygiene & care guide',
                '100% FSC-certified plastic-free presentation box',
              ].map((line) => (
                <li key={line} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="summary-card" style={{ padding: '32px' }}>
            <span className="eyebrow">Care Schedule</span>
            <h2 className="heading-md" style={{ marginBottom: '16px' }}>Effortless maintenance</h2>
            <div style={{ display: 'grid', gap: '14px', fontSize: '0.9rem' }}>
              <div>
                <strong>Every 2 Hours:</strong> Automated self-clean cycle maintains fresh water and a
                sanitized inner wall.
              </div>
              <div>
                <strong>Monthly:</strong> Quick USB-C top-up (or filter inspection for filtration models).
              </div>
              <div>
                <strong>Every 3 Months:</strong> Swap Nano Zero filter cartridges to maintain certified
                contaminant reduction.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Related Products */}
      {relatedProducts.length > 0 && (
        <section className="section section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
          <div className="container">
            <span className="eyebrow">Complete Your Kit</span>
            <h2 className="heading-lg" style={{ marginBottom: '32px' }}>Related Products</h2>
            <div className="grid-4">
              {relatedProducts.map((rel, idx) => (
                <Reveal key={rel._id} delay={idx * 70}>
                  <ProductCard product={rel} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
