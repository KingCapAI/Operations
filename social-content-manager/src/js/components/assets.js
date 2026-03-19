/**
 * Asset Library Page Component
 */
const AssetsPage = {
  _currentFilter: 'all',
  _currentFolder: 'all',
  _searchQuery: '',

  render() {
    const assets = this._getFilteredAssets();
    const folders = this._getFolders();

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Asset Library</h1>
          <p class="page-description">Upload, organize, and manage your social media assets</p>
        </div>
        <div class="flex gap-1">
          <button class="btn btn-secondary" onclick="AssetsPage.showUploadModal()">
            <i class="fas fa-upload"></i> Upload
          </button>
          <button class="btn btn-primary" onclick="App.navigate('ai-studio')">
            <i class="fas fa-wand-magic-sparkles"></i> Generate with AI
          </button>
        </div>
      </div>

      <!-- Upload Zone -->
      <div class="upload-zone mb-3" id="upload-zone"
           ondragover="AssetsPage.handleDragOver(event)"
           ondragleave="AssetsPage.handleDragLeave(event)"
           ondrop="AssetsPage.handleDrop(event)"
           onclick="document.getElementById('file-input').click()">
        <i class="fas fa-cloud-arrow-up"></i>
        <h3>Drag & drop files here</h3>
        <p>or click to browse. Supports PNG, JPG, SVG, MP4, PDF</p>
        <input type="file" id="file-input" multiple accept="image/*,video/*,.pdf,.svg" style="display:none" onchange="AssetsPage.handleFileSelect(event)">
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <span style="font-size: 13px; font-weight: 600; color: var(--gray-600);">Filter:</span>
        <button class="filter-chip ${this._currentFilter === 'all' ? 'active' : ''}" onclick="AssetsPage.setFilter('all')">All</button>
        <button class="filter-chip ${this._currentFilter === 'image' ? 'active' : ''}" onclick="AssetsPage.setFilter('image')">
          <i class="fas fa-image"></i> Images
        </button>
        <button class="filter-chip ${this._currentFilter === 'video' ? 'active' : ''}" onclick="AssetsPage.setFilter('video')">
          <i class="fas fa-video"></i> Videos
        </button>
        <button class="filter-chip ${this._currentFilter === 'ai-generated' ? 'active' : ''}" onclick="AssetsPage.setFilter('ai-generated')">
          <i class="fas fa-wand-magic-sparkles"></i> AI Generated
        </button>

        <div style="margin-left: auto;">
          <select class="form-select" style="width: auto; padding: 6px 12px; font-size: 13px;" onchange="AssetsPage.setFolder(this.value)">
            <option value="all">All Folders</option>
            ${folders.map(f => `<option value="${f}" ${this._currentFolder === f ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Asset Grid -->
      ${assets.length > 0 ? `
        <div class="asset-grid">
          ${assets.map(asset => this._renderAssetCard(asset)).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <i class="fas fa-images"></i>
          <h3>No assets found</h3>
          <p>Upload your first asset or generate one with AI</p>
          <button class="btn btn-primary" onclick="document.getElementById('file-input').click()">
            <i class="fas fa-upload"></i> Upload Asset
          </button>
        </div>
      `}
    `;
  },

  _renderAssetCard(asset) {
    const iconMap = {
      image: 'fa-image',
      video: 'fa-video',
      pdf: 'fa-file-pdf'
    };

    return `
      <div class="asset-card" data-id="${asset.id}" onclick="AssetsPage.showAssetDetail('${asset.id}')">
        <div class="asset-preview">
          ${asset.thumbnail
            ? `<img src="${asset.thumbnail}" alt="${Utils.escapeHtml(asset.name)}">`
            : `<i class="fas ${iconMap[asset.type] || 'fa-file'} placeholder-icon"></i>`
          }
          ${asset.source === 'ai-generated' ? '<div style="position:absolute;top:8px;left:8px;background:var(--primary);color:white;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:600;"><i class="fas fa-wand-magic-sparkles"></i> AI</div>' : ''}
          <div class="asset-overlay">
            <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); AssetsPage.useInPost('${asset.id}')">
              <i class="fas fa-pen"></i> Use in Post
            </button>
            <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); AssetsPage.deleteAsset('${asset.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="asset-info">
          <div class="asset-name">${Utils.escapeHtml(asset.name)}</div>
          <div class="asset-meta">
            <span class="asset-type">${asset.format || asset.type}</span>
            <span class="asset-date">${Utils.timeAgo(asset.createdAt)}</span>
          </div>
          ${asset.tags.length > 0 ? `
            <div class="flex flex-wrap gap-1 mt-1">
              ${asset.tags.slice(0, 3).map(tag => `<span style="font-size:10px;background:var(--gray-100);padding:2px 6px;border-radius:4px;color:var(--gray-600);">${Utils.escapeHtml(tag)}</span>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  },

  _getFilteredAssets() {
    let assets = Store.get('assets');

    if (this._currentFilter === 'image') {
      assets = assets.filter(a => a.type === 'image');
    } else if (this._currentFilter === 'video') {
      assets = assets.filter(a => a.type === 'video');
    } else if (this._currentFilter === 'ai-generated') {
      assets = assets.filter(a => a.source === 'ai-generated');
    }

    if (this._currentFolder !== 'all') {
      assets = assets.filter(a => a.folder === this._currentFolder);
    }

    return assets;
  },

  _getFolders() {
    const assets = Store.get('assets');
    return [...new Set(assets.map(a => a.folder).filter(Boolean))];
  },

  setFilter(filter) {
    this._currentFilter = filter;
    App.renderCurrentPage();
  },

  setFolder(folder) {
    this._currentFolder = folder;
    App.renderCurrentPage();
  },

  handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
  },

  handleDragLeave(e) {
    e.currentTarget.classList.remove('dragover');
  },

  async handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    await this._processFiles(files);
  },

  async handleFileSelect(e) {
    const files = Array.from(e.target.files);
    await this._processFiles(files);
    e.target.value = '';
  },

  async _processFiles(files) {
    for (const file of files) {
      try {
        const dataUrl = await Utils.readFileAsDataURL(file);
        const type = file.type.startsWith('video') ? 'video' : 'image';
        const format = file.name.split('.').pop().toLowerCase();

        Store.addAsset({
          name: file.name.replace(/\.[^.]+$/, ''),
          type,
          format,
          size: this._formatSize(file.size),
          folder: 'uncategorized',
          tags: [],
          thumbnail: type === 'image' ? dataUrl : null,
          source: 'upload'
        });

        Utils.showToast(`Uploaded: ${file.name}`, 'success');
      } catch (err) {
        Utils.showToast(`Failed to upload: ${file.name}`, 'error');
      }
    }
    App.renderCurrentPage();
  },

  _formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  },

  showAssetDetail(id) {
    const asset = Store.get('assets').find(a => a.id === id);
    if (!asset) return;

    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Asset Details</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>

      <div style="background:var(--gray-100);border-radius:var(--border-radius);padding:40px;text-align:center;margin-bottom:20px;">
        ${asset.thumbnail
          ? `<img src="${asset.thumbnail}" alt="${Utils.escapeHtml(asset.name)}" style="max-width:100%;max-height:300px;border-radius:8px;">`
          : `<i class="fas fa-${asset.type === 'video' ? 'video' : 'image'}" style="font-size:64px;color:var(--gray-300);"></i>`
        }
      </div>

      <div class="form-group">
        <label class="form-label">Name</label>
        <input type="text" class="form-input" value="${Utils.escapeHtml(asset.name)}" id="asset-name-input">
      </div>

      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Type</label>
          <input type="text" class="form-input" value="${asset.type}" disabled>
        </div>
        <div class="form-group">
          <label class="form-label">Size</label>
          <input type="text" class="form-input" value="${asset.size}" disabled>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Folder</label>
        <input type="text" class="form-input" value="${Utils.escapeHtml(asset.folder)}" id="asset-folder-input">
      </div>

      <div class="form-group">
        <label class="form-label">Tags (comma-separated)</label>
        <input type="text" class="form-input" value="${asset.tags.join(', ')}" id="asset-tags-input">
      </div>

      <div class="flex justify-between mt-2">
        <button class="btn btn-danger" onclick="AssetsPage.deleteAsset('${asset.id}'); Utils.closeModal();">
          <i class="fas fa-trash"></i> Delete
        </button>
        <div class="flex gap-1">
          <button class="btn btn-secondary" onclick="AssetsPage.useInPost('${asset.id}'); Utils.closeModal();">
            <i class="fas fa-pen"></i> Use in Post
          </button>
          <button class="btn btn-primary" onclick="AssetsPage.saveAssetDetails('${asset.id}')">
            <i class="fas fa-check"></i> Save
          </button>
        </div>
      </div>
    `);
  },

  saveAssetDetails(id) {
    const assets = Store.get('assets');
    const idx = assets.findIndex(a => a.id === id);
    if (idx < 0) return;

    assets[idx].name = document.getElementById('asset-name-input').value;
    assets[idx].folder = document.getElementById('asset-folder-input').value;
    assets[idx].tags = document.getElementById('asset-tags-input').value.split(',').map(t => t.trim()).filter(Boolean);

    Store.set('assets', assets);
    Utils.closeModal();
    Utils.showToast('Asset updated', 'success');
    App.renderCurrentPage();
  },

  deleteAsset(id) {
    if (confirm('Delete this asset?')) {
      Store.deleteAsset(id);
      Utils.showToast('Asset deleted', 'success');
      App.renderCurrentPage();
    }
  },

  useInPost(id) {
    Store.set('_selectedAsset', id);
    App.navigate('composer');
  },

  showUploadModal() {
    document.getElementById('file-input').click();
  }
};
