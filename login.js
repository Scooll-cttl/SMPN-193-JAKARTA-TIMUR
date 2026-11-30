// --- KONFIGURASI DAN VARIABEL ---
const loginSection = document.getElementById('login-section');
const examSection = document.getElementById('exam-section');
const loginForm = document.getElementById('loginForm');
const errorMsg = document.getElementById('error-msg');
const userDisplay = document.getElementById('user-display');
const alarmSound = document.getElementById('alarm-sound');
const warningOverlay = document.getElementById('warning-overlay');

// Simulasi Database Sederhana (Bisa ditambah manual di sini)
const validAccounts = [
    { user: "admin", pass: "123" },
    { user: "siswa1", pass: "ujian" },
    { user: "dipo", pass: "sma2" }
];

// Cek apakah user sedang dalam sesi ujian saat reload
let isExamActive = false;

// --- FUNGSI UTAMA ---

// 1. Inisialisasi Saat Halaman Dimuat
window.onload = function() {
    checkBlockedStatus();
    
    // Jika sebelumnya crash/keluar paksa saat ujian, kita kunci
    if(localStorage.getItem('examSession') === 'active') {
        alert("Sesi Ujian Sebelumnya Belum Selesai! Silakan Login Kembali.");
        // Kita tetap di halaman login, tapi status aktif masih tersimpan
    }
};

// 2. Logika Login (Server 1)
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username').value;
    const passwordInput = document.getElementById('password').value;
    
    // Cek Blokir Lokal
    if (localStorage.getItem('blocked_' + usernameInput)) {
        showError("AKUN INI DIBLOKIR KARENA MELANGGAR ATURAN!");
        return;
    }

    // Cek Kredensial
    const account = validAccounts.find(acc => acc.user === usernameInput && acc.pass === passwordInput);

    if (account) {
        startExam(usernameInput);
    } else {
        showError("Username atau Password Salah!");
    }
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove('hidden');
    setTimeout(() => errorMsg.classList.add('hidden'), 3000);
}

// 3. Masuk ke Mode Ujian (Server 2)
function startExam(username) {
    // Sembunyikan Login, Tampilkan Ujian
    loginSection.classList.add('hidden');
    examSection.classList.remove('hidden');
    examSection.style.display = 'flex'; // Force flex layout
    
    userDisplay.textContent = "Peserta: " + username;
    
    // Aktifkan Protokol Keamanan
    activateSecurityProtocol(username);
}

// 4. PROTOKOL KEAMANAN (Anti Contek)
function activateSecurityProtocol(username) {
    isExamActive = true;
    localStorage.setItem('examSession', 'active');
    localStorage.setItem('currentUser', username);

    // A. Full Screen Otomatis
    enterFullscreen();

    // B. Brightness Simulation (Overlay Putih Transparan Tipis saat masuk)
    // Browser tidak bisa ubah brightness hardware, jadi kita pakai trik overlay
    const flash = document.createElement('div');
    flash.style.position = 'fixed';
    flash.style.top = 0; flash.style.left = 0;
    flash.style.width = '100%'; flash.style.height = '100%';
    flash.style.background = 'white';
    flash.style.zIndex = 10000;
    flash.style.transition = 'opacity 1s';
    document.body.appendChild(flash);
    
    // Mainkan suara welcome (perlu interaksi user dulu, tombol login sudah trigger ini)
    // Lalu hilangkan flash perlahan
    setTimeout(() => {
        flash.style.opacity = '0';
        setTimeout(() => flash.remove(), 1000);
    }, 100);

    // C. Deteksi Pindah Tab / Minimize / Split Screen
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // D. Deteksi Blur (Klik di luar browser / split screen di beberapa OS)
    window.addEventListener('blur', handleWindowBlur);
    
    // E. Cegah Klik Kanan & Shortcut
    document.addEventListener('contextmenu', event => event.preventDefault());
    document.addEventListener('keydown', preventShortcuts);
}

// Fungsi Memaksa Fullscreen
function enterFullscreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => {
            console.log("Fullscreen ditolak user, memaksa ulang...");
        });
    } else if (elem.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }
}

// Handler jika user pindah tab
function handleVisibilityChange() {
    if (document.hidden && isExamActive) {
        triggerAlarm("TERDETEKSI KELUAR TAB!");
    }
}

// Handler jika window kehilangan fokus (split screen / klik aplikasi lain)
function handleWindowBlur() {
    if (isExamActive) {
        triggerAlarm("JANGAN BUKA APLIKASI LAIN!");
    }
}

// Fungsi Memicu Alarm & Blokir
function triggerAlarm(reason) {
    // 1. Bunyikan Alarm
    alarmSound.play().catch(e => console.log("Audio play error:", e));
    
    // 2. Tampilkan Overlay Peringatan
    warningOverlay.classList.remove('hidden');
    
    // 3. Blokir Akun Secara Permanen (di browser ini)
    const currentUser = localStorage.getItem('currentUser');
    if(currentUser) {
        localStorage.setItem('blocked_' + currentUser, 'true');
        console.log("User diblokir: " + currentUser);
    }

    // 4. Paksa Keluar dari Fullscreen (biar user panik lihat desktop)
    if (document.exitFullscreen) {
        document.exitFullscreen();
    }
}

// Tombol Lanjutkan (Hanya menyembunyikan overlay, alarm tetap bunyi sampai user interaksi lagi atau refresh)
function resumeExam() {
    warningOverlay.classList.add('hidden');
    alarmSound.pause();
    alarmSound.currentTime = 0;
    
    // Paksa fullscreen lagi
    enterFullscreen();
    
    // Catatan: Di sistem nyata, setelah kena blokir, user harus login ulang 
    // tapi akan ditolak karena flag 'blocked_...' sudah diset.
    // Di sini kita biarkan mereka lanjut tapi status sudah tercatat.
}

// Cegah Shortcut (Alt+Tab, F12, dll)
function preventShortcuts(e) {
    // Cegah F12, Ctrl+Shift+I, Ctrl+U
    if (
        e.key === "F12" || 
        (e.ctrlKey && e.shiftKey && e.key === "I") || 
        (e.ctrlKey && e.key === "u")
    ) {
        e.preventDefault();
        triggerAlarm("MENCoba MEMBUKA INSPECT ELEMENT!");
    }
}

// Cek Status Blokir saat load
function checkBlockedStatus() {
    // Logic ini bisa dikembangkan untuk mengecek semua input
}
