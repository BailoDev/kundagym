import { apiFetch, initPage, showAlert, formatDate, formatMoney, escapeHtml } from "./app.js";

initPage();

let editingPlanId = null;

const planModal = document.getElementById("plan-modal");
const assignModal = document.getElementById("assign-modal");
const planForm = document.getElementById("plan-form");
const assignForm = document.getElementById("assign-form");

let plansCache = [];

document.getElementById("add-plan-btn").addEventListener("click", () => openPlanModal(null));
document.getElementById("plan-modal-close").addEventListener("click", closePlanModal);
document.getElementById("plan-cancel").addEventListener("click", closePlanModal);
document.getElementById("assign-btn").addEventListener("click", openAssignModal);
document.getElementById("assign-modal-close").addEventListener("click", () => assignModal.classList.add("hidden"));
document.getElementById("assign-cancel").addEventListener("click", () => assignModal.classList.add("hidden"));

planForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("p-name").value.trim(),
    durationMonths: Number(document.getElementById("p-duration").value),
    price: Number(document.getElementById("p-price").value),
    description: document.getElementById("p-description").value.trim(),
  };
  try {
    if (editingPlanId) {
      await apiFetch(`/memberships/${editingPlanId}`, { method: "PUT", body: JSON.stringify(payload) });
      showAlert("membership-alert", "Plan updated", "success");
    } else {
      await apiFetch("/memberships", { method: "POST", body: JSON.stringify(payload) });
      showAlert("membership-alert", "Plan created", "success");
    }
    closePlanModal();
    loadPlans();
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
});

assignForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    memberId: document.getElementById("a-member").value,
    planId: document.getElementById("a-plan").value,
    startDate: document.getElementById("a-start").value,
  };
  try {
    await apiFetch("/memberships/assign", { method: "POST", body: JSON.stringify(payload) });
    showAlert("membership-alert", "Plan assigned to member", "success");
    assignModal.classList.add("hidden");
    loadAssignments();
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
});

async function loadPlans() {
  try {
    plansCache = await apiFetch("/memberships");
    const tbody = document.getElementById("plans-tbody");

    if (!plansCache.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5">No plans yet. Create one with "+ New Plan".</td></tr>`;
      return;
    }

    tbody.innerHTML = plansCache
      .map(
        (p) => `
        <tr>
          <td>${escapeHtml(p.name)}</td>
          <td>${p.durationMonths} month${p.durationMonths > 1 ? "s" : ""}</td>
          <td>${formatMoney(p.price)}</td>
          <td>${escapeHtml(p.description || "-")}</td>
          <td>
            <button class="btn btn-edit" data-edit="${p._id}">Edit</button>
            <button class="btn btn-delete" data-delete="${p._id}">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-edit]").forEach((btn) =>
      btn.addEventListener("click", () => openPlanModal(btn.dataset.edit))
    );
    tbody.querySelectorAll("[data-delete]").forEach((btn) =>
      btn.addEventListener("click", () => deletePlan(btn.dataset.delete))
    );
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
}

async function loadAssignments() {
  try {
    const assignments = await apiFetch("/memberships/assigned");
    const tbody = document.getElementById("assignments-tbody");

    if (!assignments.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">No memberships assigned yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = assignments
      .map(
        (a) => `
        <tr>
          <td>${escapeHtml(a.member ? a.member.fullName : "Deleted member")}</td>
          <td>${escapeHtml(a.membership ? a.membership.name : "-")}</td>
          <td>${formatDate(a.startDate)}</td>
          <td>${formatDate(a.expiryDate)}</td>
          <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
          <td>
            <button class="btn btn-delete" data-delete="${a._id}">Remove</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-delete]").forEach((btn) =>
      btn.addEventListener("click", () => deleteAssignment(btn.dataset.delete))
    );
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
}

async function openPlanModal(id) {
  editingPlanId = id || null;
  planForm.reset();
  document.getElementById("plan-modal-title").textContent = id ? "Edit Plan" : "New Membership Plan";
  if (id) {
    const plan = plansCache.find((p) => p._id === id);
    if (plan) {
      document.getElementById("p-name").value = plan.name;
      document.getElementById("p-duration").value = plan.durationMonths;
      document.getElementById("p-price").value = plan.price;
      document.getElementById("p-description").value = plan.description || "";
    }
  }
  planModal.classList.remove("hidden");
}

function closePlanModal() {
  planModal.classList.add("hidden");
  editingPlanId = null;
  planForm.reset();
}

async function openAssignModal() {
  assignForm.reset();
  document.getElementById("a-start").value = new Date().toISOString().slice(0, 10);

  try {
    const [members, plans] = await Promise.all([
      apiFetch("/members"),
      apiFetch("/memberships"),
    ]);

    const memberSelect = document.getElementById("a-member");
    const planSelect = document.getElementById("a-plan");

    memberSelect.innerHTML = members.length
      ? members.map((m) => `<option value="${m._id}">${escapeHtml(m.fullName)}</option>`).join("")
      : `<option value="">No members — add members first</option>`;
    planSelect.innerHTML = plans.length
      ? plans.map((p) => `<option value="${p._id}">${escapeHtml(p.name)} (${formatMoney(p.price)})</option>`).join("")
      : `<option value="">No plans — create a plan first</option>`;

    assignModal.classList.remove("hidden");
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
}

async function deletePlan(id) {
  if (!confirm("Delete this plan?")) return;
  try {
    await apiFetch(`/memberships/${id}`, { method: "DELETE" });
    showAlert("membership-alert", "Plan deleted", "success");
    loadPlans();
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
}

async function deleteAssignment(id) {
  if (!confirm("Remove this assigned membership?")) return;
  try {
    await apiFetch(`/memberships/assigned/${id}`, { method: "DELETE" });
    showAlert("membership-alert", "Assignment removed", "success");
    loadAssignments();
  } catch (error) {
    showAlert("membership-alert", error.message);
  }
}

loadPlans();
loadAssignments();
