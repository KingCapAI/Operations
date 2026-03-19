/**
 * Main Application Controller
 */
const App = {
  pages: {
    'dashboard': DashboardPage,
    'assets': AssetsPage,
    'ai-studio': AIStudioPage,
    'composer': ComposerPage,
    'calendar': CalendarPage,
    'brand': BrandPage,
    'settings': SettingsPage
  },

  init() {
    Store.init();
    this._setupNavigation();
    this._setupKeyboardShortcuts();
    this._setupSidebarToggle();
    this.navigate(Store.get('currentPage') || 'dashboard');

    // Quick create button
    document.getElementById('quick-create-btn')?.addEventListener('click', () => {
      this.navigate('composer');
    });
  },

  navigate(page) {
    if (!this.pages[page]) return;

    Store.set('currentPage', page);

    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    this.renderCurrentPage();

    // Close mobile sidebar
    document.getElementById('sidebar')?.classList.remove('open');
  },

  renderCurrentPage() {
    const page = Store.get('currentPage');
    const component = this.pages[page];
    if (!component) return;

    const container = document.getElementById('page-container');
    container.innerHTML = component.render();
    container.scrollTop = 0;
  },

  _setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const page = item.dataset.page;
        if (page) this.navigate(page);
      });
    });
  },

  _setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + K = Search focus
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.querySelector('.search-bar input')?.focus();
      }

      // Escape = Close modal
      if (e.key === 'Escape') {
        Utils.closeModal();
      }

      // Ctrl/Cmd + N = New post
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        this.navigate('composer');
      }
    });
  },

  _setupSidebarToggle() {
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.toggle('open');
    });
  }
};

// Start the app
document.addEventListener('DOMContentLoaded', () => App.init());
