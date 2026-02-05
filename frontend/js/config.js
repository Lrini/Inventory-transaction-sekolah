/**
 * config.js - Core System Configuration
 */

const API_BASE_URL = "http://127.0.0.1:8000/api";
const CSRF_URL = "http://127.0.0.1:8000/sanctum/csrf-cookie";

async function apiRequest(endpoint, options = {}) {
    const getXsrfToken = () => {
        const cookies = document.cookie.split('; ');
        const xsrfCookie = cookies.find(row => row.startsWith('XSRF-TOKEN='));
        return xsrfCookie ? decodeURIComponent(xsrfCookie.split('=')[1]) : null;
    };

    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-XSRF-TOKEN': getXsrfToken(),
        ...options.headers
    };

    const token = localStorage.getItem('token');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: "include"
    });

    if (response.status === 204) return null;

    const data = await response.json();

    // PERBAIKAN: Hanya redirect ke login jika BUKAN di halaman index.html
    if (response.status === 401) {
        if (!window.location.href.includes('index.html') && !window.location.href.includes('login.html')) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
        // Tetap throw error agar bisa ditangkap oleh try-catch di transaction.js
        throw new Error('Unauthorized');
    }

    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
}

const AuthService = {
    async login(email, password) {
        await fetch(CSRF_URL, { credentials: "include" }); 
        return apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    async logout() {
        try {
            await apiRequest('/logout', { method: 'POST' });
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            localStorage.clear();
            window.location.href = 'login.html';
        }
    }
};

function showNotification(message, type = 'success') {
    const colors = { success: 'bg-green-500', error: 'bg-red-500', info: 'bg-blue-500' };
    const oldNote = document.getElementById('global-notification');
    if (oldNote) oldNote.remove();

    const notification = document.createElement('div');
    notification.id = 'global-notification';
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded shadow-lg z-[9999] transition-opacity duration-500`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('opacity-0');
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}