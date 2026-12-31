import { API_URL, getToken } from "./app.js";

const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");
const loginBtn = document.getElementById("login-btn");

// Already logged in? Go straight to the dashboard
if (getToken()) {
  window.location.href = "index.html";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.add("hidden");
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing In...";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    localStorage.setItem("gms_token", data.token);
    localStorage.setItem("gms_admin", JSON.stringify({ name: data.name, email: data.email }));
    window.location.href = "index.html";
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("hidden");
    loginBtn.disabled = false;
    loginBtn.textContent = "Sign In";
  }
});
