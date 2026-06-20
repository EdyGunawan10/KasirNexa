(() => {
  'use strict';

  const STORAGE_KEY = 'kasir-nexa-lite-v1';
  const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  const todayLong = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  const defaultData = {
    settings: {
      storeName: 'Kasir Nexa',
      address: 'Jl. Raya Sibanggede, Abiansemal, Badung, Bali',
      phone: '0895-0846-6468',
      tax: 11,
      pin: '123456'
    },
    products: [
      { id: cryptoId(), name: 'Kopi Susu Neon', category: 'Minuman', price: 18000, stock: 30, emoji: '☕' },
      { id: cryptoId(), name: 'Matcha Cyber', category: 'Minuman', price: 22000, stock: 22, emoji: '🍵' },
      { id: cryptoId(), name: 'Air Mineral Quantum', category: 'Minuman', price: 6000, stock: 60, emoji: '💧' },
      { id: cryptoId(), name: 'Croissant Galaxy', category: 'Makanan', price: 19000, stock: 18, emoji: '🥐' },
      { id: cryptoId(), name: 'Rice Bowl Teriyaki', category: 'Makanan', price: 32000, stock: 14, emoji: '🍱' },
      { id: cryptoId(), name: 'Roti Bakar Plasma', category: 'Makanan', price: 17000, stock: 20, emoji: '🍞' },
      { id: cryptoId(), name: 'Keripik Orbit', category: 'Snack', price: 12000, stock: 35, emoji: '🍟' },
      { id: cryptoId(), name: 'Brownies Meteor', category: 'Snack', price: 15000, stock: 16, emoji: '🍫' },
      { id: cryptoId(), name: 'Pulsa Data 10GB', category: 'Digital', price: 45000, stock: 50, emoji: '📶' },
      { id: cryptoId(), name: 'Voucher Game', category: 'Digital', price: 50000, stock: 40, emoji: '🎮' }
    ],
    sales: []
  };

  let data = loadData();
  let cart = [];
  let selectedCategory = 'Semua';
  let editingProductId = null;

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const elements = {
    loginScreen: $('#loginScreen'),
    appShell: $('#appShell'),
    loginForm: $('#loginForm'),
    pinInput: $('#pinInput'),
    togglePin: $('#togglePin'),
    logoutBtn: $('#logoutBtn'),
    todayLabel: $('#todayLabel'),
    pageTitle: $('#pageTitle'),
    sidebarStoreName: $('#sidebarStoreName'),
    metricRevenue: $('#metricRevenue'),
    metricTransactions: $('#metricTransactions'),
    metricProducts: $('#metricProducts'),
    metricLowStock: $('#metricLowStock'),
    bestSellerList: $('#bestSellerList'),
    lowStockList: $('#lowStockList'),
    productSearch: $('#productSearch'),
    categoryChips: $('#categoryChips'),
    productGrid: $('#productGrid'),
    clearCartBtn: $('#clearCartBtn'),
    cartItems: $('#cartItems'),
    globalDiscount: $('#globalDiscount'),
    paymentMethod: $('#paymentMethod'),
    cashReceived: $('#cashReceived'),
    subtotalText: $('#subtotalText'),
    discountText: $('#discountText'),
    taxText: $('#taxText'),
    totalText: $('#totalText'),
    changeText: $('#changeText'),
    checkoutBtn: $('#checkoutBtn'),
    productForm: $('#productForm'),
    productId: $('#productId'),
    productName: $('#productName'),
    productCategory: $('#productCategory'),
    productPrice: $('#productPrice'),
    productStock: $('#productStock'),
    productEmoji: $('#productEmoji'),
    cancelEditProduct: $('#cancelEditProduct'),
    productTableBody: $('#productTableBody'),
    exportProductsBtn: $('#exportProductsBtn'),
    historyList: $('#historyList'),
    exportSalesBtn: $('#exportSalesBtn'),
    clearSalesBtn: $('#clearSalesBtn'),
    settingsForm: $('#settingsForm'),
    settingStoreName: $('#settingStoreName'),
    settingAddress: $('#settingAddress'),
    settingPhone: $('#settingPhone'),
    settingTax: $('#settingTax'),
    settingPin: $('#settingPin'),
    backupBtn: $('#backupBtn'),
    restoreInput: $('#restoreInput'),
    resetAllBtn: $('#resetAllBtn'),
    quickResetBtn: $('#quickResetBtn'),
    receiptDialog: $('#receiptDialog'),
    receiptArea: $('#receiptArea'),
    closeReceiptBtn: $('#closeReceiptBtn'),
    printReceiptBtn: $('#printReceiptBtn'),
    toast: $('#toast')
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    elements.todayLabel.textContent = todayLong.format(new Date());
    wireEvents();
    hydrateSettingsForm();
    renderAll();

    const sessionActive = sessionStorage.getItem('kasir-nexa-session') === 'active';
    if (sessionActive) showApp();
  }

  function wireEvents() {
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.togglePin.addEventListener('click', togglePinVisibility);
    elements.logoutBtn.addEventListener('click', logout);

    $$('.nav-item').forEach((button) => {
      button.addEventListener('click', () => openPage(button.dataset.page));
    });
    $$('[data-page-jump]').forEach((button) => {
      button.addEventListener('click', () => openPage(button.dataset.pageJump));
    });

    elements.productSearch.addEventListener('input', renderProducts);
    elements.clearCartBtn.addEventListener('click', () => {
      cart = [];
      renderCart();
      toast('Keranjang dikosongkan.');
    });
    elements.globalDiscount.addEventListener('input', renderCart);
    elements.cashReceived.addEventListener('input', renderCart);
    elements.paymentMethod.addEventListener('change', renderCart);
    elements.checkoutBtn.addEventListener('click', checkout);

    elements.productForm.addEventListener('submit', saveProduct);
    elements.cancelEditProduct.addEventListener('click', resetProductForm);
    elements.exportProductsBtn.addEventListener('click', exportProducts);

    elements.exportSalesBtn.addEventListener('click', exportSales);
    elements.clearSalesBtn.addEventListener('click', clearSales);

    elements.settingsForm.addEventListener('submit', saveSettings);
    elements.backupBtn.addEventListener('click', backupData);
    elements.restoreInput.addEventListener('change', restoreData);
    elements.resetAllBtn.addEventListener('click', resetAllData);
    elements.quickResetBtn.addEventListener('click', resetDemoData);

    elements.closeReceiptBtn.addEventListener('click', () => elements.receiptDialog.close());
    elements.printReceiptBtn.addEventListener('click', () => window.print());
  }

  function handleLogin(event) {
    event.preventDefault();
    const pin = elements.pinInput.value.trim();
    if (pin !== data.settings.pin) {
      toast('PIN salah. Gunakan PIN yang benar.');
      elements.pinInput.select();
      return;
    }
    sessionStorage.setItem('kasir-nexa-session', 'active');
    elements.pinInput.value = '';
    showApp();
    toast('Login berhasil.');
  }

  function togglePinVisibility() {
    const isPassword = elements.pinInput.type === 'password';
    elements.pinInput.type = isPassword ? 'text' : 'password';
    elements.togglePin.textContent = isPassword ? 'Sembunyi' : 'Lihat';
  }

  function showApp() {
    elements.loginScreen.classList.add('hidden');
    elements.appShell.classList.remove('hidden');
    openPage('dashboard');
  }

  function logout() {
    sessionStorage.removeItem('kasir-nexa-session');
    elements.appShell.classList.add('hidden');
    elements.loginScreen.classList.remove('hidden');
  }

  function openPage(pageId) {
    $$('.page').forEach((page) => page.classList.toggle('active-page', page.id === pageId));
    $$('.nav-item').forEach((nav) => nav.classList.toggle('active', nav.dataset.page === pageId));
    elements.pageTitle.textContent = getPageTitle(pageId);
    if (pageId === 'kasir') renderProducts();
    if (pageId === 'produk') renderProductTable();
    if (pageId === 'riwayat') renderHistory();
    if (pageId === 'dashboard') renderDashboard();
  }

  function getPageTitle(pageId) {
    return {
      dashboard: 'Dashboard',
      kasir: 'Kasir',
      produk: 'Manajemen Produk',
      riwayat: 'Riwayat Transaksi',
      pengaturan: 'Pengaturan'
    }[pageId] || 'Dashboard';
  }

  function renderAll() {
    elements.sidebarStoreName.textContent = data.settings.storeName;
    renderDashboard();
    renderCategories();
    renderProducts();
    renderCart();
    renderProductTable();
    renderHistory();
  }

  function renderDashboard() {
    const revenue = data.sales.reduce((sum, sale) => sum + sale.total, 0);
    const lowStock = data.products.filter((item) => item.stock <= 5).length;

    elements.metricRevenue.textContent = money(revenue);
    elements.metricTransactions.textContent = data.sales.length;
    elements.metricProducts.textContent = data.products.length;
    elements.metricLowStock.textContent = lowStock;

    renderBestSellers();
    renderLowStock();
  }

  function renderBestSellers() {
    const map = new Map();
    data.sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const current = map.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
        current.qty += item.qty;
        current.revenue += item.qty * item.price;
        map.set(item.name, current);
      });
    });

    const rows = Array.from(map.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);
    if (!rows.length) {
      elements.bestSellerList.className = 'rank-list empty-state';
      elements.bestSellerList.textContent = 'Belum ada transaksi.';
      return;
    }

    elements.bestSellerList.className = 'rank-list';
    elements.bestSellerList.innerHTML = rows.map((item, index) => `
      <div class="rank-row">
        <div><strong>#${index + 1} ${escapeHtml(item.name)}</strong><br><small>${item.qty} item terjual</small></div>
        <strong>${money(item.revenue)}</strong>
      </div>
    `).join('');
  }

  function renderLowStock() {
    const rows = data.products.filter((product) => product.stock <= 5).sort((a, b) => a.stock - b.stock);
    if (!rows.length) {
      elements.lowStockList.className = 'stock-list empty-state';
      elements.lowStockList.textContent = 'Tidak ada stok menipis.';
      return;
    }

    elements.lowStockList.className = 'stock-list';
    elements.lowStockList.innerHTML = rows.map((product) => `
      <div class="stock-row">
        <div><strong>${escapeHtml(product.emoji || '📦')} ${escapeHtml(product.name)}</strong><br><small>${escapeHtml(product.category)}</small></div>
        <span class="badge warn">Stok ${product.stock}</span>
      </div>
    `).join('');
  }

  function renderCategories() {
    const categories = ['Semua', ...new Set(data.products.map((product) => product.category))];
    elements.categoryChips.innerHTML = categories.map((category) => `
      <button class="chip ${category === selectedCategory ? 'active' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>
    `).join('');

    $$('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedCategory = chip.dataset.category;
        renderCategories();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const keyword = elements.productSearch.value.toLowerCase().trim();
    const filtered = data.products.filter((product) => {
      const matchCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchKeyword = !keyword || `${product.name} ${product.category}`.toLowerCase().includes(keyword);
      return matchCategory && matchKeyword;
    });

    if (!filtered.length) {
      elements.productGrid.innerHTML = '<div class="empty-state">Produk tidak ditemukan.</div>';
      return;
    }

    elements.productGrid.innerHTML = filtered.map((product) => {
      const disabled = product.stock <= 0;
      return `
        <button class="product-card ${disabled ? 'disabled' : ''}" data-product-id="${product.id}" ${disabled ? 'disabled' : ''}>
          <div>
            <div class="product-icon">${escapeHtml(product.emoji || '📦')}</div>
            <h4>${escapeHtml(product.name)}</h4>
            <div class="product-meta">${escapeHtml(product.category)}</div>
          </div>
          <div class="price-line">
            <strong>${money(product.price)}</strong>
            <span class="badge ${product.stock <= 5 ? 'warn' : ''}">Stok ${product.stock}</span>
          </div>
        </button>
      `;
    }).join('');

    $$('.product-card').forEach((card) => {
      card.addEventListener('click', () => addToCart(card.dataset.productId));
    });
  }

  function addToCart(productId) {
    const product = data.products.find((item) => item.id === productId);
    if (!product || product.stock <= 0) return;

    const existing = cart.find((item) => item.id === productId);
    const qtyInCart = existing ? existing.qty : 0;
    if (qtyInCart >= product.stock) {
      toast('Jumlah di keranjang sudah mencapai stok tersedia.');
      return;
    }

    if (existing) existing.qty += 1;
    else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1, emoji: product.emoji });
    renderCart();
  }

  function renderCart() {
    if (!cart.length) {
      elements.cartItems.className = 'cart-items empty-state';
      elements.cartItems.textContent = 'Keranjang masih kosong.';
    } else {
      elements.cartItems.className = 'cart-items';
      elements.cartItems.innerHTML = cart.map((item) => `
        <div class="cart-item">
          <div>
            <h4>${escapeHtml(item.emoji || '📦')} ${escapeHtml(item.name)}</h4>
            <small>${money(item.price)} × ${item.qty}</small>
          </div>
          <div class="qty-control">
            <button type="button" data-cart-action="minus" data-id="${item.id}">−</button>
            <strong>${item.qty}</strong>
            <button type="button" data-cart-action="plus" data-id="${item.id}">+</button>
            <button type="button" data-cart-action="remove" data-id="${item.id}">×</button>
          </div>
        </div>
      `).join('');

      $$('[data-cart-action]').forEach((button) => {
        button.addEventListener('click', () => updateCart(button.dataset.id, button.dataset.cartAction));
      });
    }

    const totals = calculateTotals();
    elements.subtotalText.textContent = money(totals.subtotal);
    elements.discountText.textContent = `- ${money(totals.discount)}`;
    elements.taxText.textContent = money(totals.tax);
    elements.totalText.textContent = money(totals.total);
    elements.changeText.textContent = money(totals.change);
  }

  function updateCart(productId, action) {
    const item = cart.find((cartItem) => cartItem.id === productId);
    const product = data.products.find((productItem) => productItem.id === productId);
    if (!item) return;

    if (action === 'plus') {
      if (product && item.qty >= product.stock) {
        toast('Stok tidak mencukupi.');
        return;
      }
      item.qty += 1;
    }
    if (action === 'minus') item.qty -= 1;
    if (action === 'remove' || item.qty <= 0) cart = cart.filter((cartItem) => cartItem.id !== productId);
    renderCart();
  }

  function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountPercent = clamp(Number(elements.globalDiscount.value || 0), 0, 100);
    const discount = Math.round(subtotal * (discountPercent / 100));
    const taxable = Math.max(subtotal - discount, 0);
    const tax = Math.round(taxable * (Number(data.settings.tax || 0) / 100));
    const total = taxable + tax;
    const cash = Number(elements.cashReceived.value || 0);
    const change = Math.max(cash - total, 0);
    return { subtotal, discountPercent, discount, taxable, tax, total, cash, change };
  }

  function checkout() {
    if (!cart.length) {
      toast('Keranjang masih kosong.');
      return;
    }

    const totals = calculateTotals();
    const method = elements.paymentMethod.value;
    if (method === 'Tunai' && totals.cash < totals.total) {
      toast('Uang diterima belum mencukupi.');
      elements.cashReceived.focus();
      return;
    }

    for (const item of cart) {
      const product = data.products.find((productItem) => productItem.id === item.id);
      if (!product || product.stock < item.qty) {
        toast(`Stok ${item.name} tidak mencukupi.`);
        return;
      }
    }

    cart.forEach((item) => {
      const product = data.products.find((productItem) => productItem.id === item.id);
      product.stock -= item.qty;
    });

    const sale = {
      id: `TRX-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: cart.map((item) => ({ ...item })),
      subtotal: totals.subtotal,
      discountPercent: totals.discountPercent,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
      paymentMethod: method,
      cash: totals.cash,
      change: totals.change
    };

    data.sales.unshift(sale);
    cart = [];
    elements.globalDiscount.value = 0;
    elements.cashReceived.value = '';
    saveData();
    renderAll();
    showReceipt(sale);
    toast('Transaksi berhasil disimpan.');
  }

  function showReceipt(sale) {
    elements.receiptArea.innerHTML = `
      <h3>${escapeHtml(data.settings.storeName)}</h3>
      <p style="text-align:center">${escapeHtml(data.settings.address)}</p>
      <p style="text-align:center">${escapeHtml(data.settings.phone)}</p>
      <div class="receipt-divider"></div>
      <p>No: ${escapeHtml(sale.id)}</p>
      <p>Tanggal: ${dateTime.format(new Date(sale.createdAt))}</p>
      <p>Bayar: ${escapeHtml(sale.paymentMethod)}</p>
      <div class="receipt-divider"></div>
      ${sale.items.map((item) => `
        <div>
          <p>${escapeHtml(item.name)}</p>
          <div class="receipt-line"><span>${item.qty} × ${money(item.price)}</span><strong>${money(item.qty * item.price)}</strong></div>
        </div>
      `).join('')}
      <div class="receipt-divider"></div>
      <div class="receipt-line"><span>Subtotal</span><strong>${money(sale.subtotal)}</strong></div>
      <div class="receipt-line"><span>Diskon ${sale.discountPercent}%</span><strong>- ${money(sale.discount)}</strong></div>
      <div class="receipt-line"><span>Pajak</span><strong>${money(sale.tax)}</strong></div>
      <div class="receipt-line"><span>Total</span><strong>${money(sale.total)}</strong></div>
      <div class="receipt-line"><span>Diterima</span><strong>${money(sale.cash)}</strong></div>
      <div class="receipt-line"><span>Kembalian</span><strong>${money(sale.change)}</strong></div>
      <div class="receipt-divider"></div>
      <p style="text-align:center">Terima kasih sudah berbelanja.</p>
      <p class="receipt-watermark">Powered by Edy Gunawan</p>
    `;
    elements.receiptDialog.showModal();
  }

  function saveProduct(event) {
    event.preventDefault();
    const product = {
      id: editingProductId || cryptoId(),
      name: elements.productName.value.trim(),
      category: elements.productCategory.value.trim(),
      price: Number(elements.productPrice.value || 0),
      stock: Number(elements.productStock.value || 0),
      emoji: elements.productEmoji.value.trim() || '📦'
    };

    if (!product.name || !product.category || product.price < 0 || product.stock < 0) {
      toast('Lengkapi data produk dengan benar.');
      return;
    }

    if (editingProductId) {
      data.products = data.products.map((item) => item.id === editingProductId ? product : item);
      toast('Produk berhasil diperbarui.');
    } else {
      data.products.unshift(product);
      toast('Produk berhasil ditambahkan.');
    }

    saveData();
    resetProductForm();
    renderAll();
  }

  function resetProductForm() {
    editingProductId = null;
    elements.productForm.reset();
    elements.productId.value = '';
    elements.cancelEditProduct.textContent = 'Batal Edit';
  }

  function renderProductTable() {
    if (!data.products.length) {
      elements.productTableBody.innerHTML = '<tr><td colspan="5">Belum ada produk.</td></tr>';
      return;
    }

    elements.productTableBody.innerHTML = data.products.map((product) => `
      <tr>
        <td><strong>${escapeHtml(product.emoji || '📦')} ${escapeHtml(product.name)}</strong><small>ID: ${escapeHtml(product.id)}</small></td>
        <td>${escapeHtml(product.category)}</td>
        <td>${money(product.price)}</td>
        <td>${product.stock}</td>
        <td>
          <div class="action-group">
            <button class="icon-btn" data-edit-product="${product.id}">Edit</button>
            <button class="icon-btn danger" data-delete-product="${product.id}">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');

    $$('[data-edit-product]').forEach((button) => button.addEventListener('click', () => editProduct(button.dataset.editProduct)));
    $$('[data-delete-product]').forEach((button) => button.addEventListener('click', () => deleteProduct(button.dataset.deleteProduct)));
  }

  function editProduct(id) {
    const product = data.products.find((item) => item.id === id);
    if (!product) return;
    editingProductId = id;
    elements.productId.value = product.id;
    elements.productName.value = product.name;
    elements.productCategory.value = product.category;
    elements.productPrice.value = product.price;
    elements.productStock.value = product.stock;
    elements.productEmoji.value = product.emoji || '📦';
    elements.productName.focus();
  }

  function deleteProduct(id) {
    const product = data.products.find((item) => item.id === id);
    if (!product) return;
    const confirmed = confirm(`Hapus produk "${product.name}"?`);
    if (!confirmed) return;
    data.products = data.products.filter((item) => item.id !== id);
    cart = cart.filter((item) => item.id !== id);
    saveData();
    renderAll();
    toast('Produk berhasil dihapus.');
  }

  function renderHistory() {
    if (!data.sales.length) {
      elements.historyList.className = 'history-list empty-state';
      elements.historyList.textContent = 'Belum ada riwayat transaksi.';
      return;
    }

    elements.historyList.className = 'history-list';
    elements.historyList.innerHTML = data.sales.map((sale) => `
      <div class="history-card">
        <div>
          <strong>${escapeHtml(sale.id)}</strong><br>
          <small>${dateTime.format(new Date(sale.createdAt))} • ${sale.items.length} jenis item • ${escapeHtml(sale.paymentMethod)}</small>
        </div>
        <div class="action-group">
          <strong>${money(sale.total)}</strong>
          <button class="icon-btn" data-view-receipt="${sale.id}">Struk</button>
        </div>
      </div>
    `).join('');

    $$('[data-view-receipt]').forEach((button) => {
      button.addEventListener('click', () => {
        const sale = data.sales.find((item) => item.id === button.dataset.viewReceipt);
        if (sale) showReceipt(sale);
      });
    });
  }

  function clearSales() {
    if (!data.sales.length) {
      toast('Riwayat transaksi sudah kosong.');
      return;
    }
    const confirmed = confirm('Hapus semua riwayat transaksi? Stok tidak akan dikembalikan otomatis.');
    if (!confirmed) return;
    data.sales = [];
    saveData();
    renderAll();
    toast('Riwayat transaksi dihapus.');
  }

  function hydrateSettingsForm() {
    elements.settingStoreName.value = data.settings.storeName;
    elements.settingAddress.value = data.settings.address;
    elements.settingPhone.value = data.settings.phone;
    elements.settingTax.value = data.settings.tax;
    elements.settingPin.value = data.settings.pin;
  }

  function saveSettings(event) {
    event.preventDefault();
    data.settings = {
      storeName: elements.settingStoreName.value.trim(),
      address: elements.settingAddress.value.trim(),
      phone: elements.settingPhone.value.trim(),
      tax: Number(elements.settingTax.value || 0),
      pin: elements.settingPin.value.trim()
    };
    if (!data.settings.storeName || !data.settings.pin || data.settings.pin.length < 4) {
      toast('Nama toko dan PIN minimal 4 digit wajib diisi.');
      return;
    }
    saveData();
    renderAll();
    toast('Pengaturan berhasil disimpan.');
  }

  function exportProducts() {
    const rows = data.products.map((product) => ({
      id: product.id,
      nama: product.name,
      kategori: product.category,
      harga: product.price,
      stok: product.stock
    }));
    downloadCsv('produk-kasir-nexa.csv', rows);
  }

  function exportSales() {
    const rows = data.sales.map((sale) => ({
      id: sale.id,
      tanggal: sale.createdAt,
      item: sale.items.map((item) => `${item.name} x${item.qty}`).join(' | '),
      subtotal: sale.subtotal,
      diskon: sale.discount,
      pajak: sale.tax,
      total: sale.total,
      metode_bayar: sale.paymentMethod,
      diterima: sale.cash,
      kembalian: sale.change
    }));
    downloadCsv('transaksi-kasir-nexa.csv', rows);
  }

  function backupData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `backup-kasir-nexa-${Date.now()}.json`);
  }

  function restoreData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.settings || !Array.isArray(parsed.products) || !Array.isArray(parsed.sales)) {
          throw new Error('Format backup tidak valid.');
        }
        data = parsed;
        cart = [];
        saveData();
        hydrateSettingsForm();
        renderAll();
        toast('Backup berhasil diimport.');
      } catch (error) {
        toast(error.message || 'Backup gagal diimport.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function resetAllData() {
    const confirmed = confirm('Reset semua data aplikasi ke kondisi awal?');
    if (!confirmed) return;
    data = clone(defaultData);
    cart = [];
    saveData();
    hydrateSettingsForm();
    renderAll();
    toast('Semua data berhasil direset.');
  }

  function resetDemoData() {
    const confirmed = confirm('Kembalikan produk demo dan hapus transaksi?');
    if (!confirmed) return;
    data = clone(defaultData);
    cart = [];
    saveData();
    hydrateSettingsForm();
    renderAll();
    toast('Data demo berhasil dimuat ulang.');
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return clone(defaultData);
      const parsed = JSON.parse(saved);
      return mergeData(parsed);
    } catch (error) {
      console.warn('Gagal membaca storage, menggunakan data default.', error);
      return clone(defaultData);
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function mergeData(saved) {
    return {
      settings: { ...defaultData.settings, ...(saved.settings || {}) },
      products: Array.isArray(saved.products) ? saved.products : clone(defaultData.products),
      sales: Array.isArray(saved.sales) ? saved.sales : []
    };
  }

  function money(value) {
    return rupiah.format(Number(value || 0));
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function cryptoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID().slice(0, 8).toUpperCase();
    return Math.random().toString(36).slice(2, 10).toUpperCase();
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function downloadCsv(filename, rows) {
    if (!rows.length) {
      toast('Data kosong, tidak ada file yang diexport.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(','))
    ].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
  }

  function csvCell(value) {
    const text = String(value ?? '');
    if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
    return text;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add('show');
    toastTimer = setTimeout(() => elements.toast.classList.remove('show'), 2600);
  }
})();
