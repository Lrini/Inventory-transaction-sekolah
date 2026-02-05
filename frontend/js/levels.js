let editingId = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadLevels();
});

// 1. Load data ke tabel
async function loadLevels() {
    try {
        const data = await apiRequest('/levels');
        const tbody = document.getElementById('levelsTable');
        tbody.innerHTML = '';
        
        // Laravel Resource biasanya membungkus data dalam properti 'data'
        const levels = data.data || data; 
        
        if (levels.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-gray-500">No levels found</td></tr>';
            return;
        }
        
        levels.forEach(level => {
            const row = document.createElement('tr');
            row.className = 'border-b hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-4 py-3">${level.name}</td>
                <td class="px-4 py-3">${level.description || '-'}</td>
                <td class="px-4 py-3 text-center">${level.items_count || 0}</td>
                <td class="px-4 py-3 text-center">
                    <button onclick="editLevel(${level.id})" class="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 mr-2">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteLevel(${level.id})" class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        showNotification('Failed to load levels', 'error');
    }
}

// 2. Handler untuk Simpan (Tambah atau Update)
document.getElementById('levelForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('levelName').value,
        description: document.getElementById('levelDescription').value
    };
    
    try {
        if (editingId) {
            // Jika sedang edit, gunakan method PUT
            await apiRequest(`/levels/${editingId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            showNotification('Level updated successfully', 'success');
        } else {
            // Jika baru, gunakan method POST
            await apiRequest('/levels', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            showNotification('Level created successfully', 'success');
        }
        
        resetForm();
        await loadLevels();
    } catch (error) {
        showNotification(error.message, 'error');
    }
});

// 3. Fungsi Edit Level
async function editLevel(id) {
    try {
        const data = await apiRequest(`/levels/${id}`);
        const level = data.data || data;
        
        document.getElementById('levelId').value = level.id;
        document.getElementById('levelName').value = level.name;
        document.getElementById('levelDescription').value = level.description || '';
        
        editingId = id; // Set ID yang sedang diedit
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        showNotification('Failed to load level detail', 'error');
    }
}

// 4. Fungsi Hapus Level
async function deleteLevel(id) {
    if (!confirm('Are you sure you want to delete this level?')) {
        return;
    }
    
    try {
        await apiRequest(`/levels/${id}`, { method: 'DELETE' });
        showNotification('Level deleted successfully', 'success');
        await loadLevels();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// 5. Fungsi Reset Form
function resetForm() {
    document.getElementById('levelForm').reset();
    document.getElementById('levelId').value = '';
    editingId = null;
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