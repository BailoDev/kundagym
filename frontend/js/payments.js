import { apiFetch, initPage, showAlert, formatDate, formatMoney, escapeHtml } from "./app.js";

initPage();

const modal = document.getElementById("payment-modal");
const form = document.getElementById("payment-form");

let membersCache = [];

document.getElementById("add-payment-btn").addEventListener("click", openModal);
document.getElementById("payment-modal-close").addEventListener("click", closeModal);
document.getElementById("payment-cancel").addEventListener("click", closeModal);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    member: document.getElementById("pay-member").value,
    amount: Number(document.getElementById("pay-amount").value),
    paymentDate: document.getElementById("pay-date").value,
    paymentMethod: document.getElementById("pay-method").value,
    notes: document.getElementById("pay-notes").value.trim(),
  };

  try {
    await apiFetch("/payments", { method: "POST", body: JSON.stringify(payload) });
    showAlert("payment-alert", "Payment recorded", "success");
    closeModal();
    loadPayments();
  } catch (error) {
    showAlert("payment-alert", error.message);
  }
});

async function loadPayments() {
  try {
    const payments = await apiFetch("/payments");
    const tbody = document.getElementById("payments-tbody");

    if (!payments.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">No payments recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = payments
      .map(
        (p) => `
        <tr>
          <td>${escapeHtml(p.member ? p.member.fullName : "Deleted member")}</td>
          <td>${formatMoney(p.amount)}</td>
          <td>${formatDate(p.paymentDate)}</td>
          <td>${escapeHtml(p.paymentMethod)}</td>
          <td>${escapeHtml(p.notes || "-")}</td>
          <td>
            <button class="btn btn-delete" data-delete="${p._id}">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-delete]").forEach((btn) =>
      btn.addEventListener("click", () => deletePayment(btn.dataset.delete))
    );
  } catch (error) {
    showAlert("payment-alert", error.message);
  }
}

async function openModal() {
  form.reset();
  document.getElementById("pay-date").value = new Date().toISOString().slice(0, 10);

  try {
    membersCache = await apiFetch("/members");
    const select = document.getElementById("pay-member");
    select.innerHTML = membersCache.length
      ? membersCache.map((m) => `<option value="${m._id}">${escapeHtml(m.fullName)}</option>`).join("")
      : `<option value="">No members — add members first</option>`;
    modal.classList.remove("hidden");
  } catch (error) {
    showAlert("payment-alert", error.message);
  }
}

function closeModal() {
  modal.classList.add("hidden");
  form.reset();
}

async function deletePayment(id) {
  if (!confirm("Delete this payment record?")) return;
  try {
    await apiFetch(`/payments/${id}`, { method: "DELETE" });
    showAlert("payment-alert", "Payment deleted", "success");
    loadPayments();
  } catch (error) {
    showAlert("payment-alert", error.message);
  }
}

loadPayments();
