/**
 * Brand Kit Page Component
 * Manage brand visual identity, guidelines, logos, and fonts
 */
const BrandPage = {
  _activeTab: 'colors',

  render() {
    const brand = Store.get('brand');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Brand Kit</h1>
          <p class="page-description">Manage your brand visual identity, guidelines, logos, and fonts</p>
        </div>
        <button class="btn btn-primary" onclick="BrandPage.saveBrandKit()">
          <i class="fas fa-save"></i> Save Changes
        </button>
      </div>

      <!-- Brand Name -->
      <div class="card mb-3">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Brand Name</label>
            <input type="text" class="form-input" id="brand-name" value="${Utils.escapeHtml(brand.name)}">
          </div>
          <div class="form-group">
            <label class="form-label">Brand Tagline</label>
            <input type="text" class="form-input" id="brand-tagline" value="${Utils.escapeHtml(brand.tagline)}" placeholder="Your brand tagline...">
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button class="tab ${this._activeTab === 'colors' ? 'active' : ''}" onclick="BrandPage.setTab('colors')">
          <i class="fas fa-palette"></i> Colors
        </button>
        <button class="tab ${this._activeTab === 'fonts' ? 'active' : ''}" onclick="BrandPage.setTab('fonts')">
          <i class="fas fa-font"></i> Typography
        </button>
        <button class="tab ${this._activeTab === 'logos' ? 'active' : ''}" onclick="BrandPage.setTab('logos')">
          <i class="fas fa-shapes"></i> Logos
        </button>
        <button class="tab ${this._activeTab === 'guidelines' ? 'active' : ''}" onclick="BrandPage.setTab('guidelines')">
          <i class="fas fa-book"></i> Guidelines
        </button>
        <button class="tab ${this._activeTab === 'hashtags' ? 'active' : ''}" onclick="BrandPage.setTab('hashtags')">
          <i class="fas fa-hashtag"></i> Hashtags
        </button>
      </div>

      ${this._renderTabContent(brand)}
    `;
  },

  _renderTabContent(brand) {
    switch (this._activeTab) {
      case 'colors': return this._renderColors(brand.colors);
      case 'fonts': return this._renderFonts(brand.fonts);
      case 'logos': return this._renderLogos(brand.logos);
      case 'guidelines': return this._renderGuidelines(brand.guidelines);
      case 'hashtags': return this._renderHashtags(brand.guidelines.hashtagSets);
      default: return '';
    }
  },

  _renderColors(colors) {
    return `
      <div class="card">
        <h3 class="card-title mb-2">Brand Color Palette</h3>
        <p class="text-sm text-muted mb-3">These colors will be applied to AI-generated assets and post templates.</p>

        <div class="color-palette mb-3">
          ${Object.entries(colors).map(([key, value]) => `
            <div class="color-swatch">
              <input type="color" value="${value}" id="color-${key}"
                     style="width:72px;height:72px;border:2px solid var(--gray-200);border-radius:var(--border-radius-sm);cursor:pointer;padding:0;"
                     onchange="BrandPage.updateColor('${key}', this.value)">
              <div class="swatch-label">${key.charAt(0).toUpperCase() + key.slice(1)}</div>
              <div class="swatch-hex">${value}</div>
            </div>
          `).join('')}
        </div>

        <button class="btn btn-secondary" onclick="BrandPage.addColor()">
          <i class="fas fa-plus"></i> Add Color
        </button>

        <!-- Color Preview -->
        <div class="mt-3" style="padding: 20px; border-radius: var(--border-radius-sm); background: ${colors.light}; border: 1px solid var(--gray-200);">
          <h4 style="color: ${colors.dark}; margin-bottom: 8px;">Preview: Brand Colors Applied</h4>
          <p style="color: ${colors.dark}; opacity: 0.7; font-size: 14px; margin-bottom: 12px;">This is how your brand colors look together.</p>
          <div class="flex gap-1">
            <button style="background: ${colors.primary}; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;">Primary Action</button>
            <button style="background: ${colors.secondary}; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;">Secondary</button>
            <button style="background: ${colors.accent}; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;">Accent</button>
          </div>
        </div>
      </div>
    `;
  },

  _renderFonts(fonts) {
    const fontOptions = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Playfair Display', 'Merriweather', 'Oswald', 'Raleway', 'Source Sans Pro', 'PT Sans'];

    return `
      <div class="card">
        <h3 class="card-title mb-2">Typography</h3>
        <p class="text-sm text-muted mb-3">Choose fonts for your brand. These will be used in generated assets and templates.</p>

        <div class="grid-2 mb-3">
          <div class="form-group">
            <label class="form-label">Heading Font</label>
            <select class="form-select" id="font-heading" onchange="BrandPage.updateFont('heading', this.value)">
              ${fontOptions.map(f => `<option value="${f}" ${fonts.heading === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Body Font</label>
            <select class="form-select" id="font-body" onchange="BrandPage.updateFont('body', this.value)">
              ${fontOptions.map(f => `<option value="${f}" ${fonts.body === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Font Preview -->
        <div class="font-preview">
          <div class="font-sample" style="font-family: '${fonts.heading}', sans-serif; font-weight: 700; font-size: 28px;">
            Heading: ${fonts.heading}
          </div>
          <div style="font-family: '${fonts.heading}', sans-serif; font-size: 20px; color: var(--gray-600); margin-bottom: 16px;">
            The quick brown fox jumps over the lazy dog
          </div>
          <div class="font-sample" style="font-family: '${fonts.body}', sans-serif; font-weight: 400; font-size: 16px;">
            Body: ${fonts.body}
          </div>
          <div style="font-family: '${fonts.body}', sans-serif; font-size: 14px; color: var(--gray-600); line-height: 1.8;">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
          </div>
        </div>

        <!-- Upload Custom Font -->
        <div class="mt-2">
          <label class="form-label">Upload Custom Font</label>
          <div class="upload-zone" style="padding: 20px;" onclick="document.getElementById('font-upload').click()">
            <i class="fas fa-font" style="font-size: 24px;"></i>
            <p style="margin-top: 8px;">Click to upload .ttf, .otf, or .woff files</p>
            <input type="file" id="font-upload" accept=".ttf,.otf,.woff,.woff2" style="display:none" onchange="BrandPage.handleFontUpload(event)">
          </div>
        </div>
      </div>
    `;
  },

  _renderLogos(logos) {
    return `
      <div class="card">
        <h3 class="card-title mb-2">Brand Logos</h3>
        <p class="text-sm text-muted mb-3">Upload different versions of your logo for various use cases.</p>

        <div class="logo-grid mb-3">
          <div class="logo-card" onclick="BrandPage.uploadLogo('primary')">
            ${logos.find(l => l.type === 'primary')
              ? `<img src="${logos.find(l => l.type === 'primary').url}" alt="Primary logo" style="max-width:100%;max-height:80px;">`
              : '<i class="fas fa-image"></i>'
            }
            <span>Primary Logo</span>
          </div>
          <div class="logo-card" onclick="BrandPage.uploadLogo('icon')">
            ${logos.find(l => l.type === 'icon')
              ? `<img src="${logos.find(l => l.type === 'icon').url}" alt="Icon" style="max-width:100%;max-height:80px;">`
              : '<i class="fas fa-shapes"></i>'
            }
            <span>Icon / Favicon</span>
          </div>
          <div class="logo-card" onclick="BrandPage.uploadLogo('light')">
            ${logos.find(l => l.type === 'light')
              ? `<img src="${logos.find(l => l.type === 'light').url}" alt="Light logo" style="max-width:100%;max-height:80px;">`
              : '<i class="fas fa-sun"></i>'
            }
            <span>Light Version</span>
          </div>
          <div class="logo-card" onclick="BrandPage.uploadLogo('dark')">
            ${logos.find(l => l.type === 'dark')
              ? `<img src="${logos.find(l => l.type === 'dark').url}" alt="Dark logo" style="max-width:100%;max-height:80px;">`
              : '<i class="fas fa-moon"></i>'
            }
            <span>Dark Version</span>
          </div>
          <div class="logo-card" onclick="BrandPage.uploadLogo('watermark')">
            ${logos.find(l => l.type === 'watermark')
              ? `<img src="${logos.find(l => l.type === 'watermark').url}" alt="Watermark" style="max-width:100%;max-height:80px;">`
              : '<i class="fas fa-droplet"></i>'
            }
            <span>Watermark</span>
          </div>
        </div>
        <input type="file" id="logo-upload" accept="image/*,.svg" style="display:none" onchange="BrandPage.handleLogoUpload(event)">
      </div>
    `;
  },

  _renderGuidelines(guidelines) {
    return `
      <div class="card">
        <h3 class="card-title mb-2">Brand Voice & Guidelines</h3>

        <div class="form-group">
          <label class="form-label">Brand Voice / Tone</label>
          <textarea class="form-textarea" id="brand-tone" rows="3" placeholder="Describe your brand's tone of voice...">${Utils.escapeHtml(guidelines.tone)}</textarea>
          <div class="form-help">This will guide AI-generated captions and content</div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" style="color: var(--success);"><i class="fas fa-check-circle"></i> Do's</label>
            <div id="dos-list">
              ${guidelines.doList.map((item, i) => `
                <div class="flex items-center gap-1 mb-1">
                  <input type="text" class="form-input" value="${Utils.escapeHtml(item)}" data-do-index="${i}" style="flex:1;">
                  <button class="btn btn-ghost btn-sm" onclick="BrandPage.removeDoItem(${i})" style="color:var(--error);">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              `).join('')}
            </div>
            <button class="btn btn-ghost btn-sm" onclick="BrandPage.addDoItem()">
              <i class="fas fa-plus"></i> Add item
            </button>
          </div>

          <div class="form-group">
            <label class="form-label" style="color: var(--error);"><i class="fas fa-times-circle"></i> Don'ts</label>
            <div id="donts-list">
              ${guidelines.dontList.map((item, i) => `
                <div class="flex items-center gap-1 mb-1">
                  <input type="text" class="form-input" value="${Utils.escapeHtml(item)}" data-dont-index="${i}" style="flex:1;">
                  <button class="btn btn-ghost btn-sm" onclick="BrandPage.removeDontItem(${i})" style="color:var(--error);">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              `).join('')}
            </div>
            <button class="btn btn-ghost btn-sm" onclick="BrandPage.addDontItem()">
              <i class="fas fa-plus"></i> Add item
            </button>
          </div>
        </div>
      </div>
    `;
  },

  _renderHashtags(hashtagSets) {
    return `
      <div class="card">
        <h3 class="card-title mb-2">Platform Hashtag Sets</h3>
        <p class="text-sm text-muted mb-3">Configure default hashtags for each platform. These will be available when composing posts.</p>

        ${['instagram', 'linkedin', 'facebook'].map(platform => `
          <div class="form-group">
            <label class="form-label">
              <i class="fab ${Utils.platformIcon(platform)}" style="color: ${Utils.platformColor(platform)};"></i>
              ${platform.charAt(0).toUpperCase() + platform.slice(1)} Hashtags
            </label>
            <textarea class="form-textarea" id="hashtags-${platform}" rows="2"
              placeholder="Enter hashtags separated by spaces..."
            >${(hashtagSets[platform] || []).join(' ')}</textarea>
          </div>
        `).join('')}
      </div>
    `;
  },

  setTab(tab) {
    this._activeTab = tab;
    App.renderCurrentPage();
  },

  updateColor(key, value) {
    Store.set(`brand.colors.${key}`, value);
    // Update hex display
    const swatch = document.getElementById(`color-${key}`);
    if (swatch) {
      const hexEl = swatch.parentElement.querySelector('.swatch-hex');
      if (hexEl) hexEl.textContent = value;
    }
  },

  addColor() {
    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Add Color</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="form-group">
        <label class="form-label">Color Name</label>
        <input type="text" class="form-input" id="new-color-name" placeholder="e.g., tertiary">
      </div>
      <div class="form-group">
        <label class="form-label">Color Value</label>
        <input type="color" id="new-color-value" value="#6366f1" style="width:100%;height:60px;border:1px solid var(--gray-200);border-radius:8px;cursor:pointer;">
      </div>
      <button class="btn btn-primary" onclick="BrandPage.confirmAddColor()">
        <i class="fas fa-plus"></i> Add Color
      </button>
    `);
  },

  confirmAddColor() {
    const name = document.getElementById('new-color-name').value.trim().toLowerCase();
    const value = document.getElementById('new-color-value').value;
    if (!name) { Utils.showToast('Enter a color name', 'warning'); return; }

    const colors = Store.get('brand.colors');
    colors[name] = value;
    Store.set('brand.colors', colors);
    Utils.closeModal();
    Utils.showToast('Color added!', 'success');
    App.renderCurrentPage();
  },

  updateFont(type, value) {
    Store.set(`brand.fonts.${type}`, value);
    App.renderCurrentPage();
  },

  _logoType: null,

  uploadLogo(type) {
    this._logoType = type;
    document.getElementById('logo-upload').click();
  },

  async handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const url = await Utils.readFileAsDataURL(file);
      const logos = Store.get('brand.logos');
      const existing = logos.findIndex(l => l.type === this._logoType);

      if (existing >= 0) {
        logos[existing].url = url;
      } else {
        logos.push({ type: this._logoType, url, name: file.name });
      }

      Store.set('brand.logos', logos);
      Utils.showToast(`${this._logoType} logo uploaded!`, 'success');
      App.renderCurrentPage();
    } catch (err) {
      Utils.showToast('Failed to upload logo', 'error');
    }
    e.target.value = '';
  },

  async handleFontUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const url = await Utils.readFileAsDataURL(file);
      const fontName = file.name.replace(/\.[^.]+$/, '');

      // Register the font
      const fontFace = new FontFace(fontName, `url(${url})`);
      await fontFace.load();
      document.fonts.add(fontFace);

      Utils.showToast(`Font "${fontName}" loaded! You can now select it from the dropdown.`, 'success');
    } catch (err) {
      Utils.showToast('Failed to load font', 'error');
    }
    e.target.value = '';
  },

  addDoItem() {
    const guidelines = Store.get('brand.guidelines');
    guidelines.doList.push('');
    Store.set('brand.guidelines', guidelines);
    App.renderCurrentPage();
  },

  removeDoItem(index) {
    const guidelines = Store.get('brand.guidelines');
    guidelines.doList.splice(index, 1);
    Store.set('brand.guidelines', guidelines);
    App.renderCurrentPage();
  },

  addDontItem() {
    const guidelines = Store.get('brand.guidelines');
    guidelines.dontList.push('');
    Store.set('brand.guidelines', guidelines);
    App.renderCurrentPage();
  },

  removeDontItem(index) {
    const guidelines = Store.get('brand.guidelines');
    guidelines.dontList.splice(index, 1);
    Store.set('brand.guidelines', guidelines);
    App.renderCurrentPage();
  },

  saveBrandKit() {
    // Save brand name and tagline
    const name = document.getElementById('brand-name')?.value;
    const tagline = document.getElementById('brand-tagline')?.value;
    if (name) Store.set('brand.name', name);
    if (tagline !== undefined) Store.set('brand.tagline', tagline);

    // Save tone
    const tone = document.getElementById('brand-tone')?.value;
    if (tone !== undefined) Store.set('brand.guidelines.tone', tone);

    // Save do/don't items
    const doInputs = document.querySelectorAll('[data-do-index]');
    if (doInputs.length > 0) {
      const doList = Array.from(doInputs).map(input => input.value).filter(Boolean);
      Store.set('brand.guidelines.doList', doList);
    }

    const dontInputs = document.querySelectorAll('[data-dont-index]');
    if (dontInputs.length > 0) {
      const dontList = Array.from(dontInputs).map(input => input.value).filter(Boolean);
      Store.set('brand.guidelines.dontList', dontList);
    }

    // Save hashtags
    ['instagram', 'linkedin', 'facebook'].forEach(platform => {
      const el = document.getElementById(`hashtags-${platform}`);
      if (el) {
        const tags = el.value.split(/\s+/).filter(t => t.startsWith('#'));
        const hashtagSets = Store.get('brand.guidelines.hashtagSets');
        hashtagSets[platform] = tags;
        Store.set('brand.guidelines.hashtagSets', hashtagSets);
      }
    });

    Utils.showToast('Brand kit saved!', 'success');
  }
};
