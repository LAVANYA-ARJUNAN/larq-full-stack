import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Globe2, Sparkles } from 'lucide-react';
import Reveal from '../components/Reveal';

const MILESTONES = [
  {
    year: '2022',
    title: 'Optical Prototype',
    desc: 'Built our first solid-state 280nm UV-C quartz cap inside a San Francisco industrial lab.',
  },
  {
    year: '2023',
    title: 'PureVis™ Series 1',
    desc: 'Launched double-wall 18/8 vacuum-insulated bottles with automated 2-hour self-cleaning.',
  },
  {
    year: '2024',
    title: 'Nano Zero Carafe',
    desc: 'Introduced borosilicate pitchers pairing dual-stage filtration with UV-C reservoir sanitization.',
  },
  {
    year: '2026',
    title: 'Series 2 Ecosystem',
    desc: 'Expanded into modular ceramic-lined tumblers, travel filters, and 100% recycled sleeves.',
  },
];

const AboutPage = () => {
  return (
    <div>
      {/* Section 1: Dark Editorial Header */}
      <section className="section section-dark">
        <div className="container" style={{ maxWidth: '880px' }}>
          <span className="eyebrow">
            <span className="uv-dot" /> Our Story &amp; Engineering
          </span>
          <h1 className="heading-xl" style={{ marginBottom: '22px' }}>
            Rethinking hydration through <span className="serif-italic">optical</span> precision.
          </h1>
          <p style={{ color: '#c4c4cc', fontSize: '1.1rem', lineHeight: 1.78 }}>
            AERA began with a clear observation: people carry reusable vessels to protect their
            health and the planet, yet conventional bottles silently harbor odor and biofilm within
            days. We united optical physicists and industrial designers to engineer self-cleaning
            vessels that make pristine water effortless.
          </p>
        </div>
      </section>

      {/* Section 2: Lab Verification Strip */}
      <section className="section-sm section-surface" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="grid-4">
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>99.99%</div>
              <div className="text-muted" style={{ fontSize: '0.84rem' }}>Bio-contaminant neutralization</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>280 nm</div>
              <div className="text-muted" style={{ fontSize: '0.84rem' }}>Mercury-free UV-C wavelength</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>18 / 8</div>
              <div className="text-muted" style={{ fontSize: '0.84rem' }}>Electropolished medical steel</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>0% BPA</div>
              <div className="text-muted" style={{ fontSize: '0.84rem' }}>Zero phthalates or VOC coatings</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Mission & Vision */}
      <section className="section">
        <div className="container grid-2" style={{ gap: '56px', alignItems: 'center' }}>
          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-light)', aspectRatio: '16 / 10', background: 'var(--bg-surface)' }}>
            <img
              src="/images/about-editorial.jpg"
              alt="AERA sunlit Scandinavian studio carafe"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <span className="eyebrow">01 / Mission</span>
              <h2 className="heading-md" style={{ marginBottom: '10px' }}>
                Elevate everyday hydration without disposable waste.
              </h2>
              <p className="text-secondary" style={{ lineHeight: 1.75 }}>
                We make clean, safe drinking water accessible from any tap or trailhead by combining
                automated UV-C optical sanitization with high-efficiency nano filtration.
              </p>
            </div>
            <div>
              <span className="eyebrow">02 / Vision</span>
              <h2 className="heading-md" style={{ marginBottom: '10px' }}>
                A future free from single-use plastic bottles.
              </h2>
              <p className="text-secondary" style={{ lineHeight: 1.75 }}>
                Hardware designed to last for decades—crafted from modular components, medical-grade
                18/8 steel, and 100% recyclable FSC-certified packaging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Product Innovation */}
      <section className="section section-surface">
        <div className="container">
          <div style={{ maxWidth: '640px', marginBottom: '44px' }}>
            <span className="eyebrow">Product Innovation</span>
            <h2 className="heading-lg">
              Where solid-state physics meets <span className="serif-italic">daily</span> utility
            </h2>
          </div>

          <div className="grid-3">
            <div className="panel-card" style={{ padding: '32px' }}>
              <Sparkles size={22} style={{ marginBottom: '18px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>280nm UV-C LED</h3>
              <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.7 }}>
                Mercury-free solid-state UV-C emitters disrupt microbial DNA in 60 seconds, with
                automated maintenance pulses every two hours.
              </p>
            </div>
            <div className="panel-card" style={{ padding: '32px' }}>
              <Cpu size={22} style={{ marginBottom: '18px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>Nano Zero Filtration</h3>
              <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.7 }}>
                Dual-stage activated carbon and ion-exchange media target PFAS, heavy metals,
                chlorine, and microplastics while retaining natural minerals.
              </p>
            </div>
            <div className="panel-card" style={{ padding: '32px' }}>
              <Globe2 size={22} style={{ marginBottom: '18px' }} />
              <h3 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>IPX7 Sealed Electronics</h3>
              <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.7 }}>
                Waterproof USB-C charging ports and precision-machined silicone gaskets ensure reliable
                operation in the studio or backcountry.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Milestones Timeline */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: '580px', marginBottom: '36px' }}>
            <span className="eyebrow">Evolution</span>
            <h2 className="heading-lg">Engineering Milestones</h2>
          </div>

          <div className="grid-4">
            {MILESTONES.map((m, idx) => (
              <Reveal key={m.year} delay={idx * 75}>
                <div className="panel-card" style={{ padding: '26px', height: '100%' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
                    {m.year}
                  </div>
                  <h3 style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '8px' }}>{m.title}</h3>
                  <p className="text-secondary" style={{ fontSize: '0.88rem', lineHeight: 1.65 }}>
                    {m.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Sustainability & Why Choose AERA */}
      <section id="sustainability" className="section section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="container grid-2" style={{ gap: '48px', alignItems: 'center' }}>
          <div>
            <span className="eyebrow">Sustainability</span>
            <h2 className="heading-lg" style={{ marginBottom: '16px' }}>
              Responsible from raw alloy to <span className="serif-italic">doorstep</span>.
            </h2>
            <p className="text-secondary" style={{ marginBottom: '18px', lineHeight: 1.78 }}>
              Every AERA vessel replaces hundreds of single-use plastic bottles each year. Our powder
              coatings are VOC-free, our sleeves use 100% recycled ocean-bound nylon, and every box is
              printed with soy-based inks on FSC-certified paperboard.
            </p>
          </div>

          <div className="panel-card" style={{ padding: '34px' }}>
            <span className="eyebrow">Why Choose AERA</span>
            <h3 className="heading-md" style={{ marginBottom: '20px' }}>Built without shortcuts</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                'Independently tested 99.99% sanitization efficacy',
                'BPA-free, phthalate-free, medical-grade 18/8 stainless steel',
                '2-year limited hardware warranty & responsive support',
                'Complimentary express shipping on orders over $100',
              ].map((point) => (
                <li key={point} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.94rem' }}>
                  <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: '26px' }}>
              <Link to="/shop" className="btn btn-primary">
                Shop AERA Collection <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
