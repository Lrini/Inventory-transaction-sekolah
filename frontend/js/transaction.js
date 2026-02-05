/**
 * transaction.js
 */

let items = [];
let cart = [];

// 1. Inisialisasi Halaman
document.addEventListener('DOMContentLoaded', async () => {
    // Jalankan pemuatan data
    await loadItems();

    // Handler Harga Otomatis
    const itemSelect = document.getElementById('itemSelect');
    const priceInput = document.getElementById('itemPrice');

    if (itemSelect) {
        itemSelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            if (selectedOption && selectedOption.value !== "") {
                priceInput.value = selectedOption.dataset.price;
            } else {
                priceInput.value = '';
            }
        });
    }
});

// 2. Fungsi Load Data dari API
async function loadItems() {
    try {
        // Ambil Data Produk
        const itemRes = await apiRequest('/items');
        items = itemRes.data || itemRes;
        renderItemOptions(items);

        // Ambil Data Level
        const levelRes = await apiRequest('/levels');
        const levels = levelRes.data || levelRes;
        const levelSelect = document.getElementById('levelSelect');
        
        if (levelSelect) {
            levelSelect.innerHTML = '<option value="">-- Semua Level --</option>';
            levels.forEach(lvl => {
                const option = document.createElement('option');
                option.value = lvl.id;
                option.textContent = lvl.name;
                levelSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error("Gagal memuat data:", error);
    }
}

// 3. Fungsi Render Pilihan Barang
function renderItemOptions(data) {
    const select = document.getElementById('itemSelect');
    if (!select) return;
    select.innerHTML = '<option value="">-- Pilih Barang --</option>';
    data.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.dataset.price = item.price;
        option.dataset.stock = item.stock;
        option.textContent = `${item.name} (Stok: ${item.stock})`;
        select.appendChild(option);
    });
}

// 4. Fungsi Filter Level
function filterItemsByLevel() {
    const levelId = document.getElementById('levelSelect').value;
    if (!levelId) {
        renderItemOptions(items);
    } else {
        const filtered = items.filter(item => item.level_id == levelId);
        renderItemOptions(filtered);
    }
}

// 5. Fungsi Tambah ke Keranjang (addItem)
function addItem() {
    const select = document.getElementById('itemSelect');
    const qtyInput = document.getElementById('itemQuantity');
    const priceInput = document.getElementById('itemPrice');

    if (!select.value || qtyInput.value <= 0) {
        showNotification('Lengkapi barang dan jumlah!', 'error');
        return;
    }

    const itemData = items.find(i => i.id == select.value);
    const quantity = parseInt(qtyInput.value);

    if (quantity > itemData.stock) {
        showNotification('Stok tidak mencukupi!', 'error');
        return;
    }

    const existingIndex = cart.findIndex(c => c.id == itemData.id);
    if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
        cart[existingIndex].subtotal = cart[existingIndex].quantity * itemData.price;
    } else {
        cart.push({
            id: itemData.id,
            name: itemData.name,
            price: itemData.price,
            quantity: quantity,
            subtotal: itemData.price * quantity
        });
    }

    updateCartUI();
}

// 6. Fungsi Update Tabel Keranjang
function updateCartUI() {
    const tbody = document.getElementById('cartTable');
    let total = 0;
    tbody.innerHTML = '';

    cart.forEach((item, index) => {
        total += item.subtotal;
        tbody.innerHTML += `
            <tr class="border-b">
                <td class="px-6 py-4">${item.name}</td>
                <td class="px-6 py-4 text-right">${formatRupiah(item.price)}</td>
                <td class="px-6 py-4 text-center">${item.quantity}</td>
                <td class="px-6 py-4 text-right">${formatRupiah(item.subtotal)}</td>
                <td class="px-6 py-4 text-center">
                    <button onclick="removeItem(${index})" class="text-red-500"><i class="fas fa-trash"></i></button>
                </td>
            </tr>`;
    });
    document.getElementById('totalAmount').textContent = formatRupiah(total);
}

