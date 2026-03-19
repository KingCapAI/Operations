/**
 * Utility functions
 */
const Utils = {
  generateId() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  },

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  },

  timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
    if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
    if (seconds < 604800) return Math.floor(seconds / 86400) + 'd ago';
    return Utils.formatDate(dateStr);
  },

  truncate(str, len = 100) {
    if (!str) return '';
    return str.length > len ? str.slice(0, len) + '...' : str;
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = { success: 'check-circle', error: 'exclamation-circle', warning: 'exclamation-triangle', info: 'info-circle' };
    toast.innerHTML = `<i class="fas fa-${icons[type] || icons.info}"></i> ${Utils.escapeHtml(message)}`;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  showModal(content) {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal-content');
    modal.innerHTML = content;
    overlay.classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  },

  platformIcon(platform) {
    const icons = {
      instagram: 'fa-instagram',
      linkedin: 'fa-linkedin',
      facebook: 'fa-facebook'
    };
    return icons[platform] || 'fa-globe';
  },

  platformColor(platform) {
    const colors = {
      instagram: 'var(--instagram)',
      linkedin: 'var(--linkedin)',
      facebook: 'var(--facebook)'
    };
    return colors[platform] || 'var(--gray-500)';
  },

  funnelLabel(funnel) {
    const labels = {
      awareness: 'Top Funnel - Awareness',
      consideration: 'Mid Funnel - Consideration',
      conversion: 'Bottom Funnel - Conversion'
    };
    return labels[funnel] || funnel;
  },

  audienceLabel(audience) {
    const labels = {
      consumer: 'Direct Consumer (DTC)',
      wholesale: 'Wholesale / B2B',
      promotional: 'Promotional Industry'
    };
    return labels[audience] || audience;
  },

  getCharLimit(platform) {
    const limits = {
      instagram: 2200,
      linkedin: 3000,
      facebook: 63206
    };
    return limits[platform] || 2200;
  },

  // Caption generation helpers for different funnel stages
  getCaptionPrompt(funnel, audience, platform) {
    const funnelTones = {
      awareness: {
        style: 'engaging, educational, and brand-awareness focused',
        cta: 'Follow us, Learn more, Discover',
        focus: 'introducing the brand story and values'
      },
      consideration: {
        style: 'informative, comparison-friendly, value-proposition focused',
        cta: 'Download guide, See features, Compare options',
        focus: 'highlighting benefits and differentiators'
      },
      conversion: {
        style: 'urgent, action-oriented, offer-focused',
        cta: 'Shop now, Get started, Limited time offer',
        focus: 'driving immediate action with clear offers'
      }
    };

    const audienceStyles = {
      consumer: 'casual, relatable, lifestyle-oriented language',
      wholesale: 'professional, data-driven, ROI-focused business language',
      promotional: 'industry-specific, bulk-oriented, customization-focused language'
    };

    return {
      tone: funnelTones[funnel] || funnelTones.awareness,
      audienceStyle: audienceStyles[audience] || audienceStyles.consumer,
      platform
    };
  },

  // File reading utility
  readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // Debounce
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }
};

// Click outside modal to close
document.addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') {
    Utils.closeModal();
  }
});
