/**
 * Global State Store - Manages all application state with persistence
 */
const Store = {
  _state: {
    assets: [],
    posts: [],
    scheduledPosts: [],
    brand: {
      name: 'My Brand',
      tagline: '',
      colors: {
        primary: '#6366f1',
        secondary: '#10b981',
        accent: '#f59e0b',
        dark: '#1f2937',
        light: '#f9fafb'
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter'
      },
      logos: [],
      guidelines: {
        tone: 'Professional yet approachable',
        doList: ['Use active voice', 'Include CTAs', 'Stay on brand'],
        dontList: ['Use jargon', 'Be overly formal', 'Ignore accessibility'],
        hashtagSets: {
          instagram: ['#marketing', '#socialmedia', '#branding'],
          linkedin: ['#business', '#marketing', '#growth'],
          facebook: ['#business', '#community']
        }
      }
    },
    settings: {
      aiProvider: 'kive',
      kiveApiKey: '',
      nanoBananaApiKey: '',
      defaultPlatform: 'instagram',
      autoSave: true,
      darkMode: false
    },
    currentPage: 'dashboard'
  },

  _listeners: [],

  init() {
    const saved = localStorage.getItem('social-content-manager');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this._state = this._deepMerge(this._state, parsed);
      } catch (e) {
        console.warn('Failed to load saved state, using defaults');
      }
    }

    // Add sample data if empty
    if (this._state.assets.length === 0) {
      this._state.assets = this._getSampleAssets();
    }
    if (this._state.posts.length === 0) {
      this._state.posts = this._getSamplePosts();
    }
    if (this._state.scheduledPosts.length === 0) {
      this._state.scheduledPosts = this._getSampleScheduled();
    }
  },

  get(path) {
    return path.split('.').reduce((obj, key) => obj?.[key], this._state);
  },

  set(path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    const target = keys.reduce((obj, key) => obj[key], this._state);
    target[last] = value;
    this._persist();
    this._notify(path);
  },

  update(path, updater) {
    const current = this.get(path);
    this.set(path, updater(current));
  },

  subscribe(listener) {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter(l => l !== listener);
    };
  },

  _notify(path) {
    this._listeners.forEach(fn => fn(path, this._state));
  },

  _persist() {
    if (this._state.settings.autoSave) {
      localStorage.setItem('social-content-manager', JSON.stringify(this._state));
    }
  },

  _deepMerge(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this._deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  },

  // Add asset
  addAsset(asset) {
    const newAsset = {
      id: Utils.generateId(),
      createdAt: new Date().toISOString(),
      tags: [],
      folder: 'uncategorized',
      ...asset
    };
    this._state.assets.unshift(newAsset);
    this._persist();
    this._notify('assets');
    return newAsset;
  },

  deleteAsset(id) {
    this._state.assets = this._state.assets.filter(a => a.id !== id);
    this._persist();
    this._notify('assets');
  },

  // Add post
  addPost(post) {
    const newPost = {
      id: Utils.generateId(),
      createdAt: new Date().toISOString(),
      status: 'draft',
      ...post
    };
    this._state.posts.unshift(newPost);
    this._persist();
    this._notify('posts');
    return newPost;
  },

  updatePost(id, updates) {
    const idx = this._state.posts.findIndex(p => p.id === id);
    if (idx >= 0) {
      this._state.posts[idx] = { ...this._state.posts[idx], ...updates };
      this._persist();
      this._notify('posts');
    }
  },

  deletePost(id) {
    this._state.posts = this._state.posts.filter(p => p.id !== id);
    this._persist();
    this._notify('posts');
  },

  addScheduledPost(post) {
    const newPost = {
      id: Utils.generateId(),
      ...post
    };
    this._state.scheduledPosts.push(newPost);
    this._persist();
    this._notify('scheduledPosts');
    return newPost;
  },

  // Sample Data
  _getSampleAssets() {
    return [
      { id: 'a1', name: 'Product Hero Shot', type: 'image', format: 'png', size: '2.4 MB', folder: 'products', tags: ['hero', 'product'], createdAt: '2026-03-15T10:00:00Z', thumbnail: null, source: 'upload' },
      { id: 'a2', name: 'Brand Story Video', type: 'video', format: 'mp4', size: '18.2 MB', folder: 'videos', tags: ['brand', 'story'], createdAt: '2026-03-14T14:30:00Z', thumbnail: null, source: 'upload' },
      { id: 'a3', name: 'Spring Collection Banner', type: 'image', format: 'jpg', size: '1.8 MB', folder: 'campaigns', tags: ['spring', 'banner', 'seasonal'], createdAt: '2026-03-13T09:15:00Z', thumbnail: null, source: 'ai-generated' },
      { id: 'a4', name: 'Customer Testimonial Graphic', type: 'image', format: 'png', size: '980 KB', folder: 'social', tags: ['testimonial', 'social-proof'], createdAt: '2026-03-12T16:45:00Z', thumbnail: null, source: 'upload' },
      { id: 'a5', name: 'Logo Animation', type: 'video', format: 'mp4', size: '5.6 MB', folder: 'brand', tags: ['logo', 'animation'], createdAt: '2026-03-11T11:20:00Z', thumbnail: null, source: 'upload' },
      { id: 'a6', name: 'Promo Industry Flyer', type: 'image', format: 'pdf', size: '3.1 MB', folder: 'promotional', tags: ['promo', 'wholesale', 'flyer'], createdAt: '2026-03-10T08:00:00Z', thumbnail: null, source: 'upload' },
      { id: 'a7', name: 'AI Generated Background', type: 'image', format: 'png', size: '1.2 MB', folder: 'ai-assets', tags: ['ai', 'background'], createdAt: '2026-03-09T13:00:00Z', thumbnail: null, source: 'ai-generated' },
      { id: 'a8', name: 'Trade Show Display', type: 'image', format: 'png', size: '4.5 MB', folder: 'promotional', tags: ['tradeshow', 'display', 'wholesale'], createdAt: '2026-03-08T10:30:00Z', thumbnail: null, source: 'upload' }
    ];
  },

  _getSamplePosts() {
    return [
      {
        id: 'p1', platform: 'instagram', caption: 'Discover our new spring collection! Fresh designs for a fresh season. Shop now and elevate your style.\n\n#SpringCollection #NewArrivals #FreshStyle',
        audience: 'consumer', funnel: 'awareness', status: 'published', asset: 'a3',
        createdAt: '2026-03-15T10:00:00Z', publishedAt: '2026-03-15T12:00:00Z'
      },
      {
        id: 'p2', platform: 'linkedin', caption: 'Excited to announce our expanded wholesale program! We\'re offering exclusive pricing for qualified distributors. Connect with our team to learn more about partnership opportunities.',
        audience: 'wholesale', funnel: 'conversion', status: 'draft', asset: 'a1',
        createdAt: '2026-03-16T09:00:00Z'
      },
      {
        id: 'p3', platform: 'facebook', caption: 'Looking for premium promotional products? Our latest catalog features 200+ items perfect for your next campaign. Request your free copy today!',
        audience: 'promotional', funnel: 'consideration', status: 'scheduled', asset: 'a6',
        scheduledFor: '2026-03-20T14:00:00Z', createdAt: '2026-03-14T11:00:00Z'
      }
    ];
  },

  _getSampleScheduled() {
    return [
      { id: 's1', postId: 'p3', date: '2026-03-20', time: '14:00', platform: 'facebook', title: 'Promo Catalog Post' },
      { id: 's2', postId: null, date: '2026-03-22', time: '10:00', platform: 'instagram', title: 'Spring Sale Announcement' },
      { id: 's3', postId: null, date: '2026-03-25', time: '09:00', platform: 'linkedin', title: 'Industry Insights Article' },
      { id: 's4', postId: null, date: '2026-03-28', time: '16:00', platform: 'instagram', title: 'Behind the Scenes' },
      { id: 's5', postId: null, date: '2026-03-19', time: '11:00', platform: 'facebook', title: 'Customer Spotlight' }
    ];
  }
};
