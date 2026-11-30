/* ==========================================
   EXAMGUARD — LOGIN SYSTEM
   File: login.js
   ========================================== */

const ACCOUNT_KEY = "examguard_accounts_v1";
const SESSION_KEY = "eg_session";
const LOG_KEY = "examguard_logs_v1";


/* ---------- ELEMENT ---------- */

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const msg = document.getElementById("msg");


/* ---------- ACCOUNT DATABASE ---------- */

function getAccounts() {
  let accounts;

  try {
    accounts = JSON.parse(
      localStorage.getItem(ACCOUNT_KEY) || "null"
    );
  } catch (error) {
    accounts = null;
  }

  /*
    Buat akun admin awal jika database belum ada.
  */
  if (!Array.isArray(accounts)) {

    accounts = [
      {
        id: "ADMIN-001",
        name: "Administrator",
        username: "admin",
        password: "admin123",
        role: "admin",
        active: true,
        online: false,
        lastLogin: null
      }
    ];

    localStorage.setItem(
      ACCOUNT_KEY,
      JSON.stringify(accounts)
    );
  }

  return accounts;
}


/* ---------- SAVE ACCOUNT ---------- */

function saveAccounts(accounts) {
  localStorage.setItem(
    ACCOUNT_KEY,
    JSON.stringify(accounts)
  );
}


/* ---------- LOG ---------- */

function addLog(message) {

  let logs = [];

  try {
    logs = JSON.parse(
      localStorage.getItem(LOG_KEY) || "[]"
    );
  } catch (error) {
    logs = [];
  }

  logs.unshift({
    time: Date.now(),
    message: message
  });

  /*
    Simpan maksimal 100 aktivitas.
  */
  localStorage.setItem(
    LOG_KEY,
    JSON.stringify(logs.slice(0, 100))
  );
}


/* ---------- MESSAGE ---------- */

function showMessage(message, type = "error") {

  if (!msg) return;

  msg.textContent = message;

  if (type === "success") {
    msg.style.color = "#63ffc0";
    msg.style.textShadow = "0 0 12px rgba(99,255,192,.5)";
  } else {
    msg.style.color = "#ff7d88";
    msg.style.textShadow = "0 0 12px rgba(255,80,100,.4)";
  }
}


/* ---------- LOGIN ---------- */

if (loginForm) {

  loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const username =
      usernameInput.value.trim();

    const password =
      passwordInput.value;

    if (!username || !password) {

      showMessage(
        "Username dan password wajib diisi."
      );

      return;
    }


    const accounts = getAccounts();


    /*
      Cari username tanpa membedakan
      huruf besar/kecil.
    */
    const account = accounts.find(
      user =>
        String(user.username).toLowerCase() ===
        username.toLowerCase()
    );


    /* Username tidak ditemukan */

    if (!account) {

      showMessage(
        "Username atau password salah."
      );

      return;
    }


    /* Password salah */

    if (account.password !== password) {

      showMessage(
        "Username atau password salah."
      );

      return;
    }


    /* Akun diblokir */

    if (account.active === false) {

      showMessage(
        "AKUN DIBLOKIR. Hubungi administrator."
      );

      return;
    }


    /* ---------- LOGIN BERHASIL ---------- */

    const loginTime = Date.now();

    account.online = true;
    account.lastLogin = loginTime;

    saveAccounts(accounts);


    /* Buat session */

    const session = {

      id: account.id,

      name: account.name,

      username: account.username,

      role: account.role,

      loginAt: loginTime

    };


    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );


    /* Catat aktivitas */

    addLog(
      `Login berhasil — ${account.name} (${account.username})`
    );


    showMessage(
      "LOGIN BERHASIL — MEMBUKA SISTEM...",
      "success"
    );


    /*
      Sedikit delay supaya pesan sukses
      terlihat sebelum pindah halaman.
    */
    setTimeout(function () {

      if (account.role === "admin") {

        window.location.href =
          "server1/index.html";

      } else {

        window.location.href =
          "server2/index.html";

      }

    }, 600);

  });

}


/* ---------- ENTER KEY ---------- */

if (usernameInput && passwordInput) {

  usernameInput.addEventListener(
    "keydown",
    function (event) {

      if (event.key === "Enter") {
        event.preventDefault();

        if (passwordInput.value) {
          loginForm.requestSubmit();
        } else {
          passwordInput.focus();
        }

      }

    }
  );

}


/* ---------- AUTO FOCUS ---------- */

if (usernameInput) {
  usernameInput.focus();
      }
