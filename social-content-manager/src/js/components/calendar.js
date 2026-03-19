/**
 * Content Calendar Page Component
 */
const CalendarPage = {
  _currentDate: new Date(),
  _view: 'month',

  render() {
    const year = this._currentDate.getFullYear();
    const month = this._currentDate.getMonth();
    const monthName = this._currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Content Calendar</h1>
          <p class="page-description">Plan and schedule your social content</p>
        </div>
        <button class="btn btn-primary" onclick="App.navigate('composer')">
          <i class="fas fa-plus"></i> New Post
        </button>
      </div>

      <!-- Calendar Navigation -->
      <div class="card mb-3">
        <div class="flex items-center justify-between">
          <div class="calendar-nav">
            <button class="btn btn-ghost" onclick="CalendarPage.prevMonth()">
              <i class="fas fa-chevron-left"></i>
            </button>
            <h3>${monthName}</h3>
            <button class="btn btn-ghost" onclick="CalendarPage.nextMonth()">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-ghost btn-sm" onclick="CalendarPage.goToToday()">Today</button>
          </div>
        </div>
      </div>

      <!-- Calendar Grid -->
      <div class="card" style="padding: 0; overflow: hidden;">
        <div class="calendar-grid">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day =>
            `<div class="calendar-header-cell">${day}</div>`
          ).join('')}
          ${this._renderCalendarCells(year, month)}
        </div>
      </div>

      <!-- Upcoming Posts List -->
      <div class="card mt-3">
        <div class="card-header">
          <h3 class="card-title">Scheduled Posts</h3>
        </div>
        ${this._renderScheduledList()}
      </div>
    `;
  },

  _renderCalendarCells(year, month) {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    const scheduled = Store.get('scheduledPosts');
    const posts = Store.get('posts').filter(p => p.status === 'published' || p.status === 'scheduled');

    let cells = '';

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      cells += `<div class="calendar-cell other-month"><div class="calendar-date">${day}</div></div>`;
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

      // Find events for this day
      const dayEvents = scheduled.filter(s => s.date === dateStr);
      const dayPosts = posts.filter(p => {
        const postDate = p.publishedAt || p.scheduledFor;
        return postDate && postDate.startsWith(dateStr);
      });

      const allEvents = [
        ...dayEvents.map(e => ({ ...e, type: 'scheduled' })),
        ...dayPosts.filter(p => !dayEvents.find(e => e.postId === p.id)).map(p => ({
          title: Utils.truncate(p.caption, 25),
          platform: p.platform,
          type: p.status
        }))
      ];

      cells += `
        <div class="calendar-cell ${isToday ? 'today' : ''}" onclick="CalendarPage.showDayDetail('${dateStr}')">
          <div class="calendar-date">${day}</div>
          ${allEvents.slice(0, 3).map(event => `
            <div class="calendar-event ${event.platform}" title="${Utils.escapeHtml(event.title || '')}">
              <i class="fab ${Utils.platformIcon(event.platform)}" style="font-size:10px;"></i>
              ${Utils.escapeHtml(event.title || 'Post')}
            </div>
          `).join('')}
          ${allEvents.length > 3 ? `<div style="font-size:10px;color:var(--gray-500);">+${allEvents.length - 3} more</div>` : ''}
        </div>
      `;
    }

    // Next month days
    const totalCells = firstDay + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
      cells += `<div class="calendar-cell other-month"><div class="calendar-date">${i}</div></div>`;
    }

    return cells;
  },

  _renderScheduledList() {
    const scheduled = Store.get('scheduledPosts')
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (scheduled.length === 0) {
      return '<p class="text-muted text-sm" style="padding: 12px 0;">No scheduled posts</p>';
    }

    return scheduled.map(item => `
      <div class="flex items-center justify-between" style="padding: 12px 0; border-bottom: 1px solid var(--gray-100);">
        <div class="flex items-center gap-1">
          <i class="fab ${Utils.platformIcon(item.platform)}" style="color: ${Utils.platformColor(item.platform)}; font-size: 18px; width: 28px;"></i>
          <div>
            <div style="font-size: 13px; font-weight: 500;">${Utils.escapeHtml(item.title)}</div>
            <div style="font-size: 11px; color: var(--gray-500);">${Utils.formatDate(item.date)} at ${item.time}</div>
          </div>
        </div>
        <div class="flex gap-1">
          <button class="btn btn-ghost btn-sm" onclick="CalendarPage.editScheduled('${item.id}')">
            <i class="fas fa-pen"></i>
          </button>
          <button class="btn btn-ghost btn-sm" onclick="CalendarPage.deleteScheduled('${item.id}')">
            <i class="fas fa-trash" style="color: var(--error);"></i>
          </button>
        </div>
      </div>
    `).join('');
  },

  prevMonth() {
    this._currentDate.setMonth(this._currentDate.getMonth() - 1);
    App.renderCurrentPage();
  },

  nextMonth() {
    this._currentDate.setMonth(this._currentDate.getMonth() + 1);
    App.renderCurrentPage();
  },

  goToToday() {
    this._currentDate = new Date();
    App.renderCurrentPage();
  },

  showDayDetail(dateStr) {
    const scheduled = Store.get('scheduledPosts').filter(s => s.date === dateStr);
    const posts = Store.get('posts').filter(p => {
      const postDate = p.publishedAt || p.scheduledFor;
      return postDate && postDate.startsWith(dateStr);
    });

    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">${Utils.formatDate(dateStr)}</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>

      ${scheduled.length > 0 || posts.length > 0 ? `
        ${scheduled.map(item => `
          <div style="padding:12px;background:var(--gray-50);border-radius:var(--border-radius-sm);margin-bottom:8px;">
            <div class="flex items-center gap-1">
              <i class="fab ${Utils.platformIcon(item.platform)}" style="color:${Utils.platformColor(item.platform)};"></i>
              <strong>${Utils.escapeHtml(item.title)}</strong>
            </div>
            <div style="font-size:12px;color:var(--gray-500);margin-top:4px;">Scheduled for ${item.time}</div>
          </div>
        `).join('')}
        ${posts.map(post => `
          <div style="padding:12px;background:var(--gray-50);border-radius:var(--border-radius-sm);margin-bottom:8px;">
            <div class="flex items-center gap-1">
              <i class="fab ${Utils.platformIcon(post.platform)}" style="color:${Utils.platformColor(post.platform)};"></i>
              <strong>${Utils.truncate(post.caption, 40)}</strong>
            </div>
            <div style="font-size:12px;color:var(--gray-500);margin-top:4px;">Status: ${post.status}</div>
          </div>
        `).join('')}
      ` : '<p class="text-muted">No posts for this day</p>'}

      <button class="btn btn-primary mt-2" onclick="Utils.closeModal(); App.navigate('composer');">
        <i class="fas fa-plus"></i> Create Post for This Day
      </button>
    `);
  },

  editScheduled(id) {
    const item = Store.get('scheduledPosts').find(s => s.id === id);
    if (!item) return;

    Utils.showModal(`
      <div class="modal-header">
        <h2 class="modal-title">Edit Scheduled Post</h2>
        <button class="modal-close" onclick="Utils.closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="form-group">
        <label class="form-label">Title</label>
        <input type="text" class="form-input" id="edit-title" value="${Utils.escapeHtml(item.title)}">
      </div>
      <div class="form-group">
        <label class="form-label">Date</label>
        <input type="date" class="form-input" id="edit-date" value="${item.date}">
      </div>
      <div class="form-group">
        <label class="form-label">Time</label>
        <input type="time" class="form-input" id="edit-time" value="${item.time}">
      </div>
      <button class="btn btn-primary" onclick="CalendarPage.saveScheduledEdit('${item.id}')">
        <i class="fas fa-check"></i> Save Changes
      </button>
    `);
  },

  saveScheduledEdit(id) {
    const scheduled = Store.get('scheduledPosts');
    const idx = scheduled.findIndex(s => s.id === id);
    if (idx < 0) return;

    scheduled[idx].title = document.getElementById('edit-title').value;
    scheduled[idx].date = document.getElementById('edit-date').value;
    scheduled[idx].time = document.getElementById('edit-time').value;

    Store.set('scheduledPosts', scheduled);
    Utils.closeModal();
    Utils.showToast('Schedule updated!', 'success');
    App.renderCurrentPage();
  },

  deleteScheduled(id) {
    if (confirm('Remove this scheduled post?')) {
      const scheduled = Store.get('scheduledPosts').filter(s => s.id !== id);
      Store.set('scheduledPosts', scheduled);
      Utils.showToast('Removed from schedule', 'success');
      App.renderCurrentPage();
    }
  }
};
