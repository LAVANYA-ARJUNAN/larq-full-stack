import { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import useSettings from '../../hooks/useSettings';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../utils/validators';

const AdminSettingsPage = () => {
  const { settings, saveSettings, resetSettings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSettings({
        brandName: form.brandName,
        tagline: form.tagline,
        announcementEnabled: form.announcementEnabled,
        announcementText: form.announcementText,
        supportEmail: form.supportEmail,
        supportPhone: form.supportPhone,
        studioAddress: form.studioAddress,
        freeShippingThreshold: Number(form.freeShippingThreshold),
        shippingFee: Number(form.shippingFee),
        taxRatePercent: Number(form.taxRatePercent),
        showNewsletter: form.showNewsletter,
        showSustainability: form.showSustainability,
        maintenanceBanner: form.maintenanceBanner,
        footerNote: form.footerNote,
      });
      showToast('Website settings saved and applied live.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to save website settings.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Restore all website settings back to their default values?')) return;
    setResetting(true);
    setError('');
    try {
      await resetSettings();
      showToast('Website settings restored to defaults.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to reset settings.'));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px', flexWrap: 'wrap', marginBottom: '26px' }}>
        <div>
          <span className="eyebrow">Configuration</span>
          <h1 className="heading-lg">Website Settings</h1>
          <p className="text-secondary" style={{ fontSize: '0.92rem', marginTop: '4px' }}>
            Changes saved here apply immediately across the storefront, checkout calculations, and footer.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          className="btn btn-outline btn-sm"
        >
          <RotateCcw size={14} /> {resetting ? 'Restoring...' : 'Restore Defaults'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSave} style={{ display: 'grid', gap: '24px' }}>
        {/* Brand & Announcement */}
        <div className="panel-card">
          <h2 className="heading-md" style={{ marginBottom: '18px' }}>Brand &amp; Announcement Bar</h2>
          <div className="grid-2" style={{ gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Brand Name</label>
              <input
                className="form-input"
                value={form.brandName || ''}
                onChange={(e) => handleChange('brandName', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tagline</label>
              <input
                className="form-input"
                value={form.tagline || ''}
                onChange={(e) => handleChange('tagline', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 500, marginBottom: '10px' }}>
              <input
                type="checkbox"
                checked={Boolean(form.announcementEnabled)}
                onChange={(e) => handleChange('announcementEnabled', e.target.checked)}
              />
              Show Top Announcement Bar
            </label>
            <input
              className="form-input"
              value={form.announcementText || ''}
              onChange={(e) => handleChange('announcementText', e.target.value)}
              placeholder="Announcement banner message..."
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Notice / Maintenance Banner (leave blank to hide)</label>
            <input
              className="form-input"
              value={form.maintenanceBanner || ''}
              onChange={(e) => handleChange('maintenanceBanner', e.target.value)}
              placeholder="e.g. Holiday shipping cutoff: Dec 20 at 5pm PST"
            />
          </div>
        </div>

        {/* Commerce Rules */}
        <div className="panel-card">
          <h2 className="heading-md" style={{ marginBottom: '6px' }}>Shipping &amp; Tax Rules</h2>
          <p className="text-muted" style={{ fontSize: '0.84rem', marginBottom: '18px' }}>
            Used live in the shopping bag, checkout summary, and server-side order total validation.
          </p>

          <div className="grid-3" style={{ gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Free Shipping Threshold ($)</label>
              <input
                type="number"
                min="0"
                step="1"
                className="form-input"
                value={form.freeShippingThreshold ?? 100}
                onChange={(e) => handleChange('freeShippingThreshold', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Standard Shipping Fee ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input"
                value={form.shippingFee ?? 10}
                onChange={(e) => handleChange('shippingFee', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tax Rate (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                className="form-input"
                value={form.taxRatePercent ?? 8}
                onChange={(e) => handleChange('taxRatePercent', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Contact & Storefront Sections */}
        <div className="panel-card">
          <h2 className="heading-md" style={{ marginBottom: '18px' }}>Support Info &amp; Storefront Sections</h2>

          <div className="grid-2" style={{ gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Support Email</label>
              <input
                type="email"
                className="form-input"
                value={form.supportEmail || ''}
                onChange={(e) => handleChange('supportEmail', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Support Phone</label>
              <input
                className="form-input"
                value={form.supportPhone || ''}
                onChange={(e) => handleChange('supportPhone', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Studio / Lab Address</label>
            <input
              className="form-input"
              value={form.studioAddress || ''}
              onChange={(e) => handleChange('studioAddress', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Footer Note</label>
            <input
              className="form-input"
              value={form.footerNote || ''}
              onChange={(e) => handleChange('footerNote', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', paddingTop: '6px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={Boolean(form.showSustainability)}
                onChange={(e) => handleChange('showSustainability', e.target.checked)}
              />
              Display Sustainability Section on Home
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={Boolean(form.showNewsletter)}
                onChange={(e) => handleChange('showNewsletter', e.target.checked)}
              />
              Display Newsletter Dispatch on Home
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
