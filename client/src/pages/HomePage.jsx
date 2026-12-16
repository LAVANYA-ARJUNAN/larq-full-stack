import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Droplets,
  Leaf,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { fetchProducts } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Reveal from '../components/Reveal';
import useCart from '../hooks/useCart';
import useSettings from '../hooks/useSettings';
import { formatCurrency } from '../utils/formatCurrency';
import { validateEmail } from '../utils/validators';
import { useToast } from '../context/ToastContext';

const HERO_SLIDES = [
  {
    id: 'studio',
    label: 'PureVis™ Studio',
    image: '/images/hero-banner.jpg',
    isCover: true,
    caption: 'AERA PureVis™ Pro — 280nm Self-Cleaning Architecture',
    spec: '$118 · 500ml',
  },
  {
    id: 'obsidian',
    label: 'Obsidian 500ml',
    image: '/images/bottle-obsidian.jpg',
    isCover: false,
    caption: 'PureVis™ Pro Bottle — Obsidian Black Powder Coat',
    spec: '24h Cold / 12h Hot',
  },
  {
    id: 'alabaster',
    label: 'Alabaster 740ml',
    image: '/images/bottle-alabaster.jpg',
    isCover: false,
    caption: 'PureVis™ Studio 740ml — Alabaster Matte Finish',
    spec: '30-Day USB-C',
  },
  {
    id: 'pitcher',
    label: 'PurePitcher',
    image: '/images/pitcher-pure.jpg',
    isCover: false,
    caption: 'PurePitcher Smart Carafe — Nano Zero + UV-C',
    spec: '1.9 L Borosilicate',
  },
];

const TECH_PILLARS = [
  {
    id: 'uvc',
    num: '01',
    title: '280nm PureVis™ UV-C Sanitization',
    summary:
      'Hospital-grade UV-C LED emitters activate every two hours to neutralize up to 99.99% of odor-causing bacteria and bio-contaminants inside the vessel.',
    image: '/images/bottle-pro-slate.jpg',
    metric: '60 sec',
    metricLabel: 'Complete optical cycle',
  },
  {
    id: 'nano',
    num: '02',
    title: 'Nano Zero Dual-Stage Filtration',
    summary:
      'Activated carbon and ion-exchange cartridges actively reduce PFAS, chlorine, lead, and microplastics while preserving beneficial trace minerals.',
    image: '/images/nano-filter-pack.jpg',
    metric: '150 L',
    metricLabel: 'Certified filter capacity',
  },
  {
    id: 'thermal',
    num: '03',
    title: 'Copper-Lined Vacuum Insulation',
    summary:
      'Double-wall 18/8 medical-grade stainless steel with an internal copper thermal shield maintains icy cold temperatures for 24 hours with zero condensation.',
    image: '/images/bottle-studio-obsidian.jpg',
    metric: '24 hrs',
    metricLabel: 'Cold thermal retention',
  },
];

const FINDER_PROFILES = [
  {
    id: 'commute',
    label: 'Daily Commute & Desk',
    categoryMatch: 'Self-Cleaning Bottles',
    reason: 'Self-cleaning UV-C keeps your water fresh through back-to-back studio or office hours.',
  },
  {
    id: 'home',
    label: 'Home & Kitchen',
    categoryMatch: 'Filtration Pitchers',
    reason: 'High-capacity borosilicate filtration removes PFAS, chlorine, and heavy metals at the tap.',
  },
  {
    id: 'coffee',
    label: 'Coffee & Matcha',
    categoryMatch: 'Insulated Drinkware',
    reason: 'True-Taste ceramic interior prevents metallic notes while keeping beverages hot for 12 hours.',
  },
  {
    id: 'upgrade',
    label: 'Filters & Gear',
    categoryMatch: 'Filters & Accessories',
    reason: 'Keep filtration crisp with Nano Zero cartridges and recycled woven bottle sleeves.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'I travel weekly for architectural site visits and the AERA PureVis Pro completely replaced bottled water for me. Zero metallic smell, ever.',
    author: 'Elena Vance',
    role: 'Principal Architect · Seattle',
  },
  {
    quote:
      'The PurePitcher sits like a sculptural object on our kitchen island, and the water tastes remarkably crisp compared to every standard pitcher we owned.',
    author: 'Marcus Sterling',
    role: 'Industrial Designer · Chicago',
  },
  {
    quote:
      'Clean matte finish, keeps ice intact through a full 12-hour studio shift, and the automatic two-hour self-clean cycle is completely effortless.',
    author: 'Priya Nair',
    role: 'Product Lead · Austin',
  },
];

