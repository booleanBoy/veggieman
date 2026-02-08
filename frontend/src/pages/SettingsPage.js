import React, { useState, useEffect } from 'react';
import { getSettings, updateSettings } from '../api/api';

function SettingsPage() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      setWebhookUrl(response.data.webhook_url || '');
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load settings' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      await updateSettings(webhookUrl);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save settings' });
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading settings...</div>;
  }

  return (
    <div>
      <h1>Settings</h1>
      
      {message && (
        <div className={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </div>
      )}

      <div className="card">
        <h2>Webhook Configuration</h2>
        <p>Configure the Home Assistant webhook URL to receive daily notifications for watering and harvesting tasks.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Webhook URL</label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-home-assistant-url/api/webhook/your-webhook-id"
            />
            <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
              Example: https://homeassistant.local:8123/api/webhook/veggieman_notifications
            </small>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>About Notifications</h2>
        <p>
          The system will check your plants every day at 7:00 AM (Europe/Amsterdam timezone) and send webhook notifications for:
        </p>
        <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
          <li><strong>Watering tasks:</strong> When a plant's next watering date is today</li>
          <li><strong>Harvest tasks:</strong> When a plant reaches its expected harvest date</li>
        </ul>
        <p style={{ marginTop: '15px' }}>
          Only plants with status "planted" or "growing" will be checked for notifications.
        </p>
      </div>
    </div>
  );
}

export default SettingsPage;
