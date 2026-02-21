const API_BASE = "/api";

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const opts: RequestInit = { method, headers: {} };
  if (body) {
    (opts.headers as Record<string, string>)["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(API_BASE + path, opts);
  if (!res.ok) throw new Error(await res.text());
  return res.json().catch(() => ({}) as T);
}

export interface Task {
  id: number;
  title: string;
  priority: string;
  status: string;
  assigned_to: string;
  created_at: string;
  completed_at: string | null;
}

export interface Interview {
  id: number;
  candidate_name: string;
  date_time: string;
  mode: string;
  internal_room_url: string;
}

export interface Activity {
  id: number;
  message: string;
  created_at: string;
  task_id: number | null;
}

export const tasksApi = {
  list: (assignedTo?: string) =>
    request<Task[]>("GET", "/tasks" + (assignedTo ? `?assigned_to=${encodeURIComponent(assignedTo)}` : "")),
  create: (data: { title: string; priority: string; assigned_to: string }) =>
    request<Task>("POST", "/tasks", data),
  update: (id: number, data: { status?: string }) =>
    request<Task>("PATCH", `/tasks/${id}`, data),
  delete: (id: number) => request<void>("DELETE", `/tasks/${id}`),
};

export const interviewsApi = {
  list: () => request<Interview[]>("GET", "/interviews"),
  create: (data: { candidate_name: string; date_time: string; mode: string }) =>
    request<Interview>("POST", "/interviews", data),
  delete: (id: number) => request<void>("DELETE", `/interviews/${id}`),
};

export const activityApi = {
  list: () => request<Activity[]>("GET", "/activity"),
};
