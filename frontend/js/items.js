let categories = [];
let levels = [];
let editingId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Memastikan user sudah login sebelum memuat data
    if (localStorage.getItem('token')) {
        await loadCategories();
        await loadLevels();
        await loadItems();
    } else {
        window.location.href = 'login.html';
    }
});

// --- 1. Load Categories ---
async function loadCategories() {
    try {
        const data = await apiRequest('/categories');
        categories = data.data || data;
        
        const select = document.getElementById('itemCategory');
        select.innerHTML = '<option value="">Select Category</option>';
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            select.appendChild(option);
        });
    } catch (error) {
        showNotification('Failed to load categories', 'error');
    }
}

// --- 2. Load Levels ---
async function loadLevels() {
    try {
        const data = await apiRequest('/levels');
        levels = data.data || data;
        
        const select = document.getElementById('itemLevel');
        select.innerHTML = '<option value="">Select Level</option>';
        
        levels.forEach(level => {
            const option = document.createElement('option');
            option.value = level.id;
            option.textContent = level.name;
            select.appendChild(option);
        });
    } catch (error) {
        showNotification('Failed to load levels', 'error');
    }
}

// --- 3. Load Items ---
async function loadItems() {
    try {
        const data = await apiRequest('/items');
        const tbody = document.getElementById('itemsTable');
        tbody.innerHTML = '';
        
        const items = data.data || data;
        
        if (!items || items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-8 text-center text-gray-500">No items found</td></tr>';
            return;
        }
        
        items.forEach(item => {
            const row = document.createElement('tr');
            row.className = 'border-b hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-4 py-3">${item.name}</td>
                <td class="px-4 py-3">${item.category ? item.category.name : '-'}</td>
                <td class="px-4 py-3">${item.level ? item.level.name : '-'}</td>
                <td class="px-4 py-3 text-right">${item.price}</td> 
                <td class="px-4 py-3 text-right ${item.stock < 10 ? 'text-red-600 font-bold' : ''}">${item.stock}</td>
                <td class="px-4 py-3 text-center">
                    <button onclick="editItem(${item.id})" class="text-yellow-500 hover:text-yellow-600 mr-2">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteItem(${item.id})" class="text-red-500 hover:text-red-600">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error(error);
        showNotification('Failed to load items', 'error');
    }
}

// --- 4. Submit Handler ---
document.getElementById('itemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('itemName').value,
        description: document.getElementById('itemDescription').value,
        price: document.getElementById('itemPrice').value,
        stock: document.getElementById('itemStock').value,
        category_id: document.getElementById('itemCategory').value,
        level_id: document.getElementById('itemLevel').value
    };
    
    try {
        if (editingId) {
            await apiRequest(`/items/${editingId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            showNotification('Item updated successfully');
        } else {
            await apiRequest('/items', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            showNotification('Item created successfully');
        }
        
        resetForm();
        await loadItems();
    } catch (error) {
        showNotification(error.message, 'error');
    }
});

// --- 5. Edit Item ---
async function editItem(id) {
    try {
        const data = await apiRequest(`/items/${id}`);
        const item = data.data || data;
        
        document.getElementById('itemId').value = item.id;
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemDescription').value = item.description || '';
        document.getElementById('itemPrice').value = item.price;
        document.getElementById('itemStock').value = item.stock;
        document.getElementById('itemCategory').value = item.category_id;
        document.getElementById('itemLevel').value = item.level_id;
        
        editingId = id;
        
        // Ubah teks tombol simpan
        const saveBtn = document.querySelector('#itemForm button[type="submit"]');
        saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Update Item';
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        showNotification('Failed to load item detail', 'error');
    }
}

// --- 6. Delete Item ---
async function deleteItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
        await apiRequest(`/items/${id}`, { method: 'DELETE' });
        showNotification('Item deleted successfully');
        await loadItems();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// --- 7. Reset Form ---
function resetForm() {
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
    editingId = null;
    const saveBtn = document.querySelector('#itemForm button[type="submit"]');
    saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save';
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