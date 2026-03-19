/**
 * Settings Page Component
 */
const SettingsPage = {
  render() {
    const settings = Store.get('settings');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-description">Configure API keys, preferences, and integrations</p>
        </div>
      </div>

      <div class="card">
        <!-- AI Provider Settings -->
        <div class="settings-section">
          <h3><i class="fas fa-robot"></i> AI Provider Configuration</h3>

          <div class="form-group">
            <label class="form-label">Default AI Provider</label>
            <select class="form-select" id="settings-ai-provider" onchange="SettingsPage.updateSetting('aiProvider', this.value)">
              <option value="kive" ${settings.aiProvider === 'kive' ? 'selected' : ''}>Kive.AI</option>
              <option value="nanoBanana" ${settings.aiProvider === 'nanoBanana' ? 'selected' : ''}>Nano Banana Pro</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Kive.AI API Key</label>
            <div class="api-key-input">
              <input type="password" class="form-input" id="kive-api-key"
                     value="${Utils.escapeHtml(settings.kiveApiKey)}"
                     placeholder="Enter your Kive.AI API key...">
              <button class="btn btn-secondary" onclick="SettingsPage.toggleKeyVisibility('kive-api-key')">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn btn-primary" onclick="SettingsPage.saveApiKey('kiveApiKey', 'kive-api-key')">Save</button>
            </div>
            <div class="form-help">Get your API key from <a href="https://kive.ai" target="_blank" rel="noopener">kive.ai</a></div>
          </div>

          <div class="form-group">
            <label class="form-label">Nano Banana Pro API Key</label>
            <div class="api-key-input">
              <input type="password" class="form-input" id="nanoBanana-api-key"
                     value="${Utils.escapeHtml(settings.nanoBananaApiKey)}"
                     placeholder="Enter your Nano Banana Pro API key...">
              <button class="btn btn-secondary" onclick="SettingsPage.toggleKeyVisibility('nanoBanana-api-key')">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn btn-primary" onclick="SettingsPage.saveApiKey('nanoBananaApiKey', 'nanoBanana-api-key')">Save</button>
            </div>
            <div class="form-help">Get your API key from Nano Banana Pro dashboard</div>
          </div>
        </div>

        <!-- Social Platform Connections -->
        <div class="settings-section">
          <h3><i class="fas fa-share-nodes"></i> Social Platform Connections</h3>
          <p class="text-sm text-muted mb-2">Connect your social media accounts to enable direct posting.</p>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${this._renderPlatformConnection('instagram', 'Instagram', settings)}
            ${this._renderPlatformConnection('linkedin', 'LinkedIn', settings)}
            ${this._renderPlatformConnection('facebook', 'Facebook', settings)}
          </div>
        </div>

        <!-- Preferences -->
        <div class="settings-section">
          <h3><i class="fas fa-sliders"></i> Preferences</h3>

          <div class="form-group">
            <label class="form-label">Default Platform</label>
            <select class="form-select" id="settings-default-platform" onchange="SettingsPage.updateSetting('defaultPlatform', this.value)">
              <option value="instagram" ${settings.defaultPlatform === 'instagram' ? 'selected' : ''}>Instagram</option>
              <option value="linkedin" ${settings.defaultPlatform === 'linkedin' ? 'selected' : ''}>LinkedIn</option>
              <option value="facebook" ${settings.defaultPlatform === 'facebook' ? 'selected' : ''}>Facebook</option>
            </select>
          </div>

          <div class="flex items-center justify-between" style="padding: 12px 0;">
            <div>
              <div style="font-size: 14px; font-weight: 500;">Auto-save</div>
              <div style="font-size: 12px; color: var(--gray-500);">Automatically save changes to local storage</div>
            </div>
            <label class="toggle">
              <input type="checkbox" ${settings.autoSave ? 'checked' : ''} onchange="SettingsPage.updateSetting('autoSave', this.checked)">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Data Management -->
        <div class="settings-section">
          <h3><i class="fas fa-database"></i> Data Management</h3>

          <div class="flex gap-1 flex-wrap">
            <button class="btn btn-secondary" onclick="SettingsPage.exportData()">
              <i class="fas fa-download"></i> Export All Data
            </button>
            <button class="btn btn-secondary" onclick="document.getElementById('import-file').click()">
              <i class="fas fa-upload"></i> Import Data
            </button>
            <button class="btn btn-danger" onclick="SettingsPage.clearData()">
              <i class="fas fa-trash"></i> Clear All Data
            </button>
          </div>
          <input type="file" id="import-file" accept=".json" style="display:none" onchange="SettingsPage.importData(event)">
        </div>
      </div>
    `;
  },

  _renderPlatformConnection(platform, name, settings) {
    const connected = settings[`${platform}Connected`];

    return `
      <div class="flex items-center justify-between" style="padding: 16px; background: var(--gray-50); border-radius: var(--border-radius-sm);">
        <div class="flex items-center gap-1">
          <i class="fab ${Utils.platformIcon(platform)}" style="font-size: 24px; color: ${Utils.platformColor(platform)};"></i>
          <div>
            <div style="font-size: 14px; font-weight: 500;">${name}</div>
            <div style="font-size: 12px; color: ${connected ? 'var(--success)' : 'var(--gray-500)'};">
              ${connected ? 'Connected' : 'Not connected'}
            </div>
          </div>
        </div>
        <button class="btn ${connected ? 'btn-secondary' : 'btn-primary'} btn-sm"
                onclick="SettingsPage.togglePlatform('${platform}')">
          ${connected ? 'Disconnect' : 'Connect'}
        </button>
      </div>
    `;
  },

  updateSetting(key, value) {
    Store.set(`settings.${key}`, value);
    Utils.showToast('Setting updated', 'success');
  },

  saveApiKey(settingKey, inputId) {
    const value = document.getElementById(inputId).value;
    Store.set(`settings.${settingKey}`, value);
    Utils.showToast('API key saved!', 'success');
  },

  toggleKeyVisibility(inputId) {
    const input = document.getElementById(inputId);
    input.type = input.type === 'password' ? 'text' : 'password';
  },

  togglePlatform(platform) {
    const key = `settings.${platform}Connected`;
    const current = Store.get(key);
    Store.set(key, !current);

    if (!current) {
      Utils.showToast(`${platform} connected! (Demo mode - connect via platform API in production)`, 'success');
    } else {
      Utils.showToast(`${platform} disconnected`, 'info');
    }
    App.renderCurrentPage();
  },

  exportData() {
    const data = JSON.stringify(Store._state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-content-manager-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast('Data exported!', 'success');
  },

  async importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      Store._state = Store._deepMerge(Store._state, data);
      Store._persist();
      Utils.showToast('Data imported successfully!', 'success');
      App.renderCurrentPage();
    } catch (err) {
      Utils.showToast('Failed to import data. Check file format.', 'error');
    }
    e.target.value = '';
  },

  clearData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.removeItem('social-content-manager');
      location.reload();
    }
  }
};
