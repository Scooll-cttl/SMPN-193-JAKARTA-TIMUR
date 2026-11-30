
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // Login demo administrator
  if (username === "admin" && password === "Admin@12345") {
    sessionStorage.setItem("examguard_admin_name", "Administrator");
    sessionStorage.setItem("examguard_role", "admin");

    message.style.color = "#00eaff";
    message.textContent = "Login berhasil! Mengalihkan...";

    setTimeout(() => {
      window.location.href = "server1/index.html";
    }, 700);

    return;
  }

  message.style.color = "#ff7777";
  message.textContent = "Username atau password salah!";
});
