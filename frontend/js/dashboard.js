/**
 * Dashboard Logic - Senior Developer Version
 */
let purchaseChart;
let currentPeriod = 'daily';

document.addEventListener('DOMContentLoaded', async () => {
    // Proteksi halaman
    if (!localStorage.getItem('token')) {
        window.location.href = 'login.html';
        return;
    }
    
    await loadUserInfo();
    await loadStats();
    await loadChart('daily');
});

// Helper: Format ke Rupiah (Contoh: Rp 1.500.000)
function formatRupiah(value) {
    return 'Rp ' + parseFloat(value).toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
}

async function loadUserInfo() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        document.getElementById('userName').textContent = user.name;
    }
}

async function loadStats() {
    try {
        const response = await apiRequest('/dashboard/stats');
        
        if (response.success) {
            const stats = response.data;
            document.getElementById('totalItems').textContent = stats.total_items;
            
            // PERBAIKAN: Menggunakan formatRupiah untuk Total Revenue
            document.getElementById('totalRevenue').textContent = formatRupiah(stats.total_revenue);
            
            document.getElementById('totalTransactions').textContent = stats.total_transactions;
            document.getElementById('lowStockItems').textContent = stats.low_stock_items;
        }
    } catch (error) {
        showNotification('Failed to load stats', 'error');
    }
}

async function loadChart(period) {
    try {
        const response = await apiRequest(`/dashboard/chart?period=${period}`);
        
        // Pastikan kita mengambil array data di dalam response
        // Jika response adalah { success: true, data: [...] }
        const chartData = response.data || response; 

        if (Array.isArray(chartData)) {
            updateChart(chartData, period);
            updateChartButtons(period);
        } else {
            console.error('Data chart bukan array:', chartData);
            throw new Error('Invalid data format');
        }
    } catch (error) {
        console.error('Detail Error Chart:', error);
        showNotification('Failed to load chart', 'error');
    }
}

function updateChart(data, period) {
    const canvas = document.getElementById('purchaseChart');
    if (!canvas) return; // Keamanan jika element tidak ada
    
    const ctx = canvas.getContext('2d');
    
    if (purchaseChart) {
        purchaseChart.destroy();
    }

    purchaseChart = new Chart(ctx, {
        type: 'line',
        data: {
            // Memastikan data yang di-map ada
            labels: data.map(item => item.label || ''), 
            datasets: [{
                label: 'Revenue (Rp)',
                data: data.map(item => item.revenue || 0),
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatRupiah(value);
                        }
                    }
                }
            }
        }
    });
}

function updateChartButtons(period) {
    const buttons = {
        daily: 'btnDaily',
        monthly: 'btnMonthly',
        yearly: 'btnYearly'
    };

    // Loop semua button ID dan sesuaikan stylenya
    Object.keys(buttons).forEach(key => {
        const btn = document.getElementById(buttons[key]);
        if (!btn) return; // Keamanan jika element tidak ditemukan

        if (key === period) {
            // Style saat tombol AKTIF (Biru)
            btn.className = 'px-4 py-2 bg-blue-600 text-white rounded transition-all text-sm font-medium';
        } else {
            // Style saat tombol TIDAK AKTIF (Abu-abu)
            btn.className = 'px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-all text-sm font-medium';
        }
    });
}

/**
 * Fungsi logout untuk menghubungkan UI dengan AuthService di config.js
 */
async function logout() {
    try {
        // Tampilkan notifikasi loading (opsional)
        showNotification('Sedang keluar...', 'info');
        
        // Panggil fungsi logout global dari config.js
        await AuthService.logout();
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Gagal keluar dari sistem', 'error');
    }
}