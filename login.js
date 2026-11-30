// Data Pengguna
const users = [
  { username: 'admin', password: 'admin123', name: 'Administrator' },
  { username: 'guru', password: 'guru123', name: 'Bapak/Ibu Guru' },
  { username: 'siswa', password: 'siswa123', name: 'Peserta Didik' }
];

// Riwayat blokir
window.blockedUsers = JSON.parse(localStorage.getItem('blockedUsers') || '{}');

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const server = document.getElementById('serverChoice').value;

  // Cek blokir
  if (window.blockedUsers[username]) {
    alert('🚫 Akun Anda telah diblokir karena keluar dari sistem!');
    return;
  }

  // Cek akun
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    alert('❌ Nama pengguna atau kata sandi salah!');
    return;
  }

  // Simpan sesi
  sessionStorage.setItem('currentUser', JSON.stringify(user));
  sessionStorage.setItem('serverType', server);
  window.location.href = server + '.html';
});
