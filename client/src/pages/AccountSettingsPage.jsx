import { useEffect, useState } from 'react';
import { Bell, Lock, Save, User } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/validators';

const AccountSettingsPage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [prefs, setPrefs] = useState({
    orderUpdates: true,
    newsletter: false,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        postalCode: user.address?.postalCode || '',
      });
      setPrefs({
        orderUpdates: user.preferences?.orderUpdates ?? true,
        newsletter: user.preferences?.newsletter ?? false,
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    if (profileForm.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        address: {
          street: profileForm.street.trim(),
          city: profileForm.city.trim(),
          state: profileForm.state.trim(),
          postalCode: profileForm.postalCode.trim(),
        },
      });
      showToast('Profile and address settings saved.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save profile settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');

    if (!passwordForm.currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile({ preferences: prefs });
      showToast('Notification preferences updated.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save preferences.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '920px' }}>
        <span className="eyebrow">Account</span>
        <h1 className="heading-xl" style={{ marginBottom: '10px' }}>Account Settings</h1>
        <p className="text-secondary" style={{ marginBottom: '30px' }}>
          Manage your saved shipping details, password security, and notification preferences.
        </p>

        <div className="category-pills" role="tablist" style={{ marginBottom: '28px' }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`pill-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => { setActiveTab('profile'); setError(''); }}
          >
            <User size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            Profile &amp; Address
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'security'}
            className={`pill-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => { setActiveTab('security'); setError(''); }}
          >
            <Lock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            Password &amp; Security
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notifications'}
            className={`pill-btn ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => { setActiveTab('notifications'); setError(''); }}
          >
            <Bell size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            Notifications
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="panel-card" style={{ padding: '32px' }}>
            <h2 className="heading-md" style={{ marginBottom: '18px' }}>Profile &amp; Default Shipping Address</h2>

            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" value={user?.email || ''} disabled />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                className="form-input"
                value={profileForm.street}
                onChange={(e) => setProfileForm((p) => ({ ...p, street: e.target.value }))}
              />
            </div>

            <div className="grid-3" style={{ gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  className="form-input"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input
                  className="form-input"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Postal Code</label>
                <input
                  className="form-input"
                  value={profileForm.postalCode}
                  onChange={(e) => setProfileForm((p) => ({ ...p, postalCode: e.target.value }))}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save Profile Settings'}
            </button>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handleUpdatePassword} className="panel-card" style={{ padding: '32px' }}>
            <h2 className="heading-md" style={{ marginBottom: '18px' }}>Change Password</h2>

            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                autoComplete="current-password"
              />
            </div>

            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  autoComplete="new-password"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Lock size={15} /> {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {activeTab === 'notifications' && (
          <form onSubmit={handleSavePreferences} className="panel-card" style={{ padding: '32px' }}>
            <h2 className="heading-md" style={{ marginBottom: '18px' }}>Communication Preferences</h2>

            <div style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={prefs.orderUpdates}
                  onChange={(e) => setPrefs((p) => ({ ...p, orderUpdates: e.target.checked }))}
                  style={{ marginTop: '4px' }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>Order &amp; Shipment Updates</div>
                  <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                    Receive notifications when your order moves from processing to shipped and delivered.
                  </div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={prefs.newsletter}
                  onChange={(e) => setPrefs((p) => ({ ...p, newsletter: e.target.checked }))}
                  style={{ marginTop: '4px' }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>Product Releases &amp; Research Dispatches</div>
                  <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                    Occasional updates on new hydration hardware, replacement filter reminders, and limited editions.
                  </div>
                </div>
              </label>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default AccountSettingsPage;
