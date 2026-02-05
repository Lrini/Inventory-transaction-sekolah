let editingId = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadCategories();
});

// Load categories
async function loadCategories() {
    try {
        const data = await apiRequest('/categories');
        const tbody = document.getElementById('categoriesTable');
        tbody.innerHTML = '';
        
        if (data.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-gray-500">No categories found</td></tr>';
            return;
        }
        
        data.data.forEach(category => {
            const row = document.createElement('tr');
            row.className = 'border-b hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-4 py-3">${category.name}</td>
                <td class="px-4 py-3">${category.description || '-'}</td>
                <td class="px-4 py-3 text-center">${category.items_count || 0}</td>
                <td class="px-4 py-3 text-center">
                    <button onclick="editCategory(${category.id})" class="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 mr-2">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteCategory(${category.id})" class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        showNotification('Failed to load categories', 'error');
    }
}

// Form submit handler
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value
    };
    
    try {
        if (editingId) {
            await apiRequest(`/categories/${editingId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            showNotification('Category updated successfully', 'success');
        } else {
            await apiRequest('/categories', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            showNotification('Category created successfully', 'success');
        }
        
        resetForm();
        await loadCategories();
    } catch (error) {
        showNotification(error.message, 'error');
    }
});

// Edit category
async function editCategory(id) {
    try {
        const data = await apiRequest(`/categories/${id}`);
        const category = data.data;
        
        document.getElementById('categoryId').value = category.id;
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryDescription').value = category.description || '';
        
        editingId = id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        showNotification('Failed to load category', 'error');
    }
}

// Delete category
async function deleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category?')) {
        return;
    }
    
    try {
        await apiRequest(`/categories/${id}`, { method: 'DELETE' });
        showNotification('Category deleted successfully', 'success');
        await loadCategories();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Reset form
function resetForm() {
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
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