/**
 * Dashboard Page Component
 */
const DashboardPage = {
  render() {
    const assets = Store.get('assets');
    const posts = Store.get('posts');
    const scheduled = Store.get('scheduledPosts');

    const published = posts.filter(p => p.status === 'published').length;
    const drafts = posts.filter(p => p.status === 'draft').length;
    const scheduledCount = posts.filter(p => p.status === 'scheduled').length;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-description">Overview of your social content performance</p>
        </div>
        <button class="btn btn-primary" onclick="App.navigate('composer')">
          <i class="fas fa-plus"></i> New Post
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon purple"><i class="fas fa-images"></i></div>
          <div>
            <div class="stat-value">${assets.length}</div>
            <div class="stat-label">Total Assets</div>
            <div class="stat-change up"><i class="fas fa-arrow-up"></i> 12% this week</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><i class="fas fa-check-circle"></i></div>
          <div>
            <div class="stat-value">${published}</div>
            <div class="stat-label">Published Posts</div>
            <div class="stat-change up"><i class="fas fa-arrow-up"></i> 3 this week</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue"><i class="fas fa-clock"></i></div>
          <div>
            <div class="stat-value">${scheduledCount}</div>
            <div class="stat-label">Scheduled</div>
            <div class="stat-change">Next: ${this._getNextScheduled(scheduled)}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><i class="fas fa-pen"></i></div>
          <div>
            <div class="stat-value">${drafts}</div>
            <div class="stat-label">Drafts</div>
            <div class="stat-change">Ready to finalize</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- Recent Posts -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Posts</h3>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('composer')">View All</button>
          </div>
          ${posts.length > 0 ? posts.slice(0, 5).map(post => `
            <div class="flex items-center justify-between" style="padding: 12px 0; border-bottom: 1px solid var(--gray-100);">
              <div class="flex items-center gap-1">
                <i class="fab ${Utils.platformIcon(post.platform)}" style="color: ${Utils.platformColor(post.platform)}; font-size: 18px; width: 24px;"></i>
                <div>
                  <div style="font-size: 13px; font-weight: 500;">${Utils.truncate(post.caption, 50)}</div>
                  <div style="font-size: 11px; color: var(--gray-500);">${Utils.timeAgo(post.createdAt)}</div>
                </div>
              </div>
              <span class="tag tag-${post.status === 'published' ? 'awareness' : post.status === 'scheduled' ? 'consideration' : 'conversion'}">${post.status}</span>
            </div>
          `).join('') : '<p class="text-muted text-sm">No posts yet. Create your first post!</p>'}
        </div>

        <!-- Upcoming Schedule -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Upcoming Schedule</h3>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('calendar')">View Calendar</button>
          </div>
          ${scheduled.length > 0 ? scheduled
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5).map(item => `
            <div class="flex items-center justify-between" style="padding: 12px 0; border-bottom: 1px solid var(--gray-100);">
              <div class="flex items-center gap-1">
                <i class="fab ${Utils.platformIcon(item.platform)}" style="color: ${Utils.platformColor(item.platform)}; font-size: 18px; width: 24px;"></i>
                <div>
                  <div style="font-size: 13px; font-weight: 500;">${Utils.escapeHtml(item.title)}</div>
                  <div style="font-size: 11px; color: var(--gray-500);">${Utils.formatDate(item.date)} at ${item.time}</div>
                </div>
              </div>
              <span class="tag tag-${item.platform}">${item.platform}</span>
            </div>
          `).join('') : '<p class="text-muted text-sm">Nothing scheduled yet.</p>'}
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card mt-3">
        <div class="card-header">
          <h3 class="card-title">Quick Actions</h3>
        </div>
        <div class="grid-4">
          <button class="btn btn-secondary btn-lg" onclick="App.navigate('assets')" style="flex-direction: column; padding: 24px;">
            <i class="fas fa-upload" style="font-size: 24px; color: var(--primary); margin-bottom: 8px;"></i>
            Upload Assets
          </button>
          <button class="btn btn-secondary btn-lg" onclick="App.navigate('ai-studio')" style="flex-direction: column; padding: 24px;">
            <i class="fas fa-wand-magic-sparkles" style="font-size: 24px; color: var(--primary); margin-bottom: 8px;"></i>
            Generate with AI
          </button>
          <button class="btn btn-secondary btn-lg" onclick="App.navigate('composer')" style="flex-direction: column; padding: 24px;">
            <i class="fas fa-pen-to-square" style="font-size: 24px; color: var(--primary); margin-bottom: 8px;"></i>
            Compose Post
          </button>
          <button class="btn btn-secondary btn-lg" onclick="App.navigate('brand')" style="flex-direction: column; padding: 24px;">
            <i class="fas fa-palette" style="font-size: 24px; color: var(--primary); margin-bottom: 8px;"></i>
            Brand Kit
          </button>
        </div>
      </div>

      <!-- Platform Distribution -->
      <div class="card mt-3">
        <div class="card-header">
          <h3 class="card-title">Content Distribution</h3>
        </div>
        <div class="grid-3">
          ${this._renderPlatformStat('instagram', posts)}
          ${this._renderPlatformStat('linkedin', posts)}
          ${this._renderPlatformStat('facebook', posts)}
        </div>
      </div>
    `;
  },

  _getNextScheduled(scheduled) {
    const upcoming = scheduled
      .filter(s => new Date(s.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    return upcoming.length > 0 ? Utils.formatDate(upcoming[0].date) : 'None';
  },

  _renderPlatformStat(platform, posts) {
    const count = posts.filter(p => p.platform === platform).length;
    const total = posts.length || 1;
    const pct = Math.round((count / total) * 100);

    return `
      <div style="text-align: center; padding: 16px;">
        <i class="fab ${Utils.platformIcon(platform)}" style="font-size: 32px; color: ${Utils.platformColor(platform)}; margin-bottom: 8px;"></i>
        <div style="font-size: 24px; font-weight: 700;">${count}</div>
        <div style="font-size: 13px; color: var(--gray-500); text-transform: capitalize;">${platform}</div>
        <div style="height: 4px; background: var(--gray-200); border-radius: 2px; margin-top: 8px;">
          <div style="height: 100%; width: ${pct}%; background: ${Utils.platformColor(platform)}; border-radius: 2px;"></div>
        </div>
      </div>
    `;
  }
};
