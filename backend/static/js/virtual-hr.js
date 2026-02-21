/* Virtual HR Dashboard - vanilla JS */
(function () {
  const taskList = document.getElementById('tasks-list');
  const interviewForm = document.getElementById('interview-form');
  const interviewsList = document.getElementById('interviews-list');
  const filterInput = document.getElementById('filter-assignee');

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
    taskList.innerHTML = tasks.map(t => `
      <div class="card" data-id="${t.id}">
        <div class="card-title">${t.title}</div>
        <div class="card-meta">
          <span class="badge ${getStatusClass(t.status)}">${t.status}</span>
          <span class="badge ${getPriorityClass(t.priority)}">${t.priority}</span>
        </div>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">
          Created: ${formatDate(t.created_at)}
        </p>
        ${t.status !== 'Completed' ? `
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            ${t.status === 'Pending' ? '<button class="btn btn-secondary btn-sm btn-status" data-id="' + t.id + '" data-status="In Progress">Start</button>' : ''}
            ${t.status !== 'Completed' ? '<button class="btn btn-primary btn-sm btn-status" data-id="' + t.id + '" data-status="Completed">Complete</button>' : ''}
          </div>
        ` : '<p style="font-size: 0.85rem; color: var(--success);">Completed at ' + formatDate(t.completed_at) + '</p>'}
      </div>
    `).join('') || '<p style="color: var(--text-muted);">No assigned tasks.</p>';

    taskList.querySelectorAll('.btn-status').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const status = btn.dataset.status;
        try {
          await apiTasks.update(id, { status });
          loadTasks();
        } catch (err) {
          alert('Failed: ' + err.message);
        }
      });
    });
  }

  function renderInterviews(interviews) {
    interviewsList.innerHTML = interviews.map(i => `
      <div class="card">
        <div class="card-title">${i.candidate_name}</div>
        <div class="card-meta">${i.mode} • ${formatDate(i.date_time)}</div>
        <a href="${i.internal_room_url}" class="btn btn-secondary btn-sm">Join Room</a>
      </div>
    `).join('') || '<p style="color: var(--text-muted);">No interviews scheduled.</p>';
  }

  async function loadTasks() {
    const filter = filterInput ? filterInput.value.trim() : '';
    try {
      const tasks = await apiTasks.list(filter || undefined);
      renderTasks(tasks);
    } catch (e) {
      console.error(e);
    }
  }

  async function loadInterviews() {
    try {
      const list = await apiInterviews.list();
      renderInterviews(list);
    } catch (e) {
      console.error(e);
    }
  }

  interviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const candidate_name = document.getElementById('candidate_name').value;
    const date_time = document.getElementById('date_time').value;
    const mode = document.getElementById('mode').value;
    if (!date_time) {
      alert('Please select date and time');
      return;
    }
    try {
      await apiInterviews.create({
        candidate_name,
        date_time: new Date(date_time).toISOString(),
        mode
      });
      interviewForm.reset();
      loadInterviews();
    } catch (err) {
      alert('Failed: ' + err.message);
    }
  });

  if (filterInput) {
    filterInput.addEventListener('input', () => loadTasks());
  }

  loadTasks();
  loadInterviews();
})();
