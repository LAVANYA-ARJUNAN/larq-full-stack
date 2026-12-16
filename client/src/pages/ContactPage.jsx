import { useState } from 'react';
import { Building2, ChevronDown, Clock, Mail, MapPin, Package, Phone, Send } from 'lucide-react';
import { submitContactMessage } from '../services/contactService';
import { getApiErrorMessage, validateEmail } from '../utils/validators';
import { useToast } from '../context/ToastContext';
import useSettings from '../hooks/useSettings';

const FAQS = [
  {
    q: 'How often does the PureVis™ UV-C cap sanitize my bottle?',
    a: 'Every two hours, your cap automatically activates a gentle 10-second maintenance cycle to keep both water and inner steel walls fresh. Press the cap once for a full 60-second Standard cycle or double-press for Adventure Mode.',
  },
  {
    q: 'How long does one USB-C charge last?',
    a: 'Under normal daily usage (1–2 full cycles plus automated 2-hour maintenance pulses), a single USB-C charge lasts up to 30 days.',
  },
  {
    q: 'When should I replace Nano Zero filter cartridges?',
    a: 'We recommend replacing Nano Zero pitcher and straw cartridges every 3 months or after filtering approximately 150 liters (40 gallons) of water.',
  },
  {
    q: 'What is covered under the 2-year AERA hardware warranty?',
    a: 'Our warranty covers any manufacturing defects in the UV-C quartz cap, battery performance, vacuum insulation seal, and electronics for two full years from your order date.',
  },
  {
    q: 'How can I track or modify an order I just placed?',
    a: 'Sign in and visit your Profile & Orders page to view live order statuses from Pending through Delivered, or message our concierge desk below with your order ID.',
  },
];

const ContactPage = () => {
  const { showToast } = useToast();
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [serverError, setServerError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!validateEmail(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      next.subject = 'Please enter a subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await submitContactMessage(form);
      setSuccessMsg(data.message);
      showToast('Message sent successfully.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to send message.');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const iconBoxStyle = {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-light)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };

  return (
    <div>
      {/* Section 1: Concierge Hero Header */}
      <section className="section-sm section-surface" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '28px', flexWrap: 'wrap' }}>
          <div style={{ maxWidth: '640px' }}>
            <span className="eyebrow">Concierge Support</span>
            <h1 className="heading-xl" style={{ marginBottom: '12px' }}>
              How can we <span className="serif-italic">help</span> today?
            </h1>
            <p className="text-secondary" style={{ lineHeight: 1.75 }}>
              Reach our San Francisco product specialists for order assistance, warranty claims,
              filtration guidance, or corporate partnerships.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem' }}>
              <Clock size={17} /> <span>&lt; 24h Email Response</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem' }}>
              <Package size={17} /> <span>2-Year Warranty Desk</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Direct Contact Channels + Form */}
      <section className="section">
        <div className="container">
          <div className="two-col-layout" style={{ gap: '56px' }}>
            <div>
              <span className="eyebrow">Direct Channels</span>
              <h2 className="heading-lg" style={{ marginBottom: '16px' }}>Connect with our team</h2>
              <p className="text-secondary" style={{ marginBottom: '34px', maxWidth: '460px', lineHeight: 1.75 }}>
                Every inquiry goes directly to an in-house hardware specialist—never an automated
                script.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={iconBoxStyle}>
                    <Mail size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Email</div>
                    <div className="text-secondary" style={{ fontSize: '0.9rem' }}>{settings.supportEmail}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={iconBoxStyle}>
                    <Phone size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Phone</div>
                    <div className="text-secondary" style={{ fontSize: '0.9rem' }}>{settings.supportPhone}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={iconBoxStyle}>
                    <MapPin size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Studio &amp; Lab</div>
                    <div className="text-secondary" style={{ fontSize: '0.9rem' }}>{settings.studioAddress}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel-card" style={{ padding: '38px' }}>
              <h2 className="heading-md" style={{ marginBottom: '22px' }}>Send a message</h2>

              {successMsg && <div className="alert alert-success">{successMsg}</div>}
              {serverError && <div className="alert alert-error">{serverError}</div>}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="contact-name" className="form-label">Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Alex Rivera"
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-email" className="form-label">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="alex@example.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-subject" className="form-label">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    className="form-input"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Order inquiry or product support"
                  />
                  {errors.subject && <span className="form-error">{errors.subject}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message" className="form-label">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-textarea"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="How can we help?"
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  <Send size={16} />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive FAQ Accordion */}
      <section className="section section-surface" style={{ borderTop: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span className="eyebrow">Knowledge Base</span>
            <h2 className="heading-lg">Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="panel-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      padding: '20px 24px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '16px',
                      textAlign: 'left',
                      fontWeight: 600,
                      fontSize: '0.98rem',
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 24px 20px', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Corporate & Wholesale Inquiries */}
      <section className="section-sm">
        <div className="container">
          <div className="grid-2">
            <div className="panel-card" style={{ padding: '32px' }}>
              <Building2 size={22} style={{ marginBottom: '12px' }} />
              <h3 className="heading-md" style={{ marginBottom: '8px' }}>Corporate &amp; Studio Gifting</h3>
              <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                Custom laser-engraved AERA bottles for teams, conferences, and hospitality suites
                starting at 25 units. Mention “Corporate Gifting” in the form above.
              </p>
            </div>
            <div className="panel-card" style={{ padding: '32px' }}>
              <Package size={22} style={{ marginBottom: '12px' }} />
              <h3 className="heading-md" style={{ marginBottom: '8px' }}>Retail &amp; Architectural Partners</h3>
              <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                Interested in carrying AERA PureVis™ hardware in your design store or studio? Reach
                our partner desk via email at {settings.supportEmail}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
