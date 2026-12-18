const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api'
).replace(/\/$/, '');

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.error || `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return data;
}

export async function fetchProblemsApi() {
  const data = await request('/problems');
  return data.problems;
}

export async function createProblemApi(problem) {
  const data = await request('/problems', {
    method: 'POST',
    body: JSON.stringify(problem),
  });
  return data.problem;
}

export async function updateProblemApi(id, problem) {
  const data = await request(`/problems/${id}`, {
    method: 'PUT',
    body: JSON.stringify(problem),
  });
  return data.problem;
}

export async function updateConfidenceApi(id, confidence) {
  const data = await request(`/problems/${id}/confidence`, {
    method: 'PATCH',
    body: JSON.stringify({ confidence }),
  });
  return data.problem;
}

export async function markRevisedApi(id) {
  const data = await request(`/problems/${id}/revise`, {
    method: 'PATCH',
  });
  return data.problem;
}

export async function deleteProblemApi(id) {
  return request(`/problems/${id}`, {
    method: 'DELETE',
  });
}
