/**
 * AI Studio Page Component
 * Generate social assets using Kive.AI or Nano Banana Pro
 */
const AIStudioPage = {
  _selectedProvider: null,
  _isGenerating: false,
  _results: [],

  render() {
    const provider = Store.get('settings.aiProvider');
    this._selectedProvider = this._selectedProvider || provider;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">AI Studio</h1>
          <p class="page-description">Generate social media assets using AI-powered tools</p>
        </div>
      </div>

      <!-- Provider Selection -->
      <div class="ai-provider-cards">
        <div class="ai-provider-card ${this._selectedProvider === 'kive' ? 'selected' : ''}"
             onclick="AIStudioPage.selectProvider('kive')">
          <div class="flex items-center gap-1 mb-1">
            <i class="fas fa-paintbrush" style="font-size: 24px; color: var(--primary);"></i>
            <div>
              <div class="ai-provider-name">Kive.AI</div>
              <div class="ai-provider-desc">Creative AI asset generation with brand-aware styling</div>
            </div>
          </div>
          <div style="font-size: 12px; color: var(--gray-500); margin-top: 8px;">
            Best for: Product shots, lifestyle images, branded graphics
          </div>
          ${!Store.get('settings.kiveApiKey') ? '<div style="font-size:12px;color:var(--warning);margin-top:8px;"><i class="fas fa-exclamation-triangle"></i> API key not configured</div>' : '<div style="font-size:12px;color:var(--success);margin-top:8px;"><i class="fas fa-check-circle"></i> Connected</div>'}
        </div>

        <div class="ai-provider-card ${this._selectedProvider === 'nanoBanana' ? 'selected' : ''}"
             onclick="AIStudioPage.selectProvider('nanoBanana')">
          <div class="flex items-center gap-1 mb-1">
            <i class="fas fa-wand-magic-sparkles" style="font-size: 24px; color: var(--warning);"></i>
            <div>
              <div class="ai-provider-name">Nano Banana Pro</div>
              <div class="ai-provider-desc">Professional-grade content generation platform</div>
            </div>
          </div>
          <div style="font-size: 12px; color: var(--gray-500); margin-top: 8px;">
            Best for: Marketing materials, social ads, promotional content
          </div>
          ${!Store.get('settings.nanoBananaApiKey') ? '<div style="font-size:12px;color:var(--warning);margin-top:8px;"><i class="fas fa-exclamation-triangle"></i> API key not configured</div>' : '<div style="font-size:12px;color:var(--success);margin-top:8px;"><i class="fas fa-check-circle"></i> Connected</div>'}
        </div>
      </div>

      <!-- Generation Form -->
      <div class="prompt-builder">
        <h3 style="font-size: 16px; font-weight: 600; margin-bottom: 16px;">Generate New Asset</h3>

        <div class="form-group">
          <label class="form-label">Describe what you want to create</label>
          <textarea class="form-textarea" id="ai-prompt" rows="4"
            placeholder="e.g., A vibrant product shot of our spring collection against a clean white background with soft shadows, incorporating our brand colors..."
          ></textarea>
          <div class="form-help">Be specific about composition, style, mood, and any brand elements to include</div>
        </div>

        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Style</label>
            <select class="form-select" id="ai-style">
              <option value="photorealistic">Photorealistic</option>
              <option value="commercial">Commercial / Ad</option>
              <option value="illustration">Illustration</option>
              <option value="minimalist">Minimalist</option>
              <option value="lifestyle">Lifestyle</option>
              <option value="flat-design">Flat Design</option>
              <option value="3d-render">3D Render</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Aspect Ratio</label>
            <select class="form-select" id="ai-aspect">
              <option value="1:1">1:1 (Square - Instagram)</option>
              <option value="4:5">4:5 (Portrait - Instagram)</option>
              <option value="16:9">16:9 (Landscape - LinkedIn/Facebook)</option>
              <option value="9:16">9:16 (Story/Reel)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Number of Variations</label>
            <select class="form-select" id="ai-count">
              <option value="1">1 image</option>
              <option value="2">2 images</option>
              <option value="4" selected>4 images</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Target Audience</label>
            <select class="form-select" id="ai-audience">
              <option value="consumer">Direct Consumer (DTC)</option>
              <option value="wholesale">Wholesale / B2B</option>
              <option value="promotional">Promotional Industry</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Funnel Stage</label>
            <select class="form-select" id="ai-funnel">
              <option value="awareness">Top Funnel - Awareness</option>
              <option value="consideration">Mid Funnel - Consideration</option>
              <option value="conversion">Bottom Funnel - Conversion</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Negative Prompt (what to avoid)</label>
          <input type="text" class="form-input" id="ai-negative"
            placeholder="e.g., blurry, low quality, off-brand colors, text, watermark">
        </div>

        <div class="form-group">
          <label class="flex items-center gap-1" style="cursor: pointer;">
            <input type="checkbox" id="ai-use-brand" checked>
            <span class="form-label" style="margin: 0;">Apply brand colors and guidelines</span>
          </label>
        </div>

        <button class="btn btn-primary btn-lg" onclick="AIStudioPage.generate()" ${this._isGenerating ? 'disabled' : ''}>
          ${this._isGenerating
            ? '<div class="spinner" style="width:20px;height:20px;border-width:2px;"></div> Generating...'
            : '<i class="fas fa-wand-magic-sparkles"></i> Generate Assets'
          }
        </button>
      </div>

      <!-- Results -->
      ${this._results.length > 0 ? `
        <div class="card mt-3">
          <div class="card-header">
            <h3 class="card-title">Generated Results</h3>
            <button class="btn btn-secondary btn-sm" onclick="AIStudioPage.saveAllToLibrary()">
              <i class="fas fa-download"></i> Save All to Library
            </button>
          </div>
          <div class="generation-results">
            ${this._results.map((result, i) => `
              <div class="generated-asset">
                <img src="${result.url}" alt="Generated asset ${i + 1}">
                <div class="asset-overlay" style="opacity: 0; transition: opacity 0.2s;"
                     onmouseenter="this.style.opacity=1" onmouseleave="this.style.opacity=0">
                  <button class="btn btn-sm btn-primary" onclick="AIStudioPage.saveToLibrary(${i})">
                    <i class="fas fa-download"></i> Save
                  </button>
                  <button class="btn btn-sm btn-success" onclick="AIStudioPage.useInPost(${i})">
                    <i class="fas fa-pen"></i> Use
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  },

  selectProvider(provider) {
    this._selectedProvider = provider;
    Store.set('settings.aiProvider', provider);
    App.renderCurrentPage();
  },

  async generate() {
    const prompt = document.getElementById('ai-prompt').value.trim();
    if (!prompt) {
      Utils.showToast('Please enter a description of what you want to create', 'warning');
      return;
    }

    this._isGenerating = true;
    App.renderCurrentPage();

    try {
      const options = {
        style: document.getElementById('ai-style').value,
        aspectRatio: document.getElementById('ai-aspect').value,
        count: parseInt(document.getElementById('ai-count').value),
        audience: document.getElementById('ai-audience').value,
        funnel: document.getElementById('ai-funnel').value,
        negativePrompt: document.getElementById('ai-negative').value,
        useBrand: document.getElementById('ai-use-brand').checked
      };

      const results = await AIApi.generateImage(prompt, options);
      this._results = results;
      Utils.showToast(`Generated ${results.length} asset(s) successfully!`, 'success');
    } catch (err) {
      Utils.showToast(err.message, 'error');
    } finally {
      this._isGenerating = false;
      App.renderCurrentPage();
    }
  },

  saveToLibrary(index) {
    const result = this._results[index];
    if (!result) return;

    Store.addAsset({
      name: `AI Generated - ${new Date().toLocaleDateString()}`,
      type: 'image',
      format: 'png',
      size: 'AI Generated',
      folder: 'ai-assets',
      tags: ['ai-generated', this._selectedProvider],
      thumbnail: result.url,
      source: 'ai-generated'
    });

    Utils.showToast('Asset saved to library!', 'success');
  },

  saveAllToLibrary() {
    this._results.forEach((_, i) => this.saveToLibrary(i));
    Utils.showToast(`Saved ${this._results.length} assets to library!`, 'success');
  },

  useInPost(index) {
    const result = this._results[index];
    if (!result) return;

    // Save to library first, then navigate to composer
    const asset = Store.addAsset({
      name: `AI Generated - ${new Date().toLocaleDateString()}`,
      type: 'image',
      format: 'png',
      size: 'AI Generated',
      folder: 'ai-assets',
      tags: ['ai-generated'],
      thumbnail: result.url,
      source: 'ai-generated'
    });

    Store.set('_selectedAsset', asset.id);
    App.navigate('composer');
  }
};
