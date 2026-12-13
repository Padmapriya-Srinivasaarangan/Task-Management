
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("taskflow_token");
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export function getTasks() {
  return apiRequest("/tasks");
}

export function createTask(task) {
  return apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export function updateTask(id, task) {
  return apiRequest(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task),
  });
}

export function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, {
    method: "DELETE",
  });
}

export function loginUser(credentials) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function registerUser(userData) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}


// UPDATE PROFILE
export function updateProfile(data) {
  return apiRequest("/auth/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// CHANGE PASSWORD
export function changePassword(data) {
  return apiRequest("/auth/change-password", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// DELETE ACCOUNT
export function deleteAccount(data) {
  return apiRequest("/auth/delete-account", {
    method: "DELETE",
    body: JSON.stringify(data),
  });
}
// GET LOGGED-IN USER PROFILE
export function getProfile() {
  return apiRequest("/auth/me");
}