const HomePage = () => {
  const { addToCart } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [allCatalog, setAllCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  // Interactive React states
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeTechIndex, setActiveTechIndex] = useState(0);
  const [simMode, setSimMode] = useState('standard'); // 'standard' | 'adventure'
  const [simRunning, setSimRunning] = useState(false);
  const [simProgress, setSimProgress] = useState(100);
  const [selectedFinderId, setSelectedFinderId] = useState('commute');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  useEffect(() => {
    const loadHomeProducts = async () => {
      try {
        const [featRes, bestRes, allRes] = await Promise.all([
          fetchProducts({ featured: 'true', limit: 4 }),
          fetchProducts({ bestSeller: 'true', limit: 4 }),
          fetchProducts({ limit: 12 }),
        ]);
        setFeatured(featRes.products || []);
        setBestSellers(bestRes.products || []);
        setAllCatalog(allRes.products || []);
      } catch {
        // Fallback gracefully if backend offline
      } finally {
        setLoading(false);
      }
    };
    loadHomeProducts();
  }, []);

  // UV-C Simulation Timer
  useEffect(() => {
    if (!simRunning) return;
    const stepMs = simMode === 'standard' ? 40 : 65;
    const timer = setInterval(() => {
      setSimProgress((prev) => {
        if (prev >= 100) {
          setSimRunning(false);
          return 100;
        }
        return prev + 2;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [simRunning, simMode]);

  const startUvDemo = () => {
    setSimProgress(0);
    setSimRunning(true);
  };

  const activeHero = HERO_SLIDES[heroIdx];
  const activeTech = TECH_PILLARS[activeTechIndex];
  const activeFinder = FINDER_PROFILES.find((f) => f.id === selectedFinderId) || FINDER_PROFILES[0];
  const recommendedProduct =
    allCatalog.find((p) => p.category === activeFinder.categoryMatch) ||
    featured[0] ||
    allCatalog[0];

  const ringRadius = 54;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference - (simProgress / 100) * ringCircumference;

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!validateEmail(newsletterEmail)) {
      setNewsletterStatus('error');
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterStatus('success');
    setNewsletterEmail('');
    showToast('Welcome to AERA. You are subscribed to product dispatches.');
  };

  return (
    <div>
      {/* Interactive Hero Stage */}
      <section className="hero-stage">
        <div className="container hero-stage-grid">
          <div>
            <span className="eyebrow" style={{ color: '#e4e4e7' }}>
              <span className="uv-dot" />
              AERA PureVis™ Series 2
            </span>
            <h1 className="heading-xl">
              Pure hydration, <span className="serif-italic">intelligently</span> engineered.
            </h1>
            <p className="hero-subtitle">
              Self-cleaning UV-C stainless steel vessels and Nano Zero filtration pitchers sculpted for
              pristine drinking water everywhere—without single-use plastic.
            </p>
            <div className="hero-cta-row">
              <Link to="/shop" className="btn btn-white btn-lg">
                Shop Collection
                <ArrowRight size={17} />
              </Link>
              <Link to="/about" className="btn btn-outline-inverse btn-lg">
                Explore Technology
              </Link>
            </div>

            {/* Interactive Hardware Switcher */}
            <div className="hero-switcher" role="tablist" aria-label="Preview AERA hardware">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={heroIdx === idx}
                  onClick={() => setHeroIdx(idx)}
                  className={`hero-switch-pill ${heroIdx === idx ? 'active' : ''}`}
                >
                  {slide.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hero-visual-card">
            <div className={`hero-visual-stage ${activeHero.isCover ? 'is-cover' : ''}`}>
              <img
                key={activeHero.id}
                src={activeHero.image}
                alt={activeHero.caption}
                className={`stage-swap ${activeHero.isCover ? '' : 'hero-float-img'}`}
              />
            </div>
            <div className="hero-visual-bar">
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{activeHero.caption}</div>
                <div style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>{activeHero.spec}</div>
              </div>
              <Link to="/shop" className="btn btn-white btn-sm">
                Shop Now <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Collections (Full Uncropped Product Photography) */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', marginBottom: '34px', flexWrap: 'wrap' }}>
              <div>
                <span className="eyebrow">Collections</span>
                <h2 className="heading-lg">Designed for every hydration ritual</h2>
              </div>
              <Link to="/shop" className="btn btn-outline btn-sm">
                View All Hardware <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>

          <div className="bento-grid">
            <Link
              to={`/shop?category=${encodeURIComponent('Self-Cleaning Bottles')}`}
              className="bento-card bento-card-lg"
            >
              <div className="bento-card-info">
                <span className="eyebrow" style={{ marginBottom: 0 }}>01 / Portable</span>
                <div>
                  <h3 className="heading-md">Self-Cleaning Bottles</h3>
                  <p className="text-secondary" style={{ fontSize: '0.88rem', marginTop: '6px' }}>
                    280nm UV-C sanitization inside vacuum-insulated 18/8 steel.
                  </p>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 600 }}>
                  Explore Bottles <ArrowUpRight size={16} />
                </span>
              </div>
              <div className="bento-card-media">
                <img src="/images/trail-filter-bottle.jpg" alt="Self-Cleaning Bottles" />
              </div>
            </Link>

            <Link
              to={`/shop?category=${encodeURIComponent('Filtration Pitchers')}`}
              className="bento-card bento-card-lg"
            >
              <div className="bento-card-info">
                <span className="eyebrow" style={{ marginBottom: 0 }}>02 / Countertop</span>
                <div>
                  <h3 className="heading-md">Filtration Pitchers</h3>
                  <p className="text-secondary" style={{ fontSize: '0.88rem', marginTop: '6px' }}>
                    Borosilicate glass carafes with dual-stage Nano Zero filtration.
                  </p>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 600 }}>
                  Explore Pitchers <ArrowUpRight size={16} />
                </span>
              </div>
              <div className="bento-card-media">
                <img src="/images/pitcher-alabaster.jpg" alt="Filtration Pitchers" />
              </div>
            </Link>

            <Link
              to={`/shop?category=${encodeURIComponent('Insulated Drinkware')}`}
              className="bento-card bento-card-sm"
            >
              <div className="bento-card-media">
                <img src="/images/desk-carafe.jpg" alt="Insulated Drinkware" />
              </div>
              <div className="bento-card-info" style={{ paddingTop: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="eyebrow" style={{ marginBottom: '4px' }}>03 / Everyday</span>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 600 }}>Insulated Drinkware</h3>
                  </div>
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </Link>

            <Link
              to={`/shop?category=${encodeURIComponent('Filters & Accessories')}`}
              className="bento-card bento-card-sm"
            >
              <div className="bento-card-media">
                <img src="/images/travel-sleeve.jpg" alt="Filters & Accessories" />
              </div>
              <div className="bento-card-info" style={{ paddingTop: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="eyebrow" style={{ marginBottom: '4px' }}>04 / Modular</span>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 600 }}>Filters &amp; Accessories</h3>
                  </div>
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </Link>

            <Link
              to="/shop"
              className="bento-card bento-card-sm"
              style={{
                background: 'var(--bg-dark)',
                color: '#ffffff',
                gridTemplateRows: '1fr',
                padding: '28px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                <span className="eyebrow" style={{ color: '#9ca3af' }}>Complete Ecosystem</span>
                <div>
                  <h3 className="heading-md" style={{ marginBottom: '8px' }}>
                    Explore all <span className="serif-italic">AERA</span> vessels
                  </h3>
                  <p style={{ color: '#a1a1aa', fontSize: '0.88rem', marginBottom: '20px' }}>
                    Compare capacities, finishes, and filter certifications.
                  </p>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', fontWeight: 600 }}>
                    Shop Full Catalog <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section section-surface">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', marginBottom: '36px', flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">Featured Hardware</span>
              <h2 className="heading-lg">Signature Hydration Vessels</h2>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              Shop All <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading featured vessels..." />
          ) : (
            <div className="grid-4">
              {featured.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 70}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Engineering Showcase + Live UV-C Simulator */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: '640px', marginBottom: '40px' }}>
            <span className="eyebrow">
              <span className="uv-dot" /> Interactive Engineering
            </span>
            <h2 className="heading-lg">
              Inside the <span className="serif-italic">PureVis™</span> standard
            </h2>
          </div>

          <div className="tech-showcase" style={{ marginBottom: '36px' }}>
            <div className="tech-tabs">
              {TECH_PILLARS.map((pillar, idx) => {
                const isActive = idx === activeTechIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveTechIndex(idx)}
                    className={`tech-tab ${isActive ? 'active' : ''}`}
                  >
                    <span className="tech-tab-num">{pillar.num} / SPECIFICATION</span>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 600, marginBottom: '6px' }}>
                      {pillar.title}
                    </h3>
                    <p style={{ fontSize: '0.88rem', opacity: isActive ? 0.85 : 0.72, lineHeight: 1.65 }}>
                      {pillar.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="tech-visual-frame">
              <img key={activeTech.id} src={activeTech.image} alt={activeTech.title} className="stage-swap" />
              <div className="tech-visual-caption">
                <div>
                  <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#a1a1aa' }}>
                    {activeTech.metricLabel}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.96rem', marginTop: '2px' }}>
                    {activeTech.title}
                  </div>
                </div>
                <div style={{ fontSize: '1.45rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {activeTech.metric}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive UV-C Cycle Simulator */}
          <Reveal>
            <div className={`uv-sim-card ${simRunning ? 'is-running' : ''}`}>
            <div className="uv-ring-wrap">
              <svg width="132" height="132" viewBox="0 0 132 132" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="7"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="none"
                  stroke={simRunning ? '#38bdf8' : '#ffffff'}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                  style={{ transition: 'stroke-dashoffset 0.08s linear, stroke 0.25s ease' }}
                />
              </svg>
              <div className="uv-ring-center">
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{simProgress}%</div>
                <div style={{ fontSize: '0.7rem', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {simRunning ? 'Purifying' : 'Sanitized'}
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <div>
                  <span className="eyebrow" style={{ color: '#38bdf8', marginBottom: '4px' }}>
                    <Sparkles size={13} /> Interactive PureVis™ Simulator
                  </span>
                  <h3 className="heading-md">Test the 280nm UV-C optical cycle</h3>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setSimMode('standard')}
                    className={`hero-switch-pill ${simMode === 'standard' ? 'active' : ''}`}
                  >
                    Standard (60s)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimMode('adventure')}
                    className={`hero-switch-pill ${simMode === 'adventure' ? 'active' : ''}`}
                  >
                    Adventure (180s)
                  </button>
                </div>
              </div>

              <p style={{ color: '#c4c4cc', fontSize: '0.9rem', marginBottom: '18px', maxWidth: '640px' }}>
                {simRunning
                  ? `Emitting 280nm UV-C light in ${simMode === 'standard' ? 'Standard' : 'Adventure'} Mode — neutralizing microbial DNA (${simProgress}% complete).`
                  : simMode === 'standard'
                    ? 'Standard Mode delivers a rapid 60-second pulse for daily tap water and automated 2-hour self-cleaning.'
                    : 'Adventure Mode triples optical dosage for backcountry streams and high-turbidity travel sources.'}
              </p>

              <button type="button" onClick={startUvDemo} className="btn btn-white btn-sm" disabled={simRunning}>
                {simRunning ? <RotateCcw size={14} /> : <Play size={14} />}
                {simRunning ? 'Cycle In Progress...' : 'Run Optical Cycle Demo'}
              </button>
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      {/* Interactive Hydration Setup Finder */}
      <section className="section section-surface">
        <div className="container">
          <div className="finder-box">
            <div>
              <span className="eyebrow">Personalized Match</span>
              <h2 className="heading-lg" style={{ marginBottom: '10px' }}>
                Find your <span className="serif-italic">ideal</span> setup
              </h2>
              <p className="text-secondary" style={{ fontSize: '0.94rem', marginBottom: '22px' }}>
                Select your primary environment to match the right AERA vessel from our live catalog.
              </p>

              <div className="category-pills" style={{ marginBottom: '16px' }}>
                {FINDER_PROFILES.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setSelectedFinderId(profile.id)}
                    className={`pill-btn ${selectedFinderId === profile.id ? 'active' : ''}`}
                  >
                    {profile.label}
                  </button>
                ))}
              </div>

              <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                <strong>Why this fits:</strong> {activeFinder.reason}
              </p>
            </div>

            {recommendedProduct ? (
              <div key={recommendedProduct._id} className="finder-result-card stage-swap">
                <Link to={`/products/${recommendedProduct._id}`} className="finder-result-thumb">
                  <img
                    src={recommendedProduct.images?.[0] || '/images/bottle-obsidian.jpg'}
                    alt={recommendedProduct.name}
                  />
                </Link>
                <div>
                  <span className="eyebrow" style={{ marginBottom: '4px' }}>Recommended Match</span>
                  <Link to={`/products/${recommendedProduct._id}`} style={{ fontWeight: 600, fontSize: '1.05rem', display: 'block', marginBottom: '4px' }}>
                    {recommendedProduct.name}
                  </Link>
                  <div style={{ fontWeight: 700, marginBottom: '12px' }}>
                    {formatCurrency(recommendedProduct.price)}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={recommendedProduct.stock < 1}
                      onClick={() => addToCart(recommendedProduct, 1, recommendedProduct.colors?.[0] || '')}
                    >
                      <ShoppingBag size={14} /> Add to Bag
                    </button>
                    <Link to={`/products/${recommendedProduct._id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="finder-result-card">
                <p className="text-muted">Explore the full AERA catalog in the shop.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', marginBottom: '36px', flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">Customer Favorites</span>
              <h2 className="heading-lg">Best-Selling Essentials</h2>
            </div>
            <Link to="/shop?sort=popularity" className="btn btn-outline btn-sm">
              Browse Best Sellers <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading best sellers..." />
          ) : (
            <div className="grid-4">
              {bestSellers.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 70}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sustainability Section */}
      {settings.showSustainability && (
      <section className="section section-dark">
        <div className="container grid-2" style={{ alignItems: 'center', gap: '56px' }}>
          <div>
            <span className="eyebrow">Sustainability Impact</span>
            <h2 className="heading-lg" style={{ marginBottom: '20px' }}>
              One vessel. <span className="serif-italic">Hundreds</span> fewer disposable plastics.
            </h2>
            <p style={{ color: '#b4b4bc', lineHeight: 1.75, marginBottom: '30px' }}>
              Every minute, over one million single-use plastic bottles are purchased worldwide. By
              making crisp, purified water effortless anywhere, AERA drives a permanent shift away
              from disposable packaging—and dedicates 1% of revenue to clean watershed restoration.
            </p>
            <Link to="/about#sustainability" className="btn btn-white">
              Read Impact Report <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3" style={{ gap: '14px' }}>
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '24px 20px', background: 'rgba(255,255,255,0.03)' }}>
              <Droplets size={20} style={{ marginBottom: '14px', color: 'var(--accent-uv)' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>1,400+</div>
              <p style={{ color: '#a1a1aa', fontSize: '0.82rem', marginTop: '6px' }}>
                Plastic bottles displaced yearly per household.
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '24px 20px', background: 'rgba(255,255,255,0.03)' }}>
              <Leaf size={20} style={{ marginBottom: '14px', color: '#86efac' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>100%</div>
              <p style={{ color: '#a1a1aa', fontSize: '0.82rem', marginTop: '6px' }}>
                FSC-certified recyclable paperboard packaging.
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius-md)', padding: '24px 20px', background: 'rgba(255,255,255,0.03)' }}>
              <ShieldCheck size={20} style={{ marginBottom: '14px', color: '#e4e4e7' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>1%</div>
              <p style={{ color: '#a1a1aa', fontSize: '0.82rem', marginTop: '6px' }}>
                Annual revenue pledged to clean water initiatives.
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto 44px' }}>
            <span className="eyebrow">Verified Owners</span>
            <h2 className="heading-lg">
              Elevated <span className="serif-italic">daily</span> rituals
            </h2>
          </div>

          <div className="grid-3">
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.author} delay={idx * 80}>
                <div className="testimonial-card" style={{ height: '100%' }}>
                  <p style={{ fontSize: '1rem', lineHeight: 1.72 }}>“{item.quote}”</p>
                  <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.author}</div>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>{item.role}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      {settings.showNewsletter && (
      <section className="section-sm section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
          <span className="eyebrow">AERA Dispatch</span>
          <h2 className="heading-md" style={{ marginBottom: '10px' }}>
            Product releases &amp; hydration research
          </h2>
          <p className="text-secondary" style={{ fontSize: '0.93rem', marginBottom: '26px' }}>
            Occasional dispatches on new hardware, limited finishes, and sustainability milestones.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterStatus) setNewsletterStatus('');
              }}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="form-input"
              style={{ flex: '1 1 260px', maxWidth: '340px', borderRadius: 'var(--radius-full)' }}
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
          {newsletterStatus === 'success' && (
            <p style={{ marginTop: '12px', fontSize: '0.86rem', color: 'var(--status-success)' }}>
              Thank you — you are on the AERA dispatch list.
            </p>
          )}
        </div>
      </section>
      )}
    </div>
  );
};

export default HomePage;
