/**
 * Post Composer Page Component
 * Create posts for Instagram, LinkedIn, and Facebook
 * with audience targeting and funnel stage adjustment
 */
const ComposerPage = {
  _platform: 'instagram',
  _audience: 'consumer',
  _funnel: 'awareness',
  _caption: '',
  _selectedAsset: null,
  _editingPostId: null,

  render() {
    // Check if an asset was selected from another page
    const preselectedAsset = Store.get('_selectedAsset');
    if (preselectedAsset) {
      this._selectedAsset = preselectedAsset;
      Store.set('_selectedAsset', null);
    }

    // Check if editing existing post
    const editingId = Store.get('_editingPost');
    if (editingId) {
      const post = Store.get('posts').find(p => p.id === editingId);
      if (post) {
        this._platform = post.platform;
        this._audience = post.audience;
        this._funnel = post.funnel;
        this._caption = post.caption;
        this._selectedAsset = post.asset;
        this._editingPostId = post.id;
      }
      Store.set('_editingPost', null);
    }

    const asset = this._selectedAsset ? Store.get('assets').find(a => a.id === this._selectedAsset) : null;
    const charLimit = Utils.getCharLimit(this._platform);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${this._editingPostId ? 'Edit Post' : 'Compose Post'}</h1>
          <p class="page-description">Create and customize content for your social platforms</p>
        </div>
      </div>

      <div class="composer-layout">
        <!-- Editor Panel -->
        <div class="composer-editor">
          <!-- Platform Selection -->
          <div class="platform-tabs">
            <button class="platform-tab instagram ${this._platform === 'instagram' ? 'active' : ''}"
                    onclick="ComposerPage.setPlatform('instagram')">
              <i class="fab fa-instagram"></i> Instagram
            </button>
            <button class="platform-tab linkedin ${this._platform === 'linkedin' ? 'active' : ''}"
                    onclick="ComposerPage.setPlatform('linkedin')">
              <i class="fab fa-linkedin"></i> LinkedIn
            </button>
            <button class="platform-tab facebook ${this._platform === 'facebook' ? 'active' : ''}"
                    onclick="ComposerPage.setPlatform('facebook')">
              <i class="fab fa-facebook"></i> Facebook
            </button>
          </div>

          <!-- Audience Selection -->
          <label class="form-label">Target Audience</label>
          <div class="audience-selector">
            <div class="audience-option consumer ${this._audience === 'consumer' ? 'active' : ''}"
                 onclick="ComposerPage.setAudience('consumer')">
              <div class="audience-icon"><i class="fas fa-user" style="color: var(--consumer);"></i></div>
              <div class="audience-label">Direct Consumer</div>
            </div>
            <div class="audience-option wholesale ${this._audience === 'wholesale' ? 'active' : ''}"
                 onclick="ComposerPage.setAudience('wholesale')">
              <div class="audience-icon"><i class="fas fa-building" style="color: var(--wholesale);"></i></div>
              <div class="audience-label">Wholesale / B2B</div>
            </div>
            <div class="audience-option promotional ${this._audience === 'promotional' ? 'active' : ''}"
                 onclick="ComposerPage.setAudience('promotional')">
              <div class="audience-icon"><i class="fas fa-bullhorn" style="color: var(--promotional);"></i></div>
              <div class="audience-label">Promotional</div>
            </div>
          </div>

          <!-- Funnel Stage -->
          <label class="form-label">Funnel Stage</label>
          <div class="funnel-selector">
            <div class="funnel-option awareness ${this._funnel === 'awareness' ? 'active' : ''}"
                 onclick="ComposerPage.setFunnel('awareness')">
              <div class="funnel-icon"><i class="fas fa-eye" style="color: var(--funnel-top);"></i></div>
              <div class="funnel-label">Awareness</div>
              <div class="funnel-desc">Top of funnel</div>
            </div>
            <div class="funnel-option consideration ${this._funnel === 'consideration' ? 'active' : ''}"
                 onclick="ComposerPage.setFunnel('consideration')">
              <div class="funnel-icon"><i class="fas fa-lightbulb" style="color: var(--funnel-mid);"></i></div>
              <div class="funnel-label">Consideration</div>
              <div class="funnel-desc">Mid funnel</div>
            </div>
            <div class="funnel-option conversion ${this._funnel === 'conversion' ? 'active' : ''}"
                 onclick="ComposerPage.setFunnel('conversion')">
              <div class="funnel-icon"><i class="fas fa-shopping-cart" style="color: var(--funnel-bottom);"></i></div>
              <div class="funnel-label">Conversion</div>
              <div class="funnel-desc">Bottom funnel</div>
            </div>
          </div>

          <!-- Media Selection -->
          <div class="form-group">
            <label class="form-label">Media</label>
            ${asset ? `
              <div style="position:relative;background:var(--gray-100);border-radius:var(--border-radius-sm);padding:12px;display:flex;align-items:center;gap:12px;">
                <div style="width:64px;height:64px;border-radius:8px;overflow:hidden;background:var(--gray-200);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  ${asset.thumbnail
                    ? `<img src="${asset.thumbnail}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<i class="fas fa-image" style="color:var(--gray-400);font-size:24px;"></i>`
                  }
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:600;">${Utils.escapeHtml(asset.name)}</div>
                  <div style="font-size:11px;color:var(--gray-500);">${asset.format} - ${asset.size}</div>
                </div>
                <button class="btn btn-ghost btn-sm" onclick="ComposerPage.clearAsset()">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            ` : `
              <div class="upload-zone" style="padding:24px;" onclick="ComposerPage.showAssetPicker()">
                <i class="fas fa-image" style="font-size:24px;"></i>
                <p style="margin-top:8px;">Click to select from library or upload new</p>
              </div>
            `}
          </div>

          <!-- Caption -->
          <div class="caption-editor">
            <label class="form-label">Caption</label>
            <textarea class="caption-textarea" id="caption-input"
              placeholder="Write your caption here... or use AI to generate one based on your audience and funnel stage."
              oninput="ComposerPage.updateCaption(this.value)"
            >${Utils.escapeHtml(this._caption)}</textarea>
            <div class="caption-toolbar">
              <div class="caption-actions">
                <button class="btn btn-secondary btn-sm" onclick="ComposerPage.generateCaption()">
                  <i class="fas fa-wand-magic-sparkles"></i> AI Caption
                </button>
                <button class="btn btn-ghost btn-sm" onclick="ComposerPage.addHashtags()">
                  <i class="fas fa-hashtag"></i> Hashtags
                </button>
                <button class="btn btn-ghost btn-sm" onclick="ComposerPage.addEmoji()">
                  <i class="fas fa-face-smile"></i> Emoji
                </button>
              </div>
              <span class="char-count ${this._caption.length > charLimit ? 'error' : this._caption.length > charLimit * 0.9 ? 'warning' : ''}">
                ${this._caption.length} / ${charLimit}
              </span>
            </div>
          </div>

          <!-- Brand Guidelines Reminder -->
          <div style="background: var(--primary-bg); border-radius: var(--border-radius-sm); padding: 12px 16px; margin-bottom: 20px;">
            <div class="flex items-center gap-1" style="font-size: 13px; font-weight: 600; color: var(--primary); margin-bottom: 4px;">
              <i class="fas fa-palette"></i> Brand Guidelines Applied
            </div>
            <div style="font-size: 12px; color: var(--gray-600);">
              Tone: ${Utils.escapeHtml(Store.get('brand.guidelines.tone'))} |
              Font: ${Utils.escapeHtml(Store.get('brand.fonts.heading'))}
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-between">
            <button class="btn btn-secondary" onclick="ComposerPage.saveDraft()">
              <i class="fas fa-save"></i> Save Draft
            </button>
            <div class="flex gap-1">
              <button class="btn btn-secondary" onclick="ComposerPage.schedulePost()">
                <i class="fas fa-clock"></i> Schedule
              </button>
              <button class="btn btn-primary" onclick="ComposerPage.publishPost()">
                <i class="fas fa-paper-plane"></i> Publish
              </button>
            </div>
          </div>
        </div>

        <!-- Preview Panel -->
        <div class="composer-preview">
          <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 16px;">
            <i class="fab ${Utils.platformIcon(this._platform)}" style="color: ${Utils.platformColor(this._platform)};"></i>
            ${this._platform.charAt(0).toUpperCase() + this._platform.slice(1)} Preview
          </h3>

          <div class="preview-device">
            <div class="preview-header">
              <div class="preview-avatar">${Store.get('brand.name').charAt(0)}</div>
              <div>
                <div class="preview-username">${Store.get('brand.name').toLowerCase().replace(/\s/g, '')}</div>
                <div style="font-size:11px;color:var(--gray-500);">${this._platform === 'linkedin' ? 'Company' : ''}</div>
              </div>
            </div>

            <div class="preview-image">
              ${asset?.thumbnail
                ? `<img src="${asset.thumbnail}" alt="Post preview">`
                : `<i class="fas fa-image" style="font-size:48px;color:var(--gray-300);"></i>`
              }
            </div>

            ${this._platform === 'instagram' ? `
              <div style="display:flex;gap:16px;margin-bottom:10px;font-size:20px;color:var(--gray-700);">
                <i class="far fa-heart"></i>
                <i class="far fa-comment"></i>
                <i class="far fa-paper-plane"></i>
                <i class="far fa-bookmark" style="margin-left:auto;"></i>
              </div>
            ` : ''}

            <div class="preview-caption">
              ${this._caption
                ? Utils.escapeHtml(this._caption).replace(/\n/g, '<br>').replace(/(#\w+)/g, '<span style="color:var(--primary);">$1</span>')
                : '<span style="color:var(--gray-400);">Your caption will appear here...</span>'
              }
            </div>
          </div>

          <!-- Post Details Summary -->
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--gray-200);">
            <div style="font-size: 12px; font-weight: 600; color: var(--gray-600); margin-bottom: 8px;">Post Details</div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              <span class="tag tag-${this._platform}">${this._platform}</span>
              <span class="tag tag-${this._audience}">${this._audience}</span>
              <span class="tag tag-${this._funnel}">${this._funnel}</span>
            </div>
          </div>

          <!-- Existing Drafts -->
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--gray-200);">
            <div style="font-size: 12px; font-weight: 600; color: var(--gray-600); margin-bottom: 8px;">Recent Drafts</div>
            ${Store.get('posts').filter(p => p.status === 'draft').slice(0, 3).map(post => `
              <div style="padding:8px 0;border-bottom:1px solid var(--gray-100);cursor:pointer;" onclick="ComposerPage.loadPost('${post.id}')">
                <div class="flex items-center gap-1">
                  <i class="fab ${Utils.platformIcon(post.platform)}" style="color:${Utils.platformColor(post.platform)};font-size:14px;"></i>
                  <span style="font-size:12px;font-weight:500;">${Utils.truncate(post.caption, 35)}</span>
                </div>
              </div>
            `).join('') || '<div style="font-size:12px;color:var(--gray-400);">No drafts</div>'}
          </div>
        </div>
      </div>
    `;
  },

  setPlatform(platform) {
    this._platform = platform;
    App.renderCurrentPage();
  },

  setAudience(audience) {
    this._audience = audience;
    App.renderCurrentPage();
  },

  setFunnel(funnel) {
    this._funnel = funnel;
    App.renderCurrentPage();
  },

  updateCaption(value) {
    this._caption = value;
    // Update char count without re-rendering
    const charLimit = Utils.getCharLimit(this._platform);
    const countEl = document.querySelector('.char-count');
    if (countEl) {
      countEl.textContent = `${value.length} / ${charLimit}`;
      countEl.className = `char-count ${value.length > charLimit ? 'error' : value.length > charLimit * 0.9 ? 'warning' : ''}`;
    }
  },

  clearAsset() {
    this._selectedAsset = null;
    App.renderCurrentPage();
  },

  showAssetPicker() {
    const assets = Store.get('assets').filter(a => a.type === 'image');

    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Select Asset</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>
      ${assets.length > 0 ? `
        <div class="asset-grid" style="grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));">
          ${assets.map(asset => `
            <div class="asset-card" onclick="ComposerPage.selectAsset('${asset.id}'); Utils.closeModal();" style="cursor:pointer;">
              <div class="asset-preview" style="aspect-ratio:1;">
                ${asset.thumbnail
                  ? `<img src="${asset.thumbnail}" alt="${Utils.escapeHtml(asset.name)}">`
                  : `<i class="fas fa-image placeholder-icon"></i>`
                }
              </div>
              <div class="asset-info">
                <div class="asset-name">${Utils.escapeHtml(asset.name)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding:32px;">
          <i class="fas fa-images" style="font-size:32px;"></i>
          <p class="mt-1">No image assets available. Upload or generate some first.</p>
        </div>
      `}
    `);
  },

  selectAsset(id) {
    this._selectedAsset = id;
    App.renderCurrentPage();
  },

  async generateCaption() {
    Utils.showToast('Generating AI caption suggestions...', 'info');

    try {
      const captions = await AIApi.generateCaption({
        platform: this._platform,
        audience: this._audience,
        funnel: this._funnel,
        brand: Store.get('brand')
      });

      // Show caption options in a modal
      Utils.showModal(`
        <div class="modal-header">
          <h2 class="modal-title">AI Caption Suggestions</h2>
          <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <p style="font-size:13px;color:var(--gray-500);margin-bottom:16px;">
          Generated for <strong>${this._platform}</strong> |
          <span class="tag tag-${this._audience}">${Utils.audienceLabel(this._audience)}</span>
          <span class="tag tag-${this._funnel}">${Utils.funnelLabel(this._funnel)}</span>
        </p>
        ${captions.map((caption, i) => `
          <div style="padding:16px;background:var(--gray-50);border-radius:var(--border-radius-sm);margin-bottom:12px;cursor:pointer;border:1px solid var(--gray-200);transition:all 0.2s;"
               onmouseenter="this.style.borderColor='var(--primary)'"
               onmouseleave="this.style.borderColor='var(--gray-200)'"
               onclick="ComposerPage.useCaption(${i}, this.querySelector('p').textContent)">
            <div class="flex items-center justify-between mb-1">
              <span style="font-size:12px;font-weight:600;color:var(--gray-600);">Option ${i + 1}</span>
              <button class="btn btn-sm btn-primary">Use This</button>
            </div>
            <p style="font-size:13px;line-height:1.6;color:var(--gray-800);">${Utils.escapeHtml(caption)}</p>
          </div>
        `).join('')}
      `);
    } catch (err) {
      Utils.showToast(err.message, 'error');
    }
  },

  useCaption(index, text) {
    this._caption = text;
    Utils.closeModal();
    App.renderCurrentPage();
    Utils.showToast('Caption applied!', 'success');
  },

  addHashtags() {
    const hashtags = Store.get('brand.guidelines.hashtagSets')[this._platform] || [];
    if (hashtags.length > 0) {
      this._caption += (this._caption ? '\n\n' : '') + hashtags.join(' ');
      App.renderCurrentPage();
      Utils.showToast('Brand hashtags added!', 'success');
    } else {
      Utils.showToast('No hashtags configured for this platform. Go to Brand Kit to add them.', 'warning');
    }
  },

  addEmoji() {
    const emojis = ['🔥', '✨', '🚀', '💡', '🎯', '⭐', '💪', '📣', '🎉', '❤️', '👉', '📦'];
    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Add Emoji</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${emojis.map(e => `
          <button style="font-size:28px;padding:8px;border:1px solid var(--gray-200);border-radius:8px;background:white;cursor:pointer;"
                  onclick="ComposerPage.insertEmoji('${e}')">${e}</button>
        `).join('')}
      </div>
    `);
  },

  insertEmoji(emoji) {
    this._caption += emoji;
    Utils.closeModal();
    App.renderCurrentPage();
  },

  saveDraft() {
    if (!this._caption && !this._selectedAsset) {
      Utils.showToast('Add a caption or select media first', 'warning');
      return;
    }

    if (this._editingPostId) {
      Store.updatePost(this._editingPostId, {
        platform: this._platform,
        caption: this._caption,
        audience: this._audience,
        funnel: this._funnel,
        asset: this._selectedAsset,
        status: 'draft'
      });
      Utils.showToast('Draft updated!', 'success');
    } else {
      Store.addPost({
        platform: this._platform,
        caption: this._caption,
        audience: this._audience,
        funnel: this._funnel,
        asset: this._selectedAsset,
        status: 'draft'
      });
      Utils.showToast('Draft saved!', 'success');
    }

    this._resetForm();
    App.renderCurrentPage();
  },

  schedulePost() {
    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Schedule Post</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="form-group">
        <label class="form-label">Date</label>
        <input type="date" class="form-input" id="schedule-date" value="${new Date().toISOString().split('T')[0]}">
      </div>
      <div class="form-group">
        <label class="form-label">Time</label>
        <input type="time" class="form-input" id="schedule-time" value="10:00">
      </div>
      <button class="btn btn-primary" onclick="ComposerPage.confirmSchedule()">
        <i class="fas fa-clock"></i> Schedule Post
      </button>
    `);
  },

  confirmSchedule() {
    const date = document.getElementById('schedule-date').value;
    const time = document.getElementById('schedule-time').value;

    if (!date || !time) {
      Utils.showToast('Please select date and time', 'warning');
      return;
    }

    const post = Store.addPost({
      platform: this._platform,
      caption: this._caption,
      audience: this._audience,
      funnel: this._funnel,
      asset: this._selectedAsset,
      status: 'scheduled',
      scheduledFor: `${date}T${time}:00Z`
    });

    Store.addScheduledPost({
      postId: post.id,
      date,
      time,
      platform: this._platform,
      title: Utils.truncate(this._caption, 40) || 'Untitled Post'
    });

    Utils.closeModal();
    Utils.showToast('Post scheduled!', 'success');
    this._resetForm();
    App.renderCurrentPage();
  },

  publishPost() {
    if (!this._caption) {
      Utils.showToast('Add a caption before publishing', 'warning');
      return;
    }

    Store.addPost({
      platform: this._platform,
      caption: this._caption,
      audience: this._audience,
      funnel: this._funnel,
      asset: this._selectedAsset,
      status: 'published',
      publishedAt: new Date().toISOString()
    });

    Utils.showToast(`Post published to ${this._platform}!`, 'success');
    this._resetForm();
    App.renderCurrentPage();
  },

  loadPost(id) {
    Store.set('_editingPost', id);
    this._editingPostId = id;
    const post = Store.get('posts').find(p => p.id === id);
    if (post) {
      this._platform = post.platform;
      this._audience = post.audience;
      this._funnel = post.funnel;
      this._caption = post.caption;
      this._selectedAsset = post.asset;
    }
    App.renderCurrentPage();
  },

  _resetForm() {
    this._caption = '';
    this._selectedAsset = null;
    this._editingPostId = null;
  }
};
