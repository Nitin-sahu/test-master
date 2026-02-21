/* Employer Dashboard - vanilla JS */
(function () {
  const taskForm = document.getElementById('task-form');
  const tasksList = document.getElementById('tasks-list');
  const activityFeed = document.getElementById('activity-feed');
  const POLL_INTERVAL = 5000;  /* Tasks/tasks list - fallback polling */

  function formatDate(d) {
    return new Date(d).toLocaleString();
  }

  function getStatusClass(s) {
    if (s === 'Pending') return 'badge-pending';
    if (s === 'In Progress') return 'badge-progress';
    return 'badge-completed';
  }

  function getPriorityClass(p) {
    const v = (p || '').toLowerCase();
    if (v === 'low') return 'badge-low';
    if (v === 'high') return 'badge-high';
    return 'badge-medium';
  }

  function renderTasks(tasks) {
    const pending = tasks.filter(t => t.status === 'Pending').length;
    const progress = tasks.filter(t => t.status === 'In Progress').length;
    const completed = tasks.filter(t => t.status === 'Completed').length;

    document.getElementById('count-pending').textContent = pending;
    document.getElementById('count-progress').textContent = progress;
    document.getElementById('count-completed').textContent = completed;

    tasksList.innerHTML = tasks.map(t => `
      <div class="card" data-id="${t.id}">
        <div class="card-title">${t.title}</div>
        <div class="card-meta">
          <span class="badge ${getStatusClass(t.status)}">${t.status}</span>
          <span class="badge ${getPriorityClass(t.priority)}">${t.priority}</span>
          Assigned to: ${t.assigned_to}
        </div>
        <p style="font-size: 0.85rem; color: var(--text-muted);">
          Created: ${formatDate(t.created_at)}
          ${t.completed_at ? ' | Completed: ' + formatDate(t.completed_at) : ''}
        </p>
      </div>
    `).join('') || '<p style="color: var(--text-muted);">No tasks yet.</p>';
  }

  function renderActivity(items) {
    if (!items || !items.length) {
      activityFeed.innerHTML = '<p style="color: var(--text-muted);">No activity yet.</p>';
      return;
    }
    activityFeed.innerHTML = items.map(a => `
      <div class="activity-item">
        <div>${a.message}</div>
        <div class="activity-time">${formatDate(a.created_at)}</div>
      </div>
    `).join('');
  }

  async function refresh() {
    try {
      const tasks = await apiTasks.list();
      renderTasks(tasks);
    } catch (e) {
      console.error(e);
    }
  }

  function connectWebSocket() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(proto + '//' + window.location.host + '/ws/activity');
    ws.onmessage = function (ev) {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === 'activity' && data.items) {
          renderActivity(data.items);
        }
      } catch (e) {}
    };
    ws.onclose = function () {
      setTimeout(connectWebSocket, 3000);
    };
    ws.onerror = function () {
      ws.close();
    };
    setInterval(function () {
      if (ws.readyState === WebSocket.OPEN) ws.send('ping');
    }, 25000);
  }

  connectWebSocket();

  taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const priority = document.getElementById('priority').value;
    const assigned_to = document.getElementById('assigned_to').value;
    try {
      await apiTasks.create({ title, priority, assigned_to });
      taskForm.reset();
      refresh();
    } catch (err) {
      alert('Failed: ' + err.message);
    }
  });

  refresh();
  setInterval(refresh, POLL_INTERVAL);
  apiActivity.list().then(renderActivity).catch(function () {});
})();
