import { useEffect, useState } from "react";
import { Save, RefreshCw, Settings, Bell, Building2, Shield } from "lucide-react";
import { apiFetch, apiUrl } from "../api";

const defaultSettings = {
  companyName: "PSA inventery",
  email: "",
  phone: "",
  address: "",
  currency: "PKR",
  dateFormat: "DD/MM/YYYY",
  lowStockLimit: 5,
  lowStockAlert: true,
  orderNotifications: true,
  shipmentNotifications: true,
  emailNotifications: false,
};

function normalizeSettings(value = {}) {
  return {
    ...defaultSettings,
    ...value,
    companyName: ["Sam Inventory", "Sam Inventory Management"].includes(value.companyName || value.businessName)
      ? defaultSettings.companyName
      : value.companyName || value.businessName || defaultSettings.companyName,
  };
}

function SettingsManager() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSettings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch(apiUrl("settings"));
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Settings could not be loaded.");
      setSettings(normalizeSettings(data));
    } catch (loadError) {
      try {
        const localSettings = localStorage.getItem("samInventorySettings");
        if (localSettings) setSettings(normalizeSettings(JSON.parse(localSettings)));
      } catch {
        // Keep the defaults visible if saved browser settings are unreadable.
      }
      setError(loadError.message || "Could not connect to the settings service.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Loading preferences from the API after mount is required to populate this screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setSettings((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
    setMessage("");
    setError("");
  };

  const saveSettings = async (nextSettings, successMessage) => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await apiFetch(apiUrl("settings"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...nextSettings, businessName: nextSettings.companyName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Settings could not be saved.");
      const saved = normalizeSettings(data);
      setSettings(saved);
      localStorage.setItem("samInventorySettings", JSON.stringify(saved));
      setMessage(successMessage);
    } catch (saveError) {
      setError(saveError.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    saveSettings(settings, "Settings saved to your inventory database.");
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    saveSettings(defaultSettings, "Settings restored to their defaults.");
  };

  return (
    <div className="module-page inventory-page settings-page">
      <div className="module-toolbar">
        <div>
          <h1>Workspace Settings</h1>
          <p>Manage your company details and workspace preferences.</p>
        </div>
        <button type="button" className="finance-refresh-button" onClick={loadSettings} disabled={loading || saving}>
          <RefreshCw size={16} /> {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      <div className="inventory-heading">
        <div>
          <h2>Company &amp; Preferences</h2>
          <p>Manage company details, regional formatting, and notifications.</p>
        </div>
      </div>

      {message && <div className="inventory-message success-message" role="status">{message}</div>}
      {error && <div className="order-error-message" role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="inventory-card">
          <div className="inventory-card-title"><Building2 size={19} /><h3>Company Information</h3></div>
          <div className="inventory-form-grid">
            <div className="inventory-field"><label htmlFor="companyName">Company name</label><input id="companyName" name="companyName" value={settings.companyName} onChange={handleChange} required /></div>
            <div className="inventory-field"><label htmlFor="companyEmail">Company email</label><input id="companyEmail" type="email" name="email" value={settings.email} onChange={handleChange} /></div>
            <div className="inventory-field"><label htmlFor="companyPhone">Company phone</label><input id="companyPhone" type="tel" name="phone" value={settings.phone} onChange={handleChange} /></div>
            <div className="inventory-field"><label htmlFor="companyAddress">Company address</label><input id="companyAddress" name="address" value={settings.address} onChange={handleChange} /></div>
          </div>
        </div>

        <div className="inventory-card">
          <div className="inventory-card-title"><Settings size={19} /><h3>General Preferences</h3></div>
          <div className="inventory-form-grid">
            <div className="inventory-field"><label htmlFor="currency">Currency</label><select id="currency" name="currency" value={settings.currency} onChange={handleChange}><option value="PKR">Pakistani Rupee (PKR)</option><option value="USD">US Dollar (USD)</option><option value="EUR">Euro (EUR)</option><option value="GBP">British Pound (GBP)</option></select></div>
            <div className="inventory-field"><label htmlFor="dateFormat">Date format</label><select id="dateFormat" name="dateFormat" value={settings.dateFormat} onChange={handleChange}><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option><option value="YYYY-MM-DD">YYYY-MM-DD</option></select></div>
            <div className="inventory-field"><label htmlFor="lowStockLimit">Low stock threshold</label><input id="lowStockLimit" type="number" min="0" name="lowStockLimit" value={settings.lowStockLimit} onChange={handleChange} /></div>
          </div>
        </div>

        <div className="inventory-card">
          <div className="inventory-card-title"><Bell size={19} /><h3>Notification Preferences</h3></div>
          <div className="settings-options">
            {[
              ["lowStockAlert", "Low stock alerts", "Show alerts when products reach the stock threshold."],
              ["orderNotifications", "Order notifications", "Enable notices about order updates."],
              ["shipmentNotifications", "Shipment notifications", "Enable notices about shipment updates."],
              ["emailNotifications", "Email notifications", "Enable email notification preferences."],
            ].map(([name, title, description]) => (
              <label className="settings-option" key={name}>
                <span><strong>{title}</strong><small>{description}</small></span>
                <input type="checkbox" name={name} checked={Boolean(settings[name])} onChange={handleChange} />
              </label>
            ))}
          </div>
        </div>

        <div className="inventory-card">
          <div className="inventory-card-title"><Shield size={19} /><h3>Account Information</h3></div>
          <p className="settings-info-text">These preferences are stored with your inventory data and are available when you open the system from another browser.</p>
        </div>

        <div className="inventory-form-buttons">
          <button type="submit" className="inventory-submit-button" disabled={loading || saving}><Save size={16} />{saving ? "Saving…" : "Save Settings"}</button>
          <button type="button" className="inventory-cancel-button" onClick={handleReset} disabled={loading || saving}><RefreshCw size={16} />Reset Settings</button>
        </div>
      </form>
    </div>
  );
}

export default SettingsManager;
