let currentReport = null;

document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('reportDate').value = today;
    document.getElementById('reportYear').value = new Date().getFullYear();
    
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    document.getElementById('reportMonth').value = currentMonth;
    
    // Handle report type change
    document.getElementById('reportType').addEventListener('change', updateFieldsVisibility);
});

// Update fields visibility based on report type
function updateFieldsVisibility() {
    const reportType = document.getElementById('reportType').value;
    
    // Hide all fields
    document.getElementById('dateField').classList.add('hidden');
    document.getElementById('monthField').classList.add('hidden');
    document.getElementById('yearField').classList.add('hidden');
    document.getElementById('startDateField').classList.add('hidden');
    document.getElementById('endDateField').classList.add('hidden');
    
    // Show relevant fields
    switch (reportType) {
        case 'daily':
            document.getElementById('dateField').classList.remove('hidden');
            break;
        case 'monthly':
            document.getElementById('monthField').classList.remove('hidden');
            document.getElementById('yearField').classList.remove('hidden');
            break;
        case 'yearly':
            document.getElementById('yearField').classList.remove('hidden');
            break;
        case 'range':
            document.getElementById('startDateField').classList.remove('hidden');
            document.getElementById('endDateField').classList.remove('hidden');
            break;
    }
}

// Generate report
async function generateReport() {
    const reportType = document.getElementById('reportType').value;
    let endpoint = '/reports/';
    let params = '';
    
    switch (reportType) {
        case 'daily':
            const date = document.getElementById('reportDate').value;
            endpoint += `daily?date=${date}`;
            break;
        case 'monthly':
            const month = document.getElementById('reportMonth').value;
            const monthYear = document.getElementById('reportYear').value;
            endpoint += `monthly?month=${month}&year=${monthYear}`;
            break;
        case 'yearly':
            const year = document.getElementById('reportYear').value;
            endpoint += `yearly?year=${year}`;
            break;
        case 'range':
            const startDate = document.getElementById('startDate').value;
            const endDate = document.getElementById('endDate').value;
            
            if (!startDate || !endDate) {
                showNotification('Please select both start and end dates', 'error');
                return;
            }
            
            endpoint += `range?start_date=${startDate}&end_date=${endDate}`;
            break;
    }
    
    try {
        const data = await apiRequest(endpoint);
        
        if (data.success) {
            currentReport = data.data;
            displayReport(data.data);
        }
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Display report
function displayReport(report) {
    // Update summary
    document.getElementById('summaryTransactions').textContent = report.total_transactions;
    document.getElementById('summaryRevenue').textContent = '$' + formatCurrency(report.total_revenue);
    
    // Update table
    const tbody = document.getElementById('reportTable');
    tbody.innerHTML = '';
    
    if (report.transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-gray-500">No transactions found for this period</td></tr>';
        return;
    }
    
    report.transactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.className = 'border-b hover:bg-gray-50';
        
        const itemsList = transaction.transaction_items
            .map(item => `${item.item.name} (${item.quantity}x)`)
            .join(', ');
        
        row.innerHTML = `
            <td class="px-4 py-3">${transaction.transaction_code}</td>
            <td class="px-4 py-3">${formatDate(transaction.transaction_date)}</td>
            <td class="px-4 py-3">${itemsList}</td>
            <td class="px-4 py-3 text-right">$${formatCurrency(transaction.total_amount)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Export report to Excel (CSV format)
function exportReport() {
    if (!currentReport || !currentReport.transactions.length) {
        showNotification('No data to export', 'error');
        return;
    }
    
    // Create CSV content
    let csv = 'Transaction Code,Date,Items,Amount\n';
    
    currentReport.transactions.forEach(transaction => {
        const itemsList = transaction.transaction_items
            .map(item => `${item.item.name} (${item.quantity}x)`)
            .join('; ');
        
        csv += `${transaction.transaction_code},${formatDate(transaction.transaction_date)},"${itemsList}",${transaction.total_amount}\n`;
    });
    
    csv += `\n,Total Transactions:,${currentReport.total_transactions}\n`;
    csv += `,,Total Revenue:,${currentReport.total_revenue}\n`;
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `report_${new Date().getTime()}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showNotification('Report exported successfully', 'success');
}
// Tambahkan Helper Format Rupiah di bagian paling atas atau bawah file
function formatRupiah(value) {
    return 'Rp ' + parseFloat(value).toLocaleString('id-ID', { 
        minimumFractionDigits: 0,
        maximumFractionDigits: 0 
    });
}

// Tambahkan Helper Format Tanggal sederhana
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Update fungsi displayReport
function displayReport(report) {
    // 1. Update Summary (Konsisten ke Rupiah)
    document.getElementById('summaryTransactions').textContent = report.total_transactions || 0;
    document.getElementById('summaryRevenue').textContent = formatRupiah(report.total_revenue || 0);
    
    // 2. Update Table Detail
    const tbody = document.getElementById('reportTable');
    tbody.innerHTML = '';
    
    if (!report.transactions || report.transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-gray-500">Tidak ada transaksi ditemukan</td></tr>';
        return;
    }
    
    report.transactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.className = 'border-b hover:bg-gray-50';
        
        // Menggabungkan nama barang untuk kolom Items
        const itemsList = transaction.transaction_items
            .map(ti => `${ti.item ? ti.item.name : 'Item'} (${ti.quantity}x)`)
            .join(', ');
        
        row.innerHTML = `
            <td class="px-4 py-3 font-medium">${transaction.transaction_code}</td>
            <td class="px-4 py-3">${formatDate(transaction.transaction_date)}</td>
            <td class="px-4 py-3 text-sm text-gray-600">${itemsList}</td>
            <td class="px-4 py-3 text-right font-bold text-blue-600">${formatRupiah(transaction.total_amount)}</td>
        `;
        tbody.appendChild(row);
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