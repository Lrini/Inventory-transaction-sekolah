/**
 * auth.js - Login Interaction Handler
 */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');

    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // UI Feedback: Disable tombol saat loading
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Authenticating...';
        errorMessage.classList.add('hidden');
        
        try {
            // Memanggil AuthService dari config.js
            const response = await AuthService.login(email, password);
            
            if (response.success) {
                // Simpan data dengan aman
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                
                showNotification('Login successful! Redirecting...', 'success');
                
                // Beri sedikit jeda agar user bisa melihat notifikasi sukses
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        } catch (error) {
            // Tampilkan pesan error dari Laravel
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
            
            // Reset tombol
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Login';
        }
    });
});