/* Shared API helpers - vanilla JS */
const API_BASE = '/api';

async function api(method, path, body) {
  const opts = { method, headers: {} };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(API_BASE + path, opts);
  if (!res.ok) throw new Error(await res.text());
  return res.json().catch(() => ({}));
}

const apiTasks = {
  list: (assignedTo) => api('GET', '/tasks' + (assignedTo ? '?assigned_to=' + encodeURIComponent(assignedTo) : '')),
  create: (data) => api('POST', '/tasks', data),
  update: (id, data) => api('PATCH', '/tasks/' + id, data),
  delete: (id) => api('DELETE', '/tasks/' + id)
};

const apiInterviews = {
  list: () => api('GET', '/interviews'),
  create: (data) => api('POST', '/interviews', data),
  delete: (id) => api('DELETE', '/interviews/' + id)
};

const apiActivity = {
  list: () => api('GET', '/activity')
};