// 7. Fungsi Proses Transaksi (Simpan ke Database)
async function processTransaction() {
    if (cart.length === 0) {
        showNotification('Keranjang masih kosong!', 'error');
        return;
    }

    const processBtn = document.getElementById('processBtn');
    const originalText = processBtn.innerHTML;
    processBtn.disabled = true;
    processBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';

    try {
        // PERBAIKAN: Tambahkan field 'price' ke dalam payload
        const payload = {
            items: cart.map(item => ({
                item_id: Number(item.id),
                quantity: Number(item.quantity),
                price: Number(item.price) // <--- WAJIB DITAMBAHKAN
            }))
        };

        const response = await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        showNotification('Transaksi Berhasil!', 'success');
        showReceipt(response.data || response);
        
        cart = [];
        updateCartUI();
        await loadItems(); 

    } catch (error) {
        console.error('Validation Error Details:', error);
        // Menampilkan pesan error spesifik dari Laravel (seperti "Insufficient stock")
        showNotification(error.message, 'error');
    } finally {
        processBtn.disabled = false;
        processBtn.innerHTML = originalText;
    }
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function formatRupiah(val) {
    return 'Rp ' + parseFloat(val).toLocaleString('id-ID');
}

/**
 * FUNGSI: Menampilkan Struk Modal dengan Data Lengkap
 */
/**
 * FUNGSI: Menampilkan Struk Modal dengan Data Lengkap dan Dinamis
 */
function showReceipt(data) {
    const modal = document.getElementById('receiptModal');
    if (!modal) return;

    // 1. Menangani Tanggal & Jam secara Dinamis dari Server
    // Laravel mengirim 'transaction_date', jika tidak ada pakai waktu sekarang
    const transactionDate = data.transaction_date ? new Date(data.transaction_date) : new Date();
    
    const dateStr = transactionDate.toLocaleDateString('id-ID', { 
        day: '2-digit', month: 'short', year: 'numeric' 
    });
    
    const timeStr = transactionDate.toLocaleTimeString('id-ID', { 
        hour: '2-digit', minute: '2-digit', hour12: false 
    });

    // Update elemen tanggal dan jam di HTML
    const dateDisplay = document.getElementById('receiptDateDisplay');
    const timeDisplay = document.getElementById('receiptTimeDisplay');
    if (dateDisplay) dateDisplay.textContent = dateStr;
    if (timeDisplay) timeDisplay.textContent = timeStr;

    // 2. Update Kode Transaksi & Order ID
    // Pastikan ID 'orderId' sesuai dengan di index.html
    const receiptCode = document.getElementById('receiptCode');
    const orderId = document.getElementById('orderId');
    
    if (receiptCode) receiptCode.textContent = data.transaction_code || data.id;
    if (orderId) orderId.textContent = 'ORD-' + (data.id || '0000').toString().padStart(4, '0');
    
    // 3. Render Daftar Item ke dalam struk
    const itemsDiv = document.getElementById('receiptItems');
    if (itemsDiv) {
        itemsDiv.innerHTML = ''; // Kosongkan data lama

        // Laravel mengembalikan relasi dalam 'transaction_items'
        const transactionItems = data.transaction_items || [];
        
        transactionItems.forEach(item => {
            const itemName = item.item ? item.item.name : 'Produk';
            itemsDiv.innerHTML += `
                <div>
                    <div class="uppercase font-bold">${itemName}</div>
                    <div class="flex justify-between text-xs">
                        <span>${item.quantity}x  @${formatRupiah(item.price).replace('Rp ', '')}</span>
                        <span>${formatRupiah(item.subtotal).replace('Rp ', '')}</span>
                    </div>
                </div>
            `;
        });
    }

    // 4. Update Totalan (Subtotal dan Total)
    const totalValue = data.total_amount || 0;
    const subtotalDisplay = document.getElementById('receiptSubtotal');
    const totalDisplay = document.getElementById('receiptTotal');

    if (subtotalDisplay) subtotalDisplay.textContent = formatRupiah(totalValue);
    if (totalDisplay) totalDisplay.textContent = formatRupiah(totalValue);
    
    // Tampilkan Modal
    modal.classList.remove('hidden');
}

function closeReceipt() {
    document.getElementById('receiptModal').classList.add('hidden');
}