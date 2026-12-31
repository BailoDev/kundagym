import { apiFetch, initPage, showAlert, formatDate, escapeHtml } from "./app.js";

initPage();

let editingId = null;
let searchTimer = null;

const modal = document.getElementById("member-modal");
const form = document.getElementById("member-form");

document.getElementById("add-member-btn").addEventListener("click", () => openModal(null));
document.getElementById("member-modal-close").addEventListener("click", closeModal);
document.getElementById("member-cancel").addEventListener("click", closeModal);
document.getElementById("member-search").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadMembers(e.target.value), 300);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    fullName: document.getElementById("m-fullname").value.trim(),
    phone: document.getElementById("m-phone").value.trim(),
    email: document.getElementById("m-email").value.trim(),
    gender: document.getElementById("m-gender").value,
    address: document.getElementById("m-address").value.trim(),
  };

  try {
    if (editingId) {
      await apiFetch(`/members/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      showAlert("member-alert", "Member updated successfully", "success");
    } else {
      await apiFetch("/members", { method: "POST", body: JSON.stringify(payload) });
      showAlert("member-alert", "Member added successfully", "success");
    }
    closeModal();
    loadMembers(document.getElementById("member-search").value);
  } catch (error) {
    showAlert("member-alert", error.message);
  }
});

async function loadMembers(search = "") {
  try {
    const members = await apiFetch(`/members?search=${encodeURIComponent(search)}`);
    const tbody = document.getElementById("members-tbody");

    if (!members.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="7">No members found.</td></tr>`;
      return;
    }

    tbody.innerHTML = members
      .map(
        (m) => `
        <tr>
          <td>${escapeHtml(m.fullName)}</td>
          <td>${escapeHtml(m.phone)}</td>
          <td>${escapeHtml(m.email)}</td>
          <td>${escapeHtml(m.gender)}</td>
          <td>${escapeHtml(m.address)}</td>
          <td>${formatDate(m.registrationDate)}</td>
          <td>
            <button class="btn btn-edit" data-edit="${m._id}">Edit</button>
            <button class="btn btn-delete" data-delete="${m._id}">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-edit]").forEach((btn) =>
      btn.addEventListener("click", () => openModal(btn.dataset.edit, members))
    );
    tbody.querySelectorAll("[data-delete]").forEach((btn) =>
      btn.addEventListener("click", () => deleteMember(btn.dataset.delete))
    );
  } catch (error) {
    showAlert("member-alert", error.message);
  }
}

async function openModal(id, members = []) {
  editingId = id || null;
  document.getElementById("member-modal-title").textContent = id ? "Edit Member" : "Add Member";
  form.reset();
  document.getElementById("member-id").value = id || "";

  if (id && members) {
    const member = members.find((m) => m._id === id);
    if (member) {
      document.getElementById("m-fullname").value = member.fullName;
      document.getElementById("m-phone").value = member.phone;
      document.getElementById("m-email").value = member.email;
      document.getElementById("m-gender").value = member.gender;
      document.getElementById("m-address").value = member.address;
    }
  }
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  editingId = null;
  form.reset();
}

async function deleteMember(id) {
  if (!confirm("Delete this member permanently?")) return;
  try {
    await apiFetch(`/members/${id}`, { method: "DELETE" });
    showAlert("member-alert", "Member deleted", "success");
    loadMembers(document.getElementById("member-search").value);
  } catch (error) {
    showAlert("member-alert", error.message);
  }
}

loadMembers();
