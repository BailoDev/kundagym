// Shared API helper + auth guard for all admin pages

export const API_URL = "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("gms_token");
}

export function getAdmin() {
  try {
    return JSON.parse(localStorage.getItem("gms_admin"));
  } catch {
    return null;
  }
}

// Redirect to login if there is no token (protects admin pages)
export function requireAuth() {
  if (!getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    logout();
    throw new Error("Session expired. Please log in again.");
  }
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export function logout() {
  localStorage.removeItem("gms_token");
  localStorage.removeItem("gms_admin");
  window.location.href = "login.html";
}

// Wire up the logout button if present on the page
export function initPage() {
  requireAuth();
  const admin = getAdmin();
  const nameEl = document.getElementById("admin-name");
  if (admin && nameEl) nameEl.textContent = admin.name || admin.email;
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
}

export function showAlert(id, message, type = "error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type}`;
  setTimeout(() => el.classList.add("hidden"), 4000);
}

export function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatMoney(value) {
  return `${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ---------- Dashboard page logic ----------
export async function loadDashboard() {
  initPage();
  try {
    const [stats, members] = await Promise.all([
      apiFetch("/stats"),
      apiFetch("/members"),
    ]);

    document.getElementById("stat-total").textContent = stats.totalMembers;
    document.getElementById("stat-active").textContent = stats.activeMembers;
    document.getElementById("stat-expired").textContent = stats.expiredMemberships;
    document.getElementById("stat-collected").textContent = formatMoney(stats.totalCollected);

    const tbody = document.getElementById("recent-members");
    const recent = members.slice(0, 5);
    if (!recent.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="4">No members yet. Add members from the Members page.</td></tr>`;
      return;
    }
    tbody.innerHTML = recent
      .map(
        (m) => `
        <tr>
          <td>${escapeHtml(m.fullName)}</td>
          <td>${escapeHtml(m.email)}</td>
          <td>${escapeHtml(m.phone)}</td>
          <td>${formatDate(m.registrationDate)}</td>
        </tr>`
      )
      .join("");
  } catch (error) {
    console.error("Dashboard load error:", error);
  }
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
