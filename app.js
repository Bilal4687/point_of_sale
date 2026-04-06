//Quality Dairy Management System - Main Application Logic

// Global Variables
let db;
let productsData = {};
let wholesalersData = {};
let customersData = {};
let purchasesData = {};
let salesData = {};
let customerPricesData = {};
let selectedCustomerForCredits = null;
let selectedWholesalerForCredits = null;
let editingPurchaseId = null;

// ============= EARLY SETTINGS APPLY (Sync) =============
// This runs immediately when app.js loads to prevent UI flicker
(function() {
    const cached = localStorage.getItem('app_settings');
    if (cached) {
        try {
            const settings = JSON.parse(cached);
            // Apply business name and colors immediately if possible
            if (settings.businessName) document.title = settings.businessName + " - Management System";
            if (settings.colors) {
                const style = document.createElement('style');
                style.id = 'early-theme-style';
                style.innerHTML = `
                    :root {
                        --primary-color: ${settings.colors.primary} !important;
                        --color-primary: ${settings.colors.primary} !important;
                        --color-teal-500: ${settings.colors.primary} !important;
                    }
                    .btn-primary, .sidebar, .bg-primary { background-color: ${settings.colors.primary} !important; border-color: ${settings.colors.primary} !important; }
                    .text-primary { color: ${settings.colors.primary} !important; }
                `;
                document.head.appendChild(style);
            }
        } catch (e) { console.error("Error parsing cached settings", e); }
    }
})();

// CRITICAL: Make showPage available immediately to fix navigation
window.showPage = function (pageName) {
  console.log("Navigating to:", pageName);

  // Check if we are already on the correct page for MPA
  const currentPath = window.location.pathname;
  const fileName =
    currentPath.substring(currentPath.lastIndexOf("/") + 1) || "index.php";
  const targetFile = pageName === "dashboard" ? "index.php" : pageName + ".php";

  if (
    fileName !== targetFile &&
    fileName !== "" &&
    !fileName.includes(targetFile)
  ) {
    window.location.href = targetFile;
    return;
  }

  // Hide all pages
  const pages = document.querySelectorAll(".page");
  pages.forEach((page) => (page.style.display = "none"));

  // Show selected page
  const selectedPage = document.getElementById(pageName + "-page");
  if (selectedPage) {
    selectedPage.style.display = "block";
  } else {
    console.error("Page not found:", pageName + "-page");
  }

  // Update active menu item
  const menuItems = document.querySelectorAll(".sidebar-menu a");
  menuItems.forEach((item) => item.classList.remove("active"));
  const activeItem = document.querySelector(`[data-page="${pageName}"]`);
  if (activeItem) {
    activeItem.classList.add("active");
  }

  // Close sidebar on mobile
  if (window.innerWidth < 992) {
    const sidebar = document.getElementById("sidebar");
    if (sidebar && sidebar.classList.contains("active")) {
      sidebar.classList.remove("active");
    }
  }

  // Refresh page-specific data and initialize filters
  if (pageName === "dashboard") {
    loadDashboardData();
  } else if (pageName === "credits") {
    loadCreditsData();
  } else if (pageName === "stock") {
    renderStockTable();
  } else if (pageName === "products") {
    renderProductsTable();
  } else if (pageName === "wholesalers") {
    renderWholesalersTable();
  } else if (pageName === "customers") {
    renderCustomersTable();
  } else if (pageName === "purchase") {
    resetPurchaseForm();
  } else if (pageName === "sales") {
    renderSalesItemsTable();
  } else if (pageName === "sales-details") {
    renderSalesDetailsTable();
    calculateSalesDetailsMetrics();
    initializeSalesDetailsFilters();
  } else if (pageName === "settings") {
    populateSettingsForm(appSettings);
  }
};

// DataTables Helper
window.initServerSideTable = function(tableId, apiUrl) {
    if ($.fn.DataTable.isDataTable('#' + tableId)) {
        return $('#' + tableId).DataTable();
    }
    return $('#' + tableId).DataTable({
        processing: true,
        serverSide: true,
        ajax: apiUrl,
        pageLength: 10,
        order: [[0, 'asc']],
        language: {
            processing: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>'
        }
    });
};

// Make toggleSidebar globally available
window.toggleSidebar = function () {
  const sidebar = document.getElementById("sidebar");
  if (sidebar) {
    sidebar.classList.toggle("active");
  }
};

// Filter state for products
let activeFilters = {
  search: "",
  category: "",
  status: "",
  stockLevel: "",
};

// Filter states for other pages
let wholesalerFilters = { search: "", creditStatus: "" };
let customerFilters = { search: "", type: "", creditStatus: "" };

// Autocomplete state
let autocompleteInstances = {};

// Initialize Application
window.addEventListener("DOMContentLoaded", function () {
  console.log("DOM Content Loaded - Initializing app");
  setCurrentDate();
  initializeKeyboardShortcuts();
  
  // Apply cached settings to DOM elements that are now available
  const cached = localStorage.getItem('app_settings');
  if (cached) {
      applySettings(JSON.parse(cached));
  }

  // Make sure navigation works even before Firebase loads
  console.log("Navigation functions ready");

  // Check if Firebase is already initialized
  if (window.firebaseInitialized) {
    initializeApp();
  } else {
    console.log("Waiting for Firebase to initialize...");
  }
});

// Make initializeApp available globally for Firebase module to call
window.initializeApp = function () {
  db = window.firebaseDB;
  console.log("App initialized with Firebase connection");
  loadSettings(); // Load settings first to apply theme
  loadAllData();
};

// ============= KEYBOARD SHORTCUTS =============

function initializeKeyboardShortcuts() {
  document.addEventListener("keydown", function (e) {
    // Ignore if user is typing in an input/textarea
    if (
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA" ||
      e.target.tagName === "SELECT"
    ) {
      // Allow ESC to close modals even in inputs
      if (e.key === "Escape") {
        closeAllModals();
      }
      return;
    }

    // Navigation shortcuts (Alt + Key)
    if (e.altKey) {
      switch (e.key.toLowerCase()) {
        case "d":
          showPage("dashboard");
          e.preventDefault();
          break;
        case "p":
          showPage("products");
          e.preventDefault();
          break;
        case "w":
          showPage("wholesalers");
          e.preventDefault();
          break;
        case "c":
          showPage("customers");
          e.preventDefault();
          break;
        case "b":
          showPage("purchase");
          e.preventDefault();
          break;
        case "s":
          showPage("sales");
          e.preventDefault();
          break;
        case "r":
          showPage("reports");
          e.preventDefault();
          break;
      }
    }

    // Other shortcuts
    if (e.key === "/") {
      focusSearch();
      e.preventDefault();
    }

    if (e.key === "?" || (e.shiftKey && e.key === "/")) {
      showKeyboardShortcuts();
      e.preventDefault();
    }

    if (e.key === "Escape") {
      closeAllModals();
    }
  });
}

function focusSearch() {
  const currentPage = document.querySelector('.page[style*="display: block"]');
  if (currentPage) {
    const searchInput = currentPage.querySelector(
      'input[type="text"][placeholder*="Search"]',
    );
    if (searchInput) {
      searchInput.focus();
    }
  }
}

function showKeyboardShortcuts() {
  const modal = new bootstrap.Modal(
    document.getElementById("keyboardShortcutsModal"),
  );
  modal.show();
}

function closeAllModals() {
  const modals = document.querySelectorAll(".modal.show");
  modals.forEach((modal) => {
    const bsModal = bootstrap.Modal.getInstance(modal);
    if (bsModal) bsModal.hide();
  });
}

// Set current date display
function setCurrentDate() {
  const dateElement = document.getElementById("currentDate");
  const today = new Date();
  const options = { year: "numeric", month: "short", day: "numeric" };
  dateElement.textContent = today.toLocaleDateString("en-US", options);

  // Set default dates for forms
  const todayString = today.toISOString().split("T")[0];
  if (document.getElementById("purchaseDate")) {
    document.getElementById("purchaseDate").value = todayString;
  }
  if (document.getElementById("saleDate")) {
    document.getElementById("saleDate").value = todayString;
  }
  if (document.getElementById("paymentDate")) {
    document.getElementById("paymentDate").value = todayString;
  }
  if (document.getElementById("reportFromDate")) {
    document.getElementById("reportFromDate").value = todayString;
  }
  if (document.getElementById("reportToDate")) {
    document.getElementById("reportToDate").value = todayString;
  }
}

// Load All Data from Firebase
function loadAllData() {
  console.log("Loading all data from Firebase...");
  loadProducts();
  loadWholesalers();
  loadCustomers();
  loadPurchases();
  loadSales();
  loadCustomerPrices();
  loadDashboardData();
  loadSettings();
}

// Load Products
function loadProducts() {
  const productsRef = window.firebaseRef(db, "products");
  window.firebaseOnValue(productsRef, (snapshot) => {
    productsData = snapshot.val() || {};
    console.log(`Loaded ${Object.keys(productsData).length} products`);
    renderProductsTable();
    renderStockTable();
    populateProductDropdowns();
    populateCategoryFilter();
    // Refresh dashboard metrics if on dashboard
    calculateInventoryValue();
    updateLowStockAlerts();
    calculateTodayMetrics(); // Profit depends on product costs
    // Initialize filters with delay to ensure DOM is ready
    setTimeout(() => {
      initializeProductFilters();
    }, 100);
  });
}

// Load Wholesalers
function loadWholesalers() {
  const wholesalersRef = window.firebaseRef(db, "wholesalers");
  window.firebaseOnValue(wholesalersRef, (snapshot) => {
    wholesalersData = snapshot.val() || {};
    console.log(`Loaded ${Object.keys(wholesalersData).length} wholesalers`);
    renderWholesalersTable();
    populateWholesalerDropdowns();
    setTimeout(() => {
      initializeWholesalerFilters();
    }, 100);
  });
}

// Load Customers
function loadCustomers() {
  const customersRef = window.firebaseRef(db, "customers");
  window.firebaseOnValue(customersRef, (snapshot) => {
    customersData = snapshot.val() || {};
    console.log(`Loaded ${Object.keys(customersData).length} customers`);
    renderCustomersTable();
    populateCustomerDropdowns();
    loadCreditsData();
    calculateTotalCredits();
    setTimeout(() => {
      initializeCustomerFilters();
    }, 100);
  });
}

// Load Purchases
function loadPurchases() {
  const purchasesRef = window.firebaseRef(db, "purchases");
  window.firebaseOnValue(purchasesRef, (snapshot) => {
    purchasesData = snapshot.val() || {};
    renderRecentPurchases();
    renderRecentTransactions();
    calculateInventoryValue();
    calculateTodayMetrics();
  });
}

// Load Sales
function loadSales() {
  const salesRef = window.firebaseRef(db, "sales");
  window.firebaseOnValue(salesRef, (snapshot) => {
    salesData = snapshot.val() || {};
    renderRecentSales();
    renderRecentTransactions();
    calculateTodayMetrics();
    // Also update Sales Details metrics if they exist
    if (typeof calculateSalesDetailsMetrics === 'function') {
        calculateSalesDetailsMetrics();
    }
  });
}

// Load Customer Prices
function loadCustomerPrices() {
  const customerPricesRef = window.firebaseRef(db, "customerPrices");
  window.firebaseOnValue(customerPricesRef, (snapshot) => {
    customerPricesData = snapshot.val() || {};
  });
}

// Navigation Functions (Redundant definitions removed - using window.showPage and window.toggleSidebar defined above)

// ============= SETTINGS FUNCTIONS =============

let appSettings = {
    businessName: "Quality Dairy",
    colors: {
        primary: "#1e40af",
        secondary: "#06b6d4"
    },
    labels: {},
    placeholders: {}
};

function loadSettings() {
    const settingsRef = window.firebaseRef(db, "settings");
    window.firebaseOnValue(settingsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            appSettings = data;
            localStorage.setItem('app_settings', JSON.stringify(data)); // Cache for next page load
            applySettings(appSettings);
            populateSettingsForm(appSettings);
        } else {
            // Apply defaults if no settings found
            applySettings(appSettings);
        }
    });
}

function applySettings(settings) {
    console.log("Applying application settings...");
    
    // 1. Business Name
    if (settings.businessName) {
        const sidebarName = document.getElementById('sidebarBusinessName');
        if (sidebarName) sidebarName.textContent = settings.businessName;
        document.title = settings.businessName + " - Management System";
    }

    // 2. Theme Colors
    if (settings.colors) {
        applyThemeColors(settings.colors);
    }

    // 3. Labels & Placeholders (Translation Engine)
    // We use a small delay to ensure other data (tables, etc.) has rendered
    setTimeout(() => {
        applyCustomTranslations(settings.labels || {}, settings.placeholders || {});
    }, 500);
}

function applyThemeColors(colors) {
    let styleTag = document.getElementById('dynamic-theme-style');
    if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'dynamic-theme-style';
        document.head.appendChild(styleTag);
    }
    
    // Remove early style if it exists
    const earlyStyle = document.getElementById('early-theme-style');
    if (earlyStyle) earlyStyle.remove();

    styleTag.innerHTML = `
        :root {
            --primary-color: ${colors.primary} !important;
            --secondary-color: ${colors.secondary} !important;
            --color-primary: ${colors.primary} !important;
            --color-teal-500: ${colors.primary} !important;
        }
        .btn-primary, .sidebar, .bg-primary {
            background-color: ${colors.primary} !important;
            border-color: ${colors.primary} !important;
        }
        .text-primary {
            color: ${colors.primary} !important;
        }
    `;
}

function applyCustomTranslations(labels, placeholders) {
    // Apply Labels (Text Content)
    if (Object.keys(labels).length > 0) {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while (node = walk.nextNode()) {
            const trimmedText = node.nodeValue.trim();
            if (labels[trimmedText]) {
                node.nodeValue = node.nodeValue.replace(trimmedText, labels[trimmedText]);
            }
        }
    }

    // Apply Placeholders
    if (Object.keys(placeholders).length > 0) {
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
            const p = el.getAttribute('placeholder');
            if (placeholders[p]) {
                el.setAttribute('placeholder', placeholders[p]);
            }
        });
    }
}

function populateSettingsForm(settings) {
    if (!document.getElementById('settingsBusinessName')) return;

    document.getElementById('settingsBusinessName').value = settings.businessName || "";
    document.getElementById('settingsPrimaryColor').value = settings.colors?.primary || "#1e40af";
    document.getElementById('settingsPrimaryColorHex').value = settings.colors?.primary || "#1e40af";
    document.getElementById('settingsSecondaryColor').value = settings.colors?.secondary || "#06b6d4";
    document.getElementById('settingsSecondaryColorHex').value = settings.colors?.secondary || "#06b6d4";

    // Populate Tables
    const labelsBody = document.getElementById('customLabelsTableBody');
    const placeholdersBody = document.getElementById('customPlaceholdersTableBody');
    
    if (labelsBody) {
        labelsBody.innerHTML = "";
        Object.entries(settings.labels || {}).forEach(([orig, cust]) => addLabelRow(orig, cust));
        if (Object.keys(settings.labels || {}).length === 0) addLabelRow();
    }

    if (placeholdersBody) {
        placeholdersBody.innerHTML = "";
        Object.entries(settings.placeholders || {}).forEach(([orig, cust]) => addPlaceholderRow(orig, cust));
        if (Object.keys(settings.placeholders || {}).length === 0) addPlaceholderRow();
    }
}

window.saveAppSettings = function() {
    const businessName = document.getElementById('settingsBusinessName').value;
    const primaryColor = document.getElementById('settingsPrimaryColor').value;
    const secondaryColor = document.getElementById('settingsSecondaryColor').value;

    const labels = {};
    document.querySelectorAll('#customLabelsTableBody tr').forEach(row => {
        const orig = row.querySelector('.original-label').value.trim();
        const cust = row.querySelector('.custom-label').value.trim();
        if (orig && cust) labels[orig] = cust;
    });

    const placeholders = {};
    document.querySelectorAll('#customPlaceholdersTableBody tr').forEach(row => {
        const orig = row.querySelector('.original-placeholder').value.trim();
        const cust = row.querySelector('.custom-placeholder').value.trim();
        if (orig && cust) placeholders[orig] = cust;
    });

    const newSettings = {
        businessName,
        colors: {
            primary: primaryColor,
            secondary: secondaryColor
        },
        labels,
        placeholders,
        updatedAt: new Date().toISOString()
    };

    const settingsRef = window.firebaseRef(db, "settings");
    window.firebaseSet(settingsRef, newSettings)
        .then(() => {
            localStorage.setItem('app_settings', JSON.stringify(newSettings)); // Update cache immediately
            showToast("Settings Saved", "Application theme and branding updated successfully!", "success");
        })
        .catch(err => {
            console.error("Error saving settings:", err);
            showToast("Error", "Failed to save settings: " + err.message, "danger");
        });
};

// Toast Notification
function showToast(title, message, type = "info") {
  const toastElement = document.getElementById("toastNotification");
  const toastTitle = document.getElementById("toastTitle");
  const toastMessage = document.getElementById("toastMessage");

  toastTitle.textContent = title;
  toastMessage.textContent = message;

  const toast = new bootstrap.Toast(toastElement);
  toast.show();
}

// ============= DASHBOARD FUNCTIONS =============

function loadDashboardData() {
  calculateTodayMetrics();
  renderRecentTransactions();
  updateLowStockAlerts();
  calculateInventoryValue();
  calculateTotalCredits();
}

function calculateTodayMetrics() {
  const today = new Date().toISOString().split("T")[0];
  let todaySalesRevenue = 0;
  let todayCostOfSoldItems = 0;

  // Calculate today's sales revenue and cost of sold items
  Object.values(salesData).forEach((sale) => {
    if (sale.date === today) {
      todaySalesRevenue += sale.totalAmount || 0;

      // Calculate cost of items sold today
      sale.items.forEach((item) => {
        const product = productsData[item.productId];
        const purchasePrice =
          item.purchasePrice ||
          (product ? product.lastPurchasePrice : null) ||
          (product ? product.basePrice : 0) ||
          0;
        todayCostOfSoldItems += purchasePrice * item.qty;
      });
    }
  });

  const todayProfit = todaySalesRevenue - todayCostOfSoldItems;

  document.getElementById("todaySales").textContent =
    "₹" + todaySalesRevenue.toFixed(2);
  document.getElementById("todayProfit").textContent =
    "₹" + todayProfit.toFixed(2);
}

function calculateInventoryValue() {
  let totalValue = 0;
  Object.values(productsData).forEach((product) => {
    totalValue += (product.currentStock || 0) * (product.basePrice || 0);
  });
  document.getElementById("inventoryValue").textContent =
    "₹" + totalValue.toFixed(2);
}

function calculateTotalCredits() {
  let totalCredits = 0;
  Object.values(customersData).forEach((customer) => {
    totalCredits += customer.creditBalance || 0;
  });
  document.getElementById("totalCustomerCredits").textContent =
    "₹" + totalCredits.toFixed(2);
}

function renderRecentTransactions() {
  const container = document.getElementById("recentTransactions");
  const allTransactions = [];

  // Combine sales and purchases
  Object.entries(salesData).forEach(([id, sale]) => {
    allTransactions.push({
      type: "sale",
      date: sale.date,
      name: sale.customerName,
      amount: sale.totalAmount,
      timestamp: sale.createdAt || 0,
    });
  });

  Object.entries(purchasesData).forEach(([id, purchase]) => {
    allTransactions.push({
      type: "purchase",
      date: purchase.date,
      name: purchase.wholesalerName,
      amount: purchase.totalAmount,
      timestamp: purchase.createdAt || 0,
    });
  });

  // Sort by timestamp (newest first)
  allTransactions.sort((a, b) => b.timestamp - a.timestamp);

  // Take top 10
  const recent = allTransactions.slice(0, 10);

  if (recent.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><i class="bi bi-inbox"></i><p>No transactions yet</p></div>';
    return;
  }

  let html = "";
  recent.forEach((trans) => {
    const icon =
      trans.type === "sale"
        ? "bag-check text-success"
        : "cart-plus text-primary";
    const label = trans.type === "sale" ? "Sale to" : "Purchase from";
    html += `
            <div class="transaction-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <i class="bi bi-${icon}"></i>
                        <strong>${label}</strong> ${trans.name}
                        <br><small class="text-muted">${trans.date}</small>
                    </div>
                    <div class="text-end">
                        <strong>₹${trans.amount.toFixed(2)}</strong>
                    </div>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

// ============= PERFORMANCE OPTIMIZATIONS =============

// Show loading overlay
function showLoading(message = "Loading...") {
  const overlay = document.createElement("div");
  overlay.className = "loading-overlay";
  overlay.id = "loadingOverlay";
  overlay.innerHTML = `
        <div class="loading-content">
            <div class="loading-spinner"></div>
            <p class="mt-3">${message}</p>
        </div>
    `;
  document.body.appendChild(overlay);
}

function hideLoading() {
  const overlay = document.getElementById("loadingOverlay");
  if (overlay) {
    overlay.remove();
  }
}

// Batch operations helper
function batchOperation(items, operationFn, batchSize = 50) {
  return new Promise((resolve, reject) => {
    let index = 0;

    function processBatch() {
      const batch = items.slice(index, index + batchSize);

      batch.forEach((item) => operationFn(item));

      index += batchSize;

      if (index < items.length) {
        setTimeout(processBatch, 0);
      } else {
        resolve();
      }
    }

    processBatch();
  });
}

// Enhanced toast with types
function showToastEnhanced(title, message, type = "info", duration = 3000) {
  const toastEl = document.getElementById("toastNotification");
  const titleEl = document.getElementById("toastTitle");
  const messageEl = document.getElementById("toastMessage");

  // Set colors based on type
  const colors = {
    success: { bg: "#10b981", icon: "check-circle" },
    error: { bg: "#ef4444", icon: "x-circle" },
    warning: { bg: "#f59e0b", icon: "exclamation-triangle" },
    info: { bg: "#3b82f6", icon: "info-circle" },
  };

  const color = colors[type] || colors.info;

  toastEl.querySelector(".toast-header").style.background = color.bg;
  toastEl.querySelector(".toast-header").style.color = "white";

  titleEl.innerHTML = `<i class="bi bi-${color.icon} me-2"></i>${title}`;
  messageEl.textContent = message;

  const toast = new bootstrap.Toast(toastEl, { delay: duration });
  toast.show();
}

// Optimize table rendering for large datasets
function renderLargeTable(tbody, data, renderRowFn, pageSize = 50) {
  const entries = Object.entries(data);
  const totalPages = Math.ceil(entries.length / pageSize);
  let currentPage = 1;

  function renderPage(page) {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageData = entries.slice(start, end);

    let html = "";
    pageData.forEach(([id, item]) => {
      html += renderRowFn(id, item);
    });

    tbody.innerHTML = html;

    // Add pagination controls if needed
    if (totalPages > 1) {
      addPaginationControls(tbody.parentElement, page, totalPages, renderPage);
    }
  }

  renderPage(currentPage);
}

function addPaginationControls(
  container,
  currentPage,
  totalPages,
  onPageChange,
) {
  let paginationDiv = container.querySelector(".pagination-container");

  if (!paginationDiv) {
    paginationDiv = document.createElement("div");
    paginationDiv.className = "pagination-container";
    container.appendChild(paginationDiv);
  }

  let html = `
        <div class="pagination-info">
            Page ${currentPage} of ${totalPages}
        </div>
        <div class="pagination-controls">
            <button ${
              currentPage === 1 ? "disabled" : ""
            } onclick="changePage(${currentPage - 1})">
                <i class="bi bi-chevron-left"></i> Previous
            </button>
    `;

  // Show page numbers (max 5 visible)
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, startPage + 4);

  for (let i = startPage; i <= endPage; i++) {
    html += `
            <button class="${
              i === currentPage ? "active" : ""
            }" onclick="changePage(${i})">
                ${i}
            </button>
        `;
  }

  html += `
            <button ${
              currentPage === totalPages ? "disabled" : ""
            } onclick="changePage(${currentPage + 1})">
                Next <i class="bi bi-chevron-right"></i>
            </button>
        </div>
    `;

  paginationDiv.innerHTML = html;

  window.changePage = onPageChange;
}

function updateLowStockAlerts() {
  const container = document.getElementById("lowStockAlerts");
  const lowStockProducts = [];

  Object.entries(productsData).forEach(([id, product]) => {
    if (
      product.status === "Active" &&
      product.currentStock <= product.minStock
    ) {
      lowStockProducts.push(product);
    }
  });

  if (lowStockProducts.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><i class="bi bi-check-circle"></i><p>All products are well stocked</p></div>';
    return;
  }

  let html = "";
  lowStockProducts.forEach((product) => {
    html += `
            <div class="alert-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${product.name}</strong>
                        <br><small>Current: ${product.currentStock} ${product.unit} | Min: ${product.minStock} ${product.unit}</small>
                    </div>
                    <span class="badge bg-danger">Low Stock</span>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

// ============= PRODUCT FUNCTIONS =============

// Debounce utility function
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Initialize product filters
function initializeProductFilters() {
  const searchInput = document.getElementById("productSearch");
  const clearSearchBtn = document.getElementById("clearSearch");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
  const stockFilter = document.getElementById("stockFilter");
  const clearFiltersBtn = document.getElementById("clearFilters");

  if (!searchInput) return; // Exit if elements not found

  // Search input with debounce
  searchInput.addEventListener(
    "input",
    debounce((e) => {
      activeFilters.search = e.target.value;
      filterProducts();
    }, 300),
  );

  // Clear search button
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    activeFilters.search = "";
    filterProducts();
  });

  // Category filter
  categoryFilter.addEventListener("change", (e) => {
    activeFilters.category = e.target.value;
    filterProducts();
  });

  // Status filter
  statusFilter.addEventListener("change", (e) => {
    activeFilters.status = e.target.value;
    filterProducts();
  });

  // Stock level filter
  stockFilter.addEventListener("change", (e) => {
    activeFilters.stockLevel = e.target.value;
    filterProducts();
  });

  // Clear all filters
  clearFiltersBtn.addEventListener("click", () => {
    activeFilters = {
      search: "",
      category: "",
      status: "",
      stockLevel: "",
    };
    searchInput.value = "";
    categoryFilter.value = "";
    statusFilter.value = "";
    stockFilter.value = "";
    filterProducts();
  });
}

// Populate category filter dropdown
function populateCategoryFilter() {
  const categoryFilter = document.getElementById("categoryFilter");
  if (!categoryFilter) return;

  // Get unique categories
  const categories = new Set();
  Object.values(productsData).forEach((product) => {
    if (product.category && product.category.trim()) {
      categories.add(product.category.trim());
    }
  });

  // Build options
  let html = '<option value="">All Categories</option>';
  Array.from(categories)
    .sort()
    .forEach((category) => {
      html += `<option value="${category}">${category}</option>`;
    });

  categoryFilter.innerHTML = html;
}

// Filter products based on active filters
function filterProducts() {
  let filtered = Object.entries(productsData);

  // Apply search filter
  if (activeFilters.search) {
    const searchLower = activeFilters.search.toLowerCase();
    filtered = filtered.filter(
      ([id, p]) =>
        p.name.toLowerCase().includes(searchLower) ||
        (p.category && p.category.toLowerCase().includes(searchLower)),
    );
  }

  // Apply category filter
  if (activeFilters.category) {
    filtered = filtered.filter(
      ([id, p]) => p.category === activeFilters.category,
    );
  }

  // Apply status filter
  if (activeFilters.status) {
    filtered = filtered.filter(([id, p]) => p.status === activeFilters.status);
  }

  // Apply stock level filter
  if (activeFilters.stockLevel) {
    filtered = filtered.filter(([id, p]) => {
      const stock = p.currentStock || 0;
      const minStock = p.minStock || 0;

      if (activeFilters.stockLevel === "instock") return stock > minStock;
      if (activeFilters.stockLevel === "lowstock")
        return stock <= minStock && stock > 0;
      if (activeFilters.stockLevel === "outofstock") return stock === 0;
      return true;
    });
  }

  // Update UI
  renderProductsTable(Object.fromEntries(filtered));
  updateFilterCount(filtered.length, Object.keys(productsData).length);
}

// Update filter count display
function updateFilterCount(filteredCount, totalCount) {
  const filterCountEl = document.getElementById("filterCount");
  if (!filterCountEl) return;

  if (filteredCount === totalCount) {
    filterCountEl.textContent = `Showing all ${totalCount} products`;
  } else {
    filterCountEl.textContent = `Showing ${filteredCount} of ${totalCount} products`;
  }

  // Show active filters count
  const activeCount = Object.values(activeFilters).filter(
    (v) => v !== "",
  ).length;
  if (activeCount > 0) {
    filterCountEl.textContent += ` (${activeCount} filter${
      activeCount > 1 ? "s" : ""
    } active)`;
  }
}

function renderProductsTable() {
  const table = document.getElementById("productsTable");
  if (!table) return;

  if (!window.productsDataTable) {
    window.productsDataTable = window.initServerSideTable("productsTable", "api/products_dt.php");
  } else {
    window.productsDataTable.ajax.reload(null, false); // reload without resetting pagination
  }
}


// Make all modal and action functions globally available
window.showAddProductModal = function () {
  document.getElementById("productModalTitle").textContent = "Add Product";
  document.getElementById("productId").value = "";
  document.getElementById("productName").value = "";
  document.getElementById("productCategory").value = "";
  document.getElementById("productDescription").value = "";
  document.getElementById("productBasePrice").value = "";
  document.getElementById("productUnit").value = "kg";
  document.getElementById("productMinStock").value = "0";
  document.getElementById("productCurrentStock").value = "0";
  document.getElementById("productStatus").value = "Active";

  const modal = new bootstrap.Modal(document.getElementById("productModal"));
  modal.show();
};

window.editProduct = function (id) {
  const product = productsData[id];
  if (!product) return;

  document.getElementById("productModalTitle").textContent = "Edit Product";
  document.getElementById("productId").value = id;
  document.getElementById("productName").value = product.name || "";
  document.getElementById("productCategory").value = product.category || "";
  document.getElementById("productDescription").value =
    product.description || "";
  document.getElementById("productBasePrice").value = product.basePrice || "";
  document.getElementById("productUnit").value = product.unit || "kg";
  document.getElementById("productMinStock").value = product.minStock || 0;
  document.getElementById("productCurrentStock").value =
    product.currentStock || 0;
  document.getElementById("productStatus").value = product.status || "Active";

  const modal = new bootstrap.Modal(document.getElementById("productModal"));
  modal.show();
};

window.saveProduct = function () {
  const id = document.getElementById("productId").value;
  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value.trim();
  const description = document
    .getElementById("productDescription")
    .value.trim();
  const basePrice = parseFloat(
    document.getElementById("productBasePrice").value,
  );
  const unit = document.getElementById("productUnit").value;
  const minStock = parseFloat(document.getElementById("productMinStock").value);
  const currentStock = parseFloat(
    document.getElementById("productCurrentStock").value,
  );
  const status = document.getElementById("productStatus").value;

  if (!name || isNaN(basePrice)) {
    showToast("Error", "Please fill in all required fields", "danger");
    return;
  }

  const productData = {
    name,
    category,
    description,
    basePrice,
    unit,
    minStock,
    currentStock,
    status,
    updatedAt: Date.now(),
  };

  if (id) {
    // Update existing product
    const productRef = window.firebaseRef(db, "products/" + id);
    window
      .firebaseUpdate(productRef, productData)
      .then(() => {
        showToast("Success", "Product updated successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("productModal"),
        );
        modal.hide();
        populateCategoryFilter();
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to update product: " + error.message,
          "danger",
        );
      });
  } else {
    // Add new product
    productData.createdAt = Date.now();
    const productsRef = window.firebaseRef(db, "products");
    const newRef = window.firebasePush(productsRef);
    window
      .firebaseSet(newRef, productData)
      .then(() => {
        showToast("Success", "Product added successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("productModal"),
        );
        modal.hide();
        populateCategoryFilter();
      })
      .catch((error) => {
        showToast("Error", "Failed to add product: " + error.message, "danger");
      });
  }
};

window.deleteProduct = function (id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  const productRef = window.firebaseRef(db, "products/" + id);
  window
    .firebaseRemove(productRef)
    .then(() => {
      showToast("Success", "Product deleted successfully", "success");
    })
    .catch((error) => {
      showToast(
        "Error",
        "Failed to delete product: " + error.message,
        "danger",
      );
    });
};

// ============= WHOLESALER FUNCTIONS =============

// ============= WHOLESALER FILTERS =============

function initializeWholesalerFilters() {
  const searchInput = document.getElementById("wholesalerSearch");
  const clearSearchBtn = document.getElementById("clearWholesalerSearch");
  const creditFilter = document.getElementById("wholesalerCreditFilter");
  const clearFiltersBtn = document.getElementById("clearWholesalerFilters");

  if (!searchInput) return;

  searchInput.addEventListener(
    "input",
    debounce((e) => {
      wholesalerFilters.search = e.target.value;
      filterWholesalers();
    }, 300),
  );

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    wholesalerFilters.search = "";
    filterWholesalers();
  });

  creditFilter.addEventListener("change", (e) => {
    wholesalerFilters.creditStatus = e.target.value;
    filterWholesalers();
  });

  clearFiltersBtn.addEventListener("click", () => {
    wholesalerFilters = { search: "", creditStatus: "" };
    searchInput.value = "";
    creditFilter.value = "";
    filterWholesalers();
  });
}

function filterWholesalers() {
  let filtered = Object.entries(wholesalersData);

  // Search filter
  if (wholesalerFilters.search) {
    const searchLower = wholesalerFilters.search.toLowerCase();
    filtered = filtered.filter(
      ([id, w]) =>
        w.businessName.toLowerCase().includes(searchLower) ||
        (w.contactPerson &&
          w.contactPerson.toLowerCase().includes(searchLower)) ||
        (w.phone && w.phone.includes(searchLower)),
    );
  }

  // Credit status filter
  if (wholesalerFilters.creditStatus === "hasCredit") {
    filtered = filtered.filter(([id, w]) => (w.creditBalance || 0) > 0);
  } else if (wholesalerFilters.creditStatus === "noCredit") {
    filtered = filtered.filter(([id, w]) => (w.creditBalance || 0) === 0);
  }

  renderWholesalersTable(Object.fromEntries(filtered));
  updateWholesalerFilterCount(
    filtered.length,
    Object.keys(wholesalersData).length,
  );
}

function updateWholesalerFilterCount(filtered, total) {
  const countEl = document.getElementById("wholesalerFilterCount");
  if (!countEl) return;

  if (filtered === total) {
    countEl.textContent = `Showing all ${total} wholesalers`;
  } else {
    countEl.textContent = `Showing ${filtered} of ${total} wholesalers`;
  }
}

function renderWholesalersTable() {
  const table = document.getElementById("wholesalersTable");
  if (!table) return;

  if (!window.wholesalersDataTable) {
    window.wholesalersDataTable = window.initServerSideTable("wholesalersTable", "api/wholesalers_dt.php");
  } else {
    window.wholesalersDataTable.ajax.reload(null, false);
  }
}

window.showAddWholesalerModal = function () {
  document.getElementById("wholesalerModalTitle").textContent =
    "Add Wholesaler";
  document.getElementById("wholesalerId").value = "";
  document.getElementById("wholesalerBusinessName").value = "";
  document.getElementById("wholesalerContactPerson").value = "";
  document.getElementById("wholesalerPhone").value = "";
  document.getElementById("wholesalerEmail").value = "";
  document.getElementById("wholesalerAddress").value = "";

  const modal = new bootstrap.Modal(document.getElementById("wholesalerModal"));
  modal.show();
};

window.editWholesaler = function (id) {
  const wholesaler = wholesalersData[id];
  if (!wholesaler) return;

  document.getElementById("wholesalerModalTitle").textContent =
    "Edit Wholesaler";
  document.getElementById("wholesalerId").value = id;
  document.getElementById("wholesalerBusinessName").value =
    wholesaler.businessName || "";
  document.getElementById("wholesalerContactPerson").value =
    wholesaler.contactPerson || "";
  document.getElementById("wholesalerPhone").value = wholesaler.phone || "";
  document.getElementById("wholesalerEmail").value = wholesaler.email || "";
  document.getElementById("wholesalerAddress").value = wholesaler.address || "";

  const modal = new bootstrap.Modal(document.getElementById("wholesalerModal"));
  modal.show();
};

window.saveWholesaler = function () {
  const id = document.getElementById("wholesalerId").value;
  const businessName = document
    .getElementById("wholesalerBusinessName")
    .value.trim();
  const contactPerson = document
    .getElementById("wholesalerContactPerson")
    .value.trim();
  const phone = document.getElementById("wholesalerPhone").value.trim();
  const email = document.getElementById("wholesalerEmail").value.trim();
  const address = document.getElementById("wholesalerAddress").value.trim();

  if (!businessName || !phone) {
    showToast("Error", "Please fill in all required fields", "danger");
    return;
  }

  const wholesalerData = {
    businessName,
    contactPerson,
    phone,
    email,
    address,
    updatedAt: Date.now(),
  };

  if (id) {
    // Update existing
    const wholesalerRef = window.firebaseRef(db, "wholesalers/" + id);
    window
      .firebaseUpdate(wholesalerRef, wholesalerData)
      .then(() => {
        showToast("Success", "Wholesaler updated successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("wholesalerModal"),
        );
        modal.hide();
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to update wholesaler: " + error.message,
          "danger",
        );
      });
  } else {
    // Add new
    wholesalerData.createdAt = Date.now();
    wholesalerData.creditBalance = 0;
    const wholesalersRef = window.firebaseRef(db, "wholesalers");
    const newRef = window.firebasePush(wholesalersRef);
    window
      .firebaseSet(newRef, wholesalerData)
      .then(() => {
        showToast("Success", "Wholesaler added successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("wholesalerModal"),
        );
        modal.hide();
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to add wholesaler: " + error.message,
          "danger",
        );
      });
  }
};

window.deleteWholesaler = function (id) {
  if (!confirm("Are you sure you want to delete this wholesaler?")) return;

  const wholesalerRef = window.firebaseRef(db, "wholesalers/" + id);
  window
    .firebaseRemove(wholesalerRef)
    .then(() => {
      showToast("Success", "Wholesaler deleted successfully", "success");
    })
    .catch((error) => {
      showToast(
        "Error",
        "Failed to delete wholesaler: " + error.message,
        "danger",
      );
    });
};

// ============= CUSTOMER FUNCTIONS =============

// ============= CUSTOMER FILTERS =============

function initializeCustomerFilters() {
  const searchInput = document.getElementById("customerSearch");
  const clearSearchBtn = document.getElementById("clearCustomerSearch");
  const typeFilter = document.getElementById("customerTypeFilter");
  const creditFilter = document.getElementById("customerCreditFilter");
  const clearFiltersBtn = document.getElementById("clearCustomerFilters");

  if (!searchInput) return;

  searchInput.addEventListener(
    "input",
    debounce((e) => {
      customerFilters.search = e.target.value;
      filterCustomers();
    }, 300),
  );

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    customerFilters.search = "";
    filterCustomers();
  });

  typeFilter.addEventListener("change", (e) => {
    customerFilters.type = e.target.value;
    filterCustomers();
  });

  creditFilter.addEventListener("change", (e) => {
    customerFilters.creditStatus = e.target.value;
    filterCustomers();
  });

  clearFiltersBtn.addEventListener("click", () => {
    customerFilters = { search: "", type: "", creditStatus: "" };
    searchInput.value = "";
    typeFilter.value = "";
    creditFilter.value = "";
    filterCustomers();
  });
}

function filterCustomers() {
  let filtered = Object.entries(customersData);

  // Search filter
  if (customerFilters.search) {
    const searchLower = customerFilters.search.toLowerCase();
    filtered = filtered.filter(
      ([id, c]) =>
        c.businessName.toLowerCase().includes(searchLower) ||
        (c.contactPerson &&
          c.contactPerson.toLowerCase().includes(searchLower)) ||
        (c.phone && c.phone.includes(searchLower)),
    );
  }

  // Type filter
  if (customerFilters.type) {
    filtered = filtered.filter(([id, c]) => c.type === customerFilters.type);
  }

  // Credit status filter
  if (customerFilters.creditStatus === "hasCredit") {
    filtered = filtered.filter(([id, c]) => (c.creditBalance || 0) > 0);
  } else if (customerFilters.creditStatus === "noCredit") {
    filtered = filtered.filter(([id, c]) => (c.creditBalance || 0) === 0);
  }

  renderCustomersTable(Object.fromEntries(filtered));
  updateCustomerFilterCount(filtered.length, Object.keys(customersData).length);
}

function updateCustomerFilterCount(filtered, total) {
  const countEl = document.getElementById("customerFilterCount");
  if (!countEl) return;

  if (filtered === total) {
    countEl.textContent = `Showing all ${total} customers`;
  } else {
    countEl.textContent = `Showing ${filtered} of ${total} customers`;
  }
}

function renderCustomersTable() {
  const table = document.getElementById("customersTable");
  if (!table) return;

  if (!window.customersDataTable) {
    window.customersDataTable = window.initServerSideTable("customersTable", "api/customers_dt.php");
  } else {
    window.customersDataTable.ajax.reload(null, false);
  }
}

window.showAddCustomerModal = function () {
  document.getElementById("customerModalTitle").textContent = "Add Customer";
  document.getElementById("customerId").value = "";
  document.getElementById("customerBusinessName").value = "";
  document.getElementById("customerContactPerson").value = "";
  document.getElementById("customerPhone").value = "";
  document.getElementById("customerEmail").value = "";
  document.getElementById("customerType").value = "Restaurant";
  document.getElementById("customerCreditBalance").value = "0";
  document.getElementById("customerAddress").value = "";

  const modal = new bootstrap.Modal(document.getElementById("customerModal"));
  modal.show();
};

window.editCustomer = function (id) {
  const customer = customersData[id];
  if (!customer) return;

  document.getElementById("customerModalTitle").textContent = "Edit Customer";
  document.getElementById("customerId").value = id;
  document.getElementById("customerBusinessName").value =
    customer.businessName || "";
  document.getElementById("customerContactPerson").value =
    customer.contactPerson || "";
  document.getElementById("customerPhone").value = customer.phone || "";
  document.getElementById("customerEmail").value = customer.email || "";
  document.getElementById("customerType").value = customer.type || "Restaurant";
  document.getElementById("customerCreditBalance").value = (customer.creditBalance || 0).toFixed(2);
  document.getElementById("customerAddress").value = customer.address || "";

  const modal = new bootstrap.Modal(document.getElementById("customerModal"));
  modal.show();
};

window.saveCustomer = function () {
  const id = document.getElementById("customerId").value;
  const businessName = document
    .getElementById("customerBusinessName")
    .value.trim();
  const contactPerson = document
    .getElementById("customerContactPerson")
    .value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const type = document.getElementById("customerType").value;
  const creditBalance = parseFloat(document.getElementById("customerCreditBalance").value) || 0;
  const address = document.getElementById("customerAddress").value.trim();

  if (!businessName || !phone) {
    showToast("Error", "Please fill in all required fields", "danger");
    return;
  }

  const customerData = {
    businessName,
    contactPerson,
    phone,
    email,
    type,
    creditBalance,
    address,
    updatedAt: Date.now(),
  };

  if (id) {
    // Update existing
    const oldCustomer = customersData[id];
    const oldBalance = oldCustomer.creditBalance || 0;
    
    const customerRef = window.firebaseRef(db, "customers/" + id);
    window
      .firebaseUpdate(customerRef, customerData)
      .then(() => {
        // Record manual adjustment if balance changed
        if (Math.abs(creditBalance - oldBalance) > 0.01) {
            const difference = creditBalance - oldBalance;
            const creditEntry = {
                date: new Date().toISOString().split('T')[0],
                type: "adjustment",
                amount: difference,
                description: `Manual Adjustment from Modal`,
                balance: creditBalance,
                createdAt: Date.now()
            };
            const ledgerRef = window.firebaseRef(db, `customerCredits/${id}`);
            const newEntryRef = window.firebasePush(ledgerRef);
            return window.firebaseSet(newEntryRef, creditEntry);
        }
      })
      .then(() => {
        showToast("Success", "Customer updated successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("customerModal"),
        );
        modal.hide();
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to update customer: " + error.message,
          "danger",
        );
      });
  } else {
    // Add new
    customerData.createdAt = Date.now();
    const customersRef = window.firebaseRef(db, "customers");
    const newRef = window.firebasePush(customersRef);
    const newId = newRef.key;

    window
      .firebaseSet(newRef, customerData)
      .then(() => {
        // Record opening balance if > 0
        if (creditBalance > 0) {
            const creditEntry = {
                date: new Date().toISOString().split('T')[0],
                type: "opening_balance",
                amount: creditBalance,
                description: "Opening Balance",
                balance: creditBalance,
                createdAt: Date.now()
            };
            const ledgerRef = window.firebaseRef(db, `customerCredits/${newId}`);
            const newEntryRef = window.firebasePush(ledgerRef);
            return window.firebaseSet(newEntryRef, creditEntry);
        }
      })
      .then(() => {
        showToast("Success", "Customer added successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("customerModal"),
        );
        modal.hide();
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to add customer: " + error.message,
          "danger",
        );
      });
  }
};

window.deleteCustomer = function (id) {
  if (!confirm("Are you sure you want to delete this customer?")) return;

  const customerRef = window.firebaseRef(db, "customers/" + id);
  window
    .firebaseRemove(customerRef)
    .then(() => {
      showToast("Success", "Customer deleted successfully", "success");
    })
    .catch((error) => {
      showToast(
        "Error",
        "Failed to delete customer: " + error.message,
        "danger",
      );
    });
};

window.showCustomerPricing = function (customerId) {
  const customer = customersData[customerId];
  if (!customer) return;

  document.getElementById("pricingCustomerId").value = customerId;
  document.getElementById("pricingCustomerName").textContent =
    customer.businessName;

  renderCustomerPricingList(customerId);

  const modal = new bootstrap.Modal(
    document.getElementById("customerPricingModal"),
  );
  modal.show();
};

function renderCustomerPricingList(customerId) {
  const container = document.getElementById("customerPricingList");
  const customerPrices = customerPricesData[customerId] || {};

  let html = '<div class="mb-3"><h6>Set Custom Prices for Products</h6></div>';

  Object.entries(productsData).forEach(([productId, product]) => {
    if (product.status !== "Active") return;

    const customPrice = customerPrices[productId] || product.basePrice;

    html += `
            <div class="pricing-row">
                <label style="flex: 2;">${product.name} (Base: ₹${product.basePrice})</label>
                <input type="number" class="form-control" value="${customPrice}" 
                    onchange="updateCustomerPrice('${customerId}', '${productId}', this.value)" 
                    step="0.01" min="0">
            </div>
        `;
  });

  container.innerHTML = html;
}

window.updateCustomerPrice = function (customerId, productId, price) {
  const priceValue = parseFloat(price);
  if (isNaN(priceValue) || priceValue < 0) return;

  const priceRef = window.firebaseRef(
    db,
    `customerPrices/${customerId}/${productId}`,
  );
  window
    .firebaseSet(priceRef, priceValue)
    .then(() => {
      showToast("Success", "Price updated successfully", "success");
    })
    .catch((error) => {
      showToast("Error", "Failed to update price: " + error.message, "danger");
    });
};

// ============= PURCHASE FUNCTIONS =============

function populateWholesalerDropdowns() {
  const select = document.getElementById("purchaseWholesaler");
  if (!select) return;

  // Convert to autocomplete
  initializeAutocomplete("purchaseWholesaler", wholesalersData, (id, item) => {
    return {
      id: id,
      title: item.businessName,
      subtitle:
        item.phone +
        (item.creditBalance
          ? ` | Credit: ₹${item.creditBalance.toFixed(2)}`
          : ""),
    };
  }, onWholesalerSelected);
}

function onWholesalerSelected(wholesalerId) {
  const balanceSection = document.getElementById("purchaseBalanceSection");

  if (!wholesalerId) {
    if (balanceSection) balanceSection.style.display = "none";
    return;
  }

  const wholesaler = wholesalersData[wholesalerId];
  if (!wholesaler) {
    if (balanceSection) balanceSection.style.display = "none";
    return;
  }

  const previousBalance = wholesaler.creditBalance || 0;

  if (balanceSection) balanceSection.style.display = "block";
  
  const previousBalanceEl = document.getElementById("purchasePreviousBalance");
  if (previousBalanceEl) {
    previousBalanceEl.textContent = "₹" + previousBalance.toFixed(2);
  }

  calculatePurchaseTotalAmount();
}

function populateProductDropdowns() {
  // This will be called when adding items
}

let purchaseItemCount = 0;

window.addPurchaseItem = function () {
  purchaseItemCount++;
  const container = document.getElementById("purchaseItemsContainer");

  let productOptions = '<option value="">Select Product...</option>';
  Object.entries(productsData).forEach(([id, product]) => {
    if (product.status === "Active") {
      productOptions += `<option value="${id}">${product.name} (${product.unit})</option>`;
    }
  });

  const itemHtml = `
        <div class="item-row" id="purchaseItem${purchaseItemCount}">
            <div class="row g-2">
                <div class="col-md-4">
                    <select class="form-select select2-product" id="purchaseProduct${purchaseItemCount}" data-placeholder="Select Product..." required>
                        ${productOptions}
                    </select>
                </div>
                <div class="col-md-2">
                    <input type="number" class="form-control" placeholder="Qty" 
                        id="purchaseQty${purchaseItemCount}" step="0.01" min="0" 
                        oninput="calculatePurchaseItemTotal(${purchaseItemCount})" required>
                </div>
                <div class="col-md-2">
                    <input type="number" class="form-control" placeholder="Price" 
                        id="purchasePrice${purchaseItemCount}" step="0.01" min="0" 
                        oninput="calculatePurchaseItemTotal(${purchaseItemCount})" required>
                </div>
                <div class="col-md-3">
                    <input type="number" class="form-control" placeholder="Total" 
                        id="purchaseTotal${purchaseItemCount}" readonly>
                </div>
                <div class="col-md-1">
                    <button type="button" class="btn btn-danger btn-sm w-100" 
                        onclick="removePurchaseItem(${purchaseItemCount})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

  container.insertAdjacentHTML("beforeend", itemHtml);

  // Initialize Select2 for the new dropdown
  $(`#purchaseProduct${purchaseItemCount}`).select2({
    theme: "bootstrap-5",
    width: "100%",
    dropdownParent: $(`#purchaseProduct${purchaseItemCount}`).parent()
  });
};

window.removePurchaseItem = function (index) {
  const item = document.getElementById("purchaseItem" + index);
  if (item) {
    item.remove();
    calculatePurchaseTotalAmount();
  }
};

window.calculatePurchaseItemTotal = function (index) {
  const qty =
    parseFloat(document.getElementById(`purchaseQty${index}`).value) || 0;
  const price =
    parseFloat(document.getElementById(`purchasePrice${index}`).value) || 0;
  const total = qty * price;
  document.getElementById(`purchaseTotal${index}`).value = total.toFixed(2);
  calculatePurchaseTotalAmount();
};

function calculatePurchaseTotalAmount() {
  let total = 0;
  for (let i = 1; i <= purchaseItemCount; i++) {
    const itemTotal =
      parseFloat(document.getElementById(`purchaseTotal${i}`)?.value) || 0;
    total += itemTotal;
  }

  // Update backward compatibility total amount if it exists
  const totalAmountEl = document.getElementById("purchaseTotalAmount");
  if (totalAmountEl) {
    totalAmountEl.textContent = "₹" + total.toFixed(2);
  }

  // Update current total
  const currentTotalEl = document.getElementById("purchaseCurrentTotal");
  if (currentTotalEl) {
    currentTotalEl.textContent = "₹" + total.toFixed(2);
  }

  // Get previous balance
  const wholesalerInput = document.getElementById("purchaseWholesaler");
  const wholesalerId = wholesalerInput ? (wholesalerInput.getAttribute("data-selected-id") || wholesalerInput.value) : null;
    
  let previousBalance = 0;
  if (wholesalerId && wholesalersData[wholesalerId]) {
    previousBalance = wholesalersData[wholesalerId].creditBalance || 0;
    
    if (typeof editingPurchaseId !== 'undefined' && editingPurchaseId && purchasesData[editingPurchaseId] && purchasesData[editingPurchaseId].wholesalerId === wholesalerId) {
       const originalPurchase = purchasesData[editingPurchaseId];
       const originalImpact = (originalPurchase.totalAmount || 0) - (originalPurchase.amountPaid || 0);
       previousBalance = previousBalance - originalImpact;
    }
  }

  // Update previous balance display
  const previousBalanceEl = document.getElementById("purchasePreviousBalance");
  if (previousBalanceEl) {
    previousBalanceEl.textContent = "₹" + previousBalance.toFixed(2);
  }

  // Calculate grand total = current purchase + previous balance
  const grandTotal = total + previousBalance;
  const grandTotalEl = document.getElementById("purchaseGrandTotal");
  if (grandTotalEl) {
    grandTotalEl.textContent = "₹" + grandTotal.toFixed(2);
  }

  calculatePurchaseCredit();
}

window.calculatePurchaseCredit = function () {
  const grandTotalEl = document.getElementById("purchaseGrandTotal");
  const totalAmountEl = document.getElementById("purchaseTotalAmount");
  
  let grandTotal = 0;
  if (grandTotalEl) {
    const grandTotalText = grandTotalEl.textContent;
    grandTotal = parseFloat(grandTotalText.replace("₹", "")) || 0;
  } else if (totalAmountEl) {
    const totalAmountText = totalAmountEl.textContent;
    grandTotal = parseFloat(totalAmountText.replace("₹", "")) || 0;
  }

  const amountPaid =
    parseFloat(document.getElementById("purchaseAmountPaid").value) || 0;
  const creditAmount = Math.max(0, grandTotal - amountPaid);
  
  const creditAmountEl = document.getElementById("purchaseCreditAmount");
  if (creditAmountEl) {
    creditAmountEl.value = creditAmount.toFixed(2);
  }
};

window.savePurchase = function () {
  const wholesalerInput = document.getElementById("purchaseWholesaler");
  const wholesalerId =
    wholesalerInput.getAttribute("data-selected-id") || wholesalerInput.value;
  const date = document.getElementById("purchaseDate").value;
  const amountPaid =
    parseFloat(document.getElementById("purchaseAmountPaid").value) || 0;
  const creditAmount =
    parseFloat(document.getElementById("purchaseCreditAmount").value) || 0;

  if (!wholesalerId) {
    showToast("Error", "Please select a wholesaler", "danger");
    return;
  }

  // Collect items
  const items = [];
  let totalAmount = 0;

  for (let i = 1; i <= purchaseItemCount; i++) {
    const productSelect = document.getElementById(`purchaseProduct${i}`);
    const qtyInput = document.getElementById(`purchaseQty${i}`);
    const priceInput = document.getElementById(`purchasePrice${i}`);
    const totalInput = document.getElementById(`purchaseTotal${i}`);

    if (productSelect && qtyInput && priceInput) {
      const productId = productSelect.value;
      const qty = parseFloat(qtyInput.value);
      const price = parseFloat(priceInput.value);
      const total = parseFloat(totalInput.value);

      if (productId && qty > 0 && price > 0) {
        const product = productsData[productId];
        items.push({
          productId,
          productName: product.name,
          qty,
          price,
          purchasePrice: price,
          total,
          unit: product.unit,
        });
        totalAmount += total;
      }
    }
  }

  if (items.length === 0) {
    showToast("Error", "Please add at least one item", "danger");
    return;
  }

  const wholesaler = wholesalersData[wholesalerId];
  let previousBalance = wholesaler.creditBalance || 0;

  // Logic Fix: Capture original purchase data early to avoid race conditions and ReferenceErrors
  const originalPurchase = editingPurchaseId ? JSON.parse(JSON.stringify(purchasesData[editingPurchaseId])) : null;

  if (originalPurchase && originalPurchase.wholesalerId === wholesalerId) {
    // Revert the effect of the original purchase on the current balance for calculation
    const originalImpact = (originalPurchase.totalAmount || 0) - (originalPurchase.amountPaid || 0);
    previousBalance = previousBalance - originalImpact;
  }

  const purchaseData = {
    wholesalerId,
    wholesalerName: wholesaler.businessName,
    date,
    items,
    totalAmount,
    amountPaid,
    creditAmount,
    createdAt: originalPurchase ? originalPurchase.createdAt : Date.now(),
    updatedAt: originalPurchase ? Date.now() : null,
  };

  // Save purchase (update if editing, create if new)
  let purchaseRef, newPurchaseRef;
  if (editingPurchaseId) {
    purchaseRef = window.firebaseRef(db, "purchases/" + editingPurchaseId);
    newPurchaseRef = { key: editingPurchaseId };
  } else {
    const purchasesRef = window.firebaseRef(db, "purchases");
    newPurchaseRef = window.firebasePush(purchasesRef);
    purchaseRef = newPurchaseRef;
  }

  window
    .firebaseSet(purchaseRef, purchaseData)
    .then(() => {
      // Logic Fix: Delta-based stock updates using captured originalPurchase
      const stockUpdates = {};
      const affectedProductIds = new Set();

      if (originalPurchase) {
        // Restore old stock levels in our temporary calculation
        originalPurchase.items.forEach(oldItem => {
          if (productsData[oldItem.productId]) {
            productsData[oldItem.productId].currentStock = (productsData[oldItem.productId].currentStock || 0) - oldItem.qty;
            affectedProductIds.add(oldItem.productId);
          }
        });

        // Handle wholesaler change if necessary
        if (originalPurchase.wholesalerId !== wholesalerId) {
            const oldWholesaler = wholesalersData[originalPurchase.wholesalerId];
            if (oldWholesaler) {
                const oldImpact = (originalPurchase.totalAmount || 0) - (originalPurchase.amountPaid || 0);
                const restoredBalance = (oldWholesaler.creditBalance || 0) - oldImpact;
                stockUpdates[`wholesalers/${originalPurchase.wholesalerId}/creditBalance`] = restoredBalance;
            }
        }
      }

      // Update stock for each item
      items.forEach((item) => {
        const product = productsData[item.productId];
        const currentStock = product.currentStock || 0;
        const newStock = currentStock + item.qty;
        
        product.currentStock = newStock;
        stockUpdates[`products/${item.productId}/currentStock`] = newStock;
        affectedProductIds.delete(item.productId); // Handled

        // Weighted Average Cost (WAC) Calculation
        const currentAvgCost = product.lastPurchasePrice || product.basePrice || 0;
        let newAvgCost = item.price;
        if (currentStock > 0 && newStock > 0) {
          const totalCurrentValue = currentStock * currentAvgCost;
          const newPurchaseValue = item.qty * item.price;
          newAvgCost = (totalCurrentValue + newPurchaseValue) / newStock;
        }

        stockUpdates[`products/${item.productId}/lastPurchasePrice`] = newAvgCost;

        // Add stock movement
        const movementsRef = window.firebaseRef(db, "stockMovements");
        const movementRef = window.firebasePush(movementsRef);
        window.firebaseSet(movementRef, {
          productId: item.productId,
          productName: item.productName,
          type: editingPurchaseId ? "purchase_edit" : "purchase",
          qty: item.qty,
          date,
          reference: newPurchaseRef.key,
          note: (editingPurchaseId ? "Edited Purchase from " : "Purchase from ") + wholesaler.businessName,
          createdAt: Date.now(),
        });
      });

      // Handle removed items (products that were in original purchase but not in new purchase)
      affectedProductIds.forEach(pid => {
          stockUpdates[`products/${pid}/currentStock`] = productsData[pid].currentStock;
      });

      // Update wholesaler credit balance
      // creditAmount is already current total + previous balance - amountPaid
      const newCredit = creditAmount;
      stockUpdates[`wholesalers/${wholesalerId}/creditBalance`] = newCredit;

      // Add credit transaction
      const creditsRef = window.firebaseRef(
        db,
        `wholesalerCredits/${wholesalerId}`,
      );
      const creditRef = window.firebasePush(creditsRef);
      const previousBalanceVal = previousBalance; // capture from calculation scope

      window.firebaseSet(creditRef, {
        date,
        type: editingPurchaseId ? "purchase_edit" : "purchase",
        amount: totalAmount,
        amountPaid: amountPaid,
        previousBalance: previousBalanceVal,
        newBalance: newCredit,
        reference: newPurchaseRef.key,
        note: (editingPurchaseId ? "Edited Purchase" : "Purchase") + ` on ${date}`,
        createdAt: Date.now(),
      });

      // Update all
      const rootRef = window.firebaseRef(db);
      return window.firebaseUpdate(rootRef, stockUpdates);
    })
    .then(() => {
      const message = editingPurchaseId ? "Purchase updated successfully!" : "Purchase saved successfully!";
      showToast("Success", message, "success");
      resetPurchaseForm();
    })
    .catch((error) => {
      showToast("Error", "Failed to save purchase: " + error.message, "danger");
    });
};

window.editPurchase = async function (purchaseId) {
  try {
    showLoading("Loading purchase data...");

    const purchaseRef = window.firebaseRef(db, "purchases/" + purchaseId);
    const snapshot = await window.firebaseGet(purchaseRef);
    const purchase = snapshot.val();

    if (!purchase) {
      hideLoading();
      showToast("Error", "Purchase not found", "danger");
      return;
    }

    // Navigate to purchase page
    showPage("purchase");

    // Set editing mode
    editingPurchaseId = purchaseId;

    // Update form header
    const cardHeader = document.querySelector("#purchase-page .card-header h5");
    if (cardHeader)
      cardHeader.textContent = `Edit Purchase - ${purchase.wholesalerName}`;

    // Set wholesaler
    const wholesalerInput = document.getElementById("purchaseWholesaler");
    const wholesaler = wholesalersData[purchase.wholesalerId];
    if (wholesaler) {
      wholesalerInput.value = wholesaler.businessName;
      wholesalerInput.setAttribute("data-selected-id", purchase.wholesalerId);
      onWholesalerSelected(purchase.wholesalerId);
    }

    // Set date
    document.getElementById("purchaseDate").value = purchase.date;

    // Clear existing items
    document.getElementById("purchaseItemsContainer").innerHTML = "";
    purchaseItemCount = 0;

    // Add purchase items
    for (const item of purchase.items) {
      addPurchaseItem();
      const currentIndex = purchaseItemCount;

      document.getElementById(`purchaseProduct${currentIndex}`).value = item.productId;
      document.getElementById(`purchaseQty${currentIndex}`).value = item.qty;
      document.getElementById(`purchasePrice${currentIndex}`).value = item.price;
      calculatePurchaseItemTotal(currentIndex);
    }

    // Set payment info
    document.getElementById("purchaseAmountPaid").value = purchase.amountPaid || 0;

    calculatePurchaseTotalAmount();

    hideLoading();
    showToast("Info", "Editing purchase - changes will be applied on save", "info");
  } catch (error) {
    hideLoading();
    console.error("Error loading purchase for edit:", error);
    showToast("Error", "Failed to load purchase: " + error.message, "danger");
  }
};

window.resetPurchaseForm = function () {
  editingPurchaseId = null;
  const cardHeader = document.querySelector("#purchase-page .card-header h5");
  if (cardHeader) cardHeader.textContent = "New Purchase";

  const wholesalerInput = document.getElementById("purchaseWholesaler");
  if (wholesalerInput) {
    wholesalerInput.value = "";
    wholesalerInput.removeAttribute("data-selected-id");
  }
  
  const amountPaidEl = document.getElementById("purchaseAmountPaid");
  if (amountPaidEl) amountPaidEl.value = "0";
  
  const creditAmountEl = document.getElementById("purchaseCreditAmount");
  if (creditAmountEl) creditAmountEl.value = "0";
  
  const itemsContainer = document.getElementById("purchaseItemsContainer");
  if (itemsContainer) itemsContainer.innerHTML = "";
  
  const totalAmountEl = document.getElementById("purchaseTotalAmount");
  if (totalAmountEl) totalAmountEl.textContent = "₹0.00";
  
  const currentTotalEl = document.getElementById("purchaseCurrentTotal");
  if (currentTotalEl) currentTotalEl.textContent = "₹0.00";
  
  const previousBalanceEl = document.getElementById("purchasePreviousBalance");
  if (previousBalanceEl) previousBalanceEl.textContent = "₹0.00";
  
  const grandTotalEl = document.getElementById("purchaseGrandTotal");
  if (grandTotalEl) grandTotalEl.textContent = "₹0.00";
  
  const balanceSection = document.getElementById("purchaseBalanceSection");
  if (balanceSection) balanceSection.style.display = "none";
  
  purchaseItemCount = 0;
};

function renderRecentPurchases() {
  const container = document.getElementById("recentPurchasesList");
  if (!container) return;

  const purchases = Object.entries(purchasesData)
    .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0))
    .slice(0, 10);

  if (purchases.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><p>No purchases yet</p></div>';
    return;
  }

  let html = "";
  purchases.forEach(([id, purchase]) => {
    html += `
            <div class="history-item">
                <div class="d-flex justify-content-between align-items-start">
                    <div style="flex: 1;">
                        <strong>${purchase.wholesalerName}</strong>
                        <br><small class="text-muted">${purchase.date}</small>
                    </div>
                    <div class="text-end">
                        <strong>₹${purchase.totalAmount.toFixed(2)}</strong>
                        <br>
                        <button class="btn btn-warning btn-sm mt-1" onclick="editPurchase('${id}')" title="Edit Purchase">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

// ============= SALES FUNCTIONS =============

function populateCustomerDropdowns() {
  const select = document.getElementById("saleCustomer");
  if (!select) return;

  // Convert to autocomplete
  initializeAutocomplete(
    "saleCustomer",
    customersData,
    (id, item) => {
      return {
        id: id,
        title: item.businessName,
        subtitle:
          `${item.type || "Customer"} | ${item.phone}` +
          (item.creditBalance
            ? ` | Credit: ₹${item.creditBalance.toFixed(2)}`
            : ""),
      };
    },
    onCustomerSelected,
  );
}

function onCustomerSelected(customerId) {
  const balanceSection = document.getElementById("saleBalanceSection");

  if (!customerId) {
    balanceSection.style.display = "none";
    return;
  }

  const customer = customersData[customerId];
  if (!customer) {
    balanceSection.style.display = "none";
    return;
  }

  const previousBalance = customer.creditBalance || 0;

  balanceSection.style.display = "block";
  document.getElementById("salePreviousBalance").textContent =
    "₹" + previousBalance.toFixed(2);

  // Update all existing item prices with customer-specific pricing
  for (let i = 1; i <= saleItemCount; i++) {
    const productSelect = document.getElementById(`saleProduct${i}`);
    if (productSelect && productSelect.value) {
      updateSalePrice(i);
    }
  }

  calculateSaleTotalAmount();
}

let saleItemCount = 0;

window.addSaleItem = function () {
  saleItemCount++;
  const container = document.getElementById("saleItemsContainer");
  const isEditing = !!editingSaleId;

  let productOptions = '<option value="">Select Product...</option>';
  Object.entries(productsData).forEach(([id, product]) => {
    // Only show active products
    if (product.status === "Active") {
      const stock = product.currentStock || 0;
      
      // If NOT editing, only show products with stock > 0
      // If editing, show all active products
      if (isEditing || stock > 0) {
        const stockInfo = stock > 0 ? ` (Stock: ${stock} ${product.unit})` : " (Out of Stock)";
        productOptions += `<option value="${id}">${product.name}${stockInfo}</option>`;
      }
    }
  });

  const itemHtml = `
        <div class="item-row" id="saleItem${saleItemCount}">
            <div class="row g-2">
                <div class="col-md-4">
                    <select class="form-select select2-product" id="saleProduct${saleItemCount}" 
                        onchange="updateSalePrice(${saleItemCount})" data-placeholder="Select Product..." required>
                        ${productOptions}
                    </select>
                </div>
                <div class="col-md-2">
                    <input type="number" class="form-control" placeholder="Qty" 
                        id="saleQty${saleItemCount}" step="0.01" min="0" 
                        oninput="calculateSaleItemTotal(${saleItemCount})" required>
                </div>
                <div class="col-md-2">
                    <input type="number" class="form-control" placeholder="Price" 
                        id="salePrice${saleItemCount}" step="0.01" min="0" 
                        oninput="calculateSaleItemTotal(${saleItemCount})" required>
                </div>
                <div class="col-md-3">
                    <input type="number" class="form-control" placeholder="Total" 
                        id="saleTotal${saleItemCount}" readonly>
                </div>
                <div class="col-md-1">
                    <button type="button" class="btn btn-danger btn-sm w-100" 
                        onclick="removeSaleItem(${saleItemCount})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

  container.insertAdjacentHTML("beforeend", itemHtml);

  // Initialize Select2 for the new dropdown
  const currentCount = saleItemCount;
  $(`#saleProduct${currentCount}`).select2({
    theme: "bootstrap-5",
    width: "100%",
    dropdownParent: $(`#saleProduct${currentCount}`).parent()
  }).on("change", function() {
    window.updateSalePrice(currentCount);
  });
};

window.updateSalePrice = function (index) {
  const customerInput = document.getElementById("saleCustomer");
  const customerId =
    customerInput.getAttribute("data-selected-id") || customerInput.value;
  const productId = document.getElementById(`saleProduct${index}`).value;

  if (productId) {
    const product = productsData[productId];
    let price = product.basePrice;
    let priceLabel = "Base Price";

    // Check for customer-specific price
    if (
      customerId &&
      customerPricesData[customerId] &&
      customerPricesData[customerId][productId]
    ) {
      price = customerPricesData[customerId][productId];
      priceLabel = "Custom Price";
    }

    const priceInput = document.getElementById(`salePrice${index}`);
    priceInput.value = price;
    priceInput.title = priceLabel;
    calculateSaleItemTotal(index);
  }
};

window.removeSaleItem = function (index) {
  const item = document.getElementById("saleItem" + index);
  if (item) {
    item.remove();
    calculateSaleTotalAmount();
  }
};

window.calculateSaleItemTotal = function (index) {
  const qty = parseFloat(document.getElementById(`saleQty${index}`).value) || 0;
  const price =
    parseFloat(document.getElementById(`salePrice${index}`).value) || 0;
  const total = qty * price;
  document.getElementById(`saleTotal${index}`).value = total.toFixed(2);
  calculateSaleTotalAmount();
};

function calculateSaleTotalAmount() {
  let total = 0;
  for (let i = 1; i <= saleItemCount; i++) {
    const itemTotal =
      parseFloat(document.getElementById(`saleTotal${i}`)?.value) || 0;
    total += itemTotal;
  }

  // Update current total
  document.getElementById("saleCurrentTotal").textContent =
    "₹" + total.toFixed(2);

  // Get previous balance
  const customerInput = document.getElementById("saleCustomer");
  const customerId =
    customerInput.getAttribute("data-selected-id") || customerInput.value;
    
  let previousBalance = 0;
  if (customerId && customersData[customerId]) {
    previousBalance = customersData[customerId].creditBalance || 0;
    
    // Logic Fix: If editing THIS specific sale, don't include its own current impact in the displayed "Previous"
    if (editingSaleId && salesData[editingSaleId] && salesData[editingSaleId].customerId === customerId) {
       const originalSale = salesData[editingSaleId];
       const originalImpact = (originalSale.totalAmount || 0) - (originalSale.amountReceived || 0);
       previousBalance = previousBalance - originalImpact;
    }
  }

  // Update previous balance display
  document.getElementById("salePreviousBalance").textContent =
    "₹" + previousBalance.toFixed(2);

  // Calculate grand total = current sale + previous balance
  const grandTotal = total + previousBalance;
  document.getElementById("saleGrandTotal").textContent =
    "₹" + grandTotal.toFixed(2);

  calculateSaleCredit();
}

window.calculateSaleCredit = function () {
  const grandTotalText = document.getElementById("saleGrandTotal").textContent;
  const grandTotal = parseFloat(grandTotalText.replace("₹", "")) || 0;
  const amountPaid =
    parseFloat(document.getElementById("saleAmountReceived").value) || 0;
  const newBalance = Math.max(0, grandTotal - amountPaid);
  document.getElementById("saleCreditAmount").value = newBalance.toFixed(2);
};

window.editSale = async function (saleId) {
  try {
    showLoading("Loading sale data...");

    const saleRef = window.firebaseRef(db, "sales/" + saleId);
    const snapshot = await window.firebaseGet(saleRef);
    const sale = snapshot.val();

    if (!sale) {
      hideLoading();
      showToast("Error", "Sale not found", "danger");
      return;
    }

    // Navigate to sales page
    showPage("sales");

    // Set editing mode
    editingSaleId = saleId;

    // Update form header
    const cardHeader = document.querySelector("#sales-page .card-header h5");
    if (cardHeader)
      cardHeader.textContent = `Edit Sale - ${sale.invoiceNumber}`;

    // Set customer
    const customerInput = document.getElementById("saleCustomer");
    const customer = customersData[sale.customerId];
    if (customer) {
      customerInput.value = customer.businessName;
      customerInput.setAttribute("data-selected-id", sale.customerId);
      
      // We no longer restore stock or balance on the server here.
      // Everything is calculated as a delta during saveSale.
      
      onCustomerSelected(sale.customerId);
    }

    // Set date
    document.getElementById("saleDate").value = sale.date;

    // Clear existing items
    document.getElementById("saleItemsContainer").innerHTML = "";
    saleItemCount = 0;

    // Add sale items
    for (const item of sale.items) {
      addSaleItem();
      const currentIndex = saleItemCount;

      document.getElementById(`saleProduct${currentIndex}`).value =
        item.productId;
      document.getElementById(`saleQty${currentIndex}`).value = item.qty;
      document.getElementById(`salePrice${currentIndex}`).value = item.price;
      calculateSaleItemTotal(currentIndex);
    }

    // Set payment info
    document.getElementById("saleAmountReceived").value =
      sale.amountReceived || 0;

    calculateSaleTotalAmount();

    hideLoading();
    showToast("Info", "Editing sale - changes will be applied on save", "info");
  } catch (error) {
    hideLoading();
    console.error("Error loading sale for edit:", error);
    showToast("Error", "Failed to load sale: " + error.message, "danger");
  }
};

window.saveSale = function () {
  const customerInput = document.getElementById("saleCustomer");
  const customerId =
    customerInput.getAttribute("data-selected-id") || customerInput.value;
  const date = document.getElementById("saleDate").value;
  const amountPaid =
    parseFloat(document.getElementById("saleAmountReceived").value) || 0;
  const newBalance =
    parseFloat(document.getElementById("saleCreditAmount").value) || 0;

  if (!customerId) {
    showToast("Error", "Please select a customer", "danger");
    return;
  }

  // Logic Fix: Capture original sale data early to avoid race conditions and ReferenceErrors
  const originalSale = editingSaleId ? JSON.parse(JSON.stringify(salesData[editingSaleId])) : null;

  // Collect items
  const items = [];
  let totalAmount = 0;

  for (let i = 1; i <= saleItemCount; i++) {
    const productSelect = document.getElementById(`saleProduct${i}`);
    const qtyInput = document.getElementById(`saleQty${i}`);
    const priceInput = document.getElementById(`salePrice${i}`);
    const totalInput = document.getElementById(`saleTotal${i}`);

    if (productSelect && qtyInput && priceInput) {
      const productId = productSelect.value;
      const qty = parseFloat(qtyInput.value);
      const price = parseFloat(priceInput.value);
      const total = parseFloat(totalInput.value);

      if (productId && qty > 0 && price > 0) {
        const product = productsData[productId];

        // Logic Fix: Check stock correctly during edits
        // Available stock = Current Stock + Original Quantity of this item in this sale
        let originalQty = 0;
        if (originalSale) {
            const originalItem = originalSale.items.find(it => it.productId === productId);
            if (originalItem) {
                originalQty = originalItem.qty || 0;
            }
        }

        const availableStock = (product.currentStock || 0) + originalQty;

        if (qty > availableStock) {
          showToast(
            "Error",
            `Insufficient stock for ${product.name}. Available: ${availableStock} ${product.unit}`,
            "danger",
          );
          return;
        }

        const purchasePrice =
          product.lastPurchasePrice || product.basePrice || 0;

        items.push({
          productId,
          productName: product.name,
          qty,
          price,
          salePrice: price,
          purchasePrice: purchasePrice,
          total,
          unit: product.unit,
        });
        totalAmount += total;
      }
    }
  }

  if (items.length === 0) {
    showToast("Error", "Please add at least one item", "danger");
    return;
  }

  const customer = customersData[customerId];
  const invoiceNumber = generateInvoiceNumber();
  
  let previousBalance = customer.creditBalance || 0;
  if (originalSale) {
    // Revert the effect of the original sale on the current balance for calculation
    const originalImpact = (originalSale.totalAmount || 0) - (originalSale.amountReceived || 0);
    previousBalance = previousBalance - originalImpact;
  }

  const currentSaleTotal = totalAmount;
  const grandTotal = currentSaleTotal + previousBalance;

  const saleData = {
    customerId,
    customerName: customer.businessName,
    date,
    items,
    totalAmount: currentSaleTotal,
    previousBalance: previousBalance,
    grandTotal: grandTotal,
    amountReceived: amountPaid,
    newBalance: newBalance,
    invoiceNumber: editingSaleId
      ? salesData[editingSaleId].invoiceNumber
      : invoiceNumber,
    createdAt: editingSaleId ? salesData[editingSaleId].createdAt : Date.now(),
    updatedAt: editingSaleId ? Date.now() : null,
  };

  // Save sale (update if editing, create if new)
  let saleRef, newSaleRef;
  if (editingSaleId) {
    saleRef = window.firebaseRef(db, "sales/" + editingSaleId);
    newSaleRef = { key: editingSaleId };
  } else {
    const salesRef = window.firebaseRef(db, "sales");
    newSaleRef = window.firebasePush(salesRef);
    saleRef = newSaleRef;
  }

  window
    .firebaseSet(saleRef, saleData)
    .then(() => {
      const stockUpdates = {};
      const rootRef = window.firebaseRef(db);

      // Logic Fix: Delta-based stock updates using captured originalSale
      const affectedProductIds = new Set();
      
      if (originalSale) {
        // Restore old stock levels in our temporary calculation
        originalSale.items.forEach(oldItem => {
          if (productsData[oldItem.productId]) {
            productsData[oldItem.productId].currentStock = (productsData[oldItem.productId].currentStock || 0) + oldItem.qty;
            affectedProductIds.add(oldItem.productId);
          }
        });

        // Also handle customer change if necessary
        if (originalSale.customerId !== customerId) {
            const oldCustomer = customersData[originalSale.customerId];
            if (oldCustomer) {
                const oldImpact = (originalSale.totalAmount || 0) - (originalSale.amountReceived || 0);
                const restoredBalance = (oldCustomer.creditBalance || 0) - oldImpact;
                stockUpdates[`customers/${originalSale.customerId}/creditBalance`] = restoredBalance;
            }
        }
      }

      // Deduct new stock levels
      items.forEach((item) => {
        const product = productsData[item.productId];
        const currentStock = product.currentStock || 0;
        const newStock = currentStock - item.qty;
        
        product.currentStock = newStock;
        stockUpdates[`products/${item.productId}/currentStock`] = newStock;
        affectedProductIds.delete(item.productId); // Handled

        // Add stock movement
        const movementsRef = window.firebaseRef(db, "stockMovements");
        const movementRef = window.firebasePush(movementsRef);
        window.firebaseSet(movementRef, {
          productId: item.productId,
          productName: item.productName,
          type: editingSaleId ? "sale_edit" : "sale",
          qty: -item.qty,
          date,
          reference: newSaleRef.key,
          note: (editingSaleId ? "Edited Sale to " : "Sale to ") + customer.businessName,
          createdAt: Date.now(),
        });
      });

      // Handle deleted items (products that were in original sale but not in new sale)
      affectedProductIds.forEach(pid => {
          stockUpdates[`products/${pid}/currentStock`] = productsData[pid].currentStock;
      });

      // Update customer credit balance
      stockUpdates[`customers/${customerId}/creditBalance`] = newBalance;

      // Add credit transaction
      const creditsRef = window.firebaseRef(db, `customerCredits/${customerId}`);
      const creditRef = window.firebasePush(creditsRef);
      window.firebaseSet(creditRef, {
        date,
        type: editingSaleId ? "sale_edit" : "sale",
        amount: currentSaleTotal,
        amountPaid: amountPaid,
        previousBalance: previousBalance,
        grandTotal: grandTotal,
        description: `${editingSaleId ? "Edited Sale" : "Sale"} - Invoice #${saleData.invoiceNumber} (Prev: ₹${previousBalance.toFixed(2)} + Sale: ₹${currentSaleTotal.toFixed(2)} - Paid: ₹${amountPaid.toFixed(2)})`,
        balance: newBalance,
        createdAt: Date.now(),
      });

      return window.firebaseUpdate(rootRef, stockUpdates);
    })
    .then(() => {
      const message = editingSaleId
        ? "Sale updated successfully!"
        : "Sale saved successfully!";
      showToast("Success", message, "success");
      showInvoice(newSaleRef.key);
      resetSaleForm();
    })
    .catch((error) => {
      showToast("Error", "Failed to save sale: " + error.message, "danger");
    });
};

let editingSaleId = null;

window.resetSaleForm = function () {
  editingSaleId = null;
  const customerInput = document.getElementById("saleCustomer");
  customerInput.value = "";
  customerInput.removeAttribute("data-selected-id");
  document.getElementById("saleAmountReceived").value = "0";
  document.getElementById("saleCreditAmount").value = "0";
  document.getElementById("saleItemsContainer").innerHTML = "";
  document.getElementById("saleCurrentTotal").textContent = "₹0.00";
  document.getElementById("salePreviousBalance").textContent = "₹0.00";
  document.getElementById("saleGrandTotal").textContent = "₹0.00";
  document.getElementById("saleBalanceSection").style.display = "none";
  saleItemCount = 0;

  // Reset form header
  const cardHeader = document.querySelector("#sales-page .card-header h5");
  if (cardHeader) cardHeader.textContent = "New Sale";
};

function renderSalesItemsTable() {
  if (!document.getElementById("salesItemsTable")) return;

  if (!window.salesItemsDataTable) {
    window.salesItemsDataTable = window.initServerSideTable("salesItemsTable", "api/sales_items_dt.php");
  } else {
    window.salesItemsDataTable.ajax.reload(null, false);
  }
}

function renderRecentSales() {
  const container = document.getElementById("recentSalesList");
  if (!container) return;

  const sales = Object.entries(salesData)
    .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0))
    .slice(0, 10);

  if (sales.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No sales yet</p></div>';
    return;
  }

  let html = "";
  sales.forEach(([id, sale]) => {
    html += `
            <div class="history-item">
                <div class="d-flex justify-content-between align-items-start">
                    <div style="flex: 1; cursor: pointer;" onclick="showInvoice('${id}')">
                        <strong>${sale.customerName}</strong>
                        <br><small class="text-muted">${sale.date} - ${
                          sale.invoiceNumber
                        }</small>
                    </div>
                    <div class="text-end">
                        <strong>₹${sale.totalAmount.toFixed(2)}</strong>
                        <br>
                        <button class="btn btn-warning btn-sm mt-1" onclick="event.stopPropagation(); editSale('${id}')" title="Edit Sale">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

// ============= SALES DETAILS =============

function renderSalesDetailsTable() {
  const table = document.getElementById("salesDetailsTable");
  if (!table) return;

  const dateFilter = document.getElementById("salesDateFilter").value;
  const statusFilter = document.getElementById("salesStatusFilter").value;

  const apiUrl = `api/sales_details_dt.php?dateFilter=${dateFilter}&statusFilter=${statusFilter}`;

  if (!window.salesDetailsDataTable) {
    window.salesDetailsDataTable = window.initServerSideTable("salesDetailsTable", apiUrl);
    
    // Add custom handling for searching if needed
    document.getElementById("salesSearch").addEventListener("input", debounce((e) => {
      window.salesDetailsDataTable.search(e.target.value).draw();
    }, 300));
    
    document.getElementById("clearSalesSearch").addEventListener("click", () => {
      document.getElementById("salesSearch").value = "";
      window.salesDetailsDataTable.search("").draw();
    });
  } else {
    window.salesDetailsDataTable.ajax.url(apiUrl).load();
  }
}

function calculateSalesDetailsMetrics() {
  let totalRevenue = 0;
  let totalItemsCount = 0;
  let salesCount = 0;

  const salesArr = Object.values(salesData);
  salesCount = salesArr.length;

  salesArr.forEach(sale => {
    totalRevenue += (sale.totalAmount || 0);
    if (sale.items && Array.isArray(sale.items)) {
      sale.items.forEach(item => {
        totalItemsCount += (item.qty || 0);
      });
    }
  });

  const avgSaleValue = salesCount > 0 ? totalRevenue / salesCount : 0;

  document.getElementById("totalSalesCount").textContent = salesCount;
  document.getElementById("totalSalesRevenue").textContent = "₹" + totalRevenue.toFixed(2);
  document.getElementById("totalItemsSold").textContent = totalItemsCount.toFixed(2);
  document.getElementById("avgSaleValue").textContent = "₹" + avgSaleValue.toFixed(2);
}

function initializeSalesDetailsFilters() {
    const dateFilter = document.getElementById("salesDateFilter");
    const statusFilter = document.getElementById("salesStatusFilter");
    
    if (dateFilter && !dateFilter.getAttribute('data-listener')) {
        dateFilter.addEventListener('change', () => renderSalesDetailsTable());
        dateFilter.setAttribute('data-listener', 'true');
    }
    
    if (statusFilter && !statusFilter.getAttribute('data-listener')) {
        statusFilter.addEventListener('change', () => renderSalesDetailsTable());
        statusFilter.setAttribute('data-listener', 'true');
    }
}

function generateInvoiceNumber() {
  const date = new Date();
  const dateStr = date.toISOString().split("T")[0].replace(/-/g, "");
  const count = Object.keys(salesData).length + 1;
  return `INV-${dateStr}-${String(count).padStart(3, "0")}`;
}

window.showInvoice = function (saleId) {
  const saleRef = window.firebaseRef(db, "sales/" + saleId);
  window.firebaseGet(saleRef).then((snapshot) => {
    const sale = snapshot.val();
    if (!sale) return;

    const customer = customersData[sale.customerId];

    // Store for WhatsApp sharing
    window.currentInvoiceSale = sale;
    window.currentInvoiceCustomer = customer;

    let itemsHtml = "";
    sale.items.forEach((item) => {
      itemsHtml += `
                <tr>
                    <td>${item.productName}</td>
                    <td>${item.qty} ${item.unit}</td>
                    <td>₹${item.price.toFixed(2)}</td>
                    <td>₹${item.total.toFixed(2)}</td>
                </tr>
            `;
    });

    const invoiceHtml = `
            <div class="thermal-receipt">
                <div class="thermal-header">
                    <h3>Quality Dairy</h3>
                    <p>Milk & Milk Products</p>
                    <p>PH: +91 9527984687</p>
                </div>
                
                <div class="thermal-dash"></div>
                
                <div style="font-size: 11px;">
                    <div class="d-flex justify-content-between">
                        <span>Invoice:</span>
                        <strong>${sale.invoiceNumber}</strong>
                    </div>
                    <div class="d-flex justify-content-between">
                        <span>Date:</span>
                        <span>${new Date(sale.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, "-")}</span>
                    </div>
                    <div class="thermal-dash"></div>
                    <div>
                        <span>Customer:</span><br>
                        <strong>${customer.businessName}</strong>
                        ${customer.phone ? `<br><span>Ph: ${customer.phone}</span>` : ""}
                    </div>
                </div>

                <div class="thermal-dash"></div>

                <table class="thermal-table">
                    <thead>
                        <tr>
                            <th style="width: 50%">Item</th>
                            <th style="width: 20%; text-align: center;">Qty</th>
                            <th style="width: 30%; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map(item => `
                            <tr>
                                <td>${item.productName}</td>
                                <td style="text-align: center;">${item.qty}</td>
                                <td style="text-align: right;">₹${item.total.toFixed(2)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>

                <div class="thermal-dash"></div>

                <table class="thermal-summary">
                    <tr>
                        <td>Current Sale:</td>
                        <td class="text-end">₹${sale.totalAmount.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td>Prev. Balance:</td>
                        <td class="text-end">₹${(sale.previousBalance || 0).toFixed(2)}</td>
                    </tr>
                    <tr class="thermal-total">
                        <td><strong>Grand Total:</strong></td>
                        <td class="text-end"><strong>₹${(sale.grandTotal || sale.totalAmount).toFixed(2)}</strong></td>
                    </tr>
                    <tr>
                        <td>Amount Paid:</td>
                        <td class="text-end">₹${(sale.amountReceived || 0).toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td><strong>Balance:</strong></td>
                        <td class="text-end"><strong>₹${(sale.newBalance || 0).toFixed(2)}</strong></td>
                    </tr>
                </table>

                <div class="thermal-footer">
                    <div class="thermal-dash"></div>
                    <p>Thank you for your business!</p>
                </div>
            </div>
        `;

    document.getElementById("invoiceContent").innerHTML = invoiceHtml;
    const modal = new bootstrap.Modal(document.getElementById("invoiceModal"));
    modal.show();
  });
};

window.printInvoice = function () {
  window.print();
};

// ============= CREDITS FUNCTIONS =============

function loadCreditsData() {
  renderCustomerCreditsList();
  renderWholesalerCreditsList();
}

function renderCustomerCreditsList() {
  const container = document.getElementById("customerCreditsList");
  if (!container) return;

  const customersWithCredits = Object.entries(customersData)
    .filter(([id, customer]) => (customer.creditBalance || 0) > 0)
    .sort((a, b) => (b[1].creditBalance || 0) - (a[1].creditBalance || 0));

  if (customersWithCredits.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><p>No customer credits</p></div>';
    return;
  }

  let html = "";
  customersWithCredits.forEach(([id, customer]) => {
    const activeClass = selectedCustomerForCredits === id ? "active" : "";
    html += `
            <div class="credit-item ${activeClass}" onclick="selectCustomerForCredits('${id}')">
                <strong>${customer.businessName}</strong>
                <div class="text-danger mt-1">
                    <strong>₹${(customer.creditBalance || 0).toFixed(
                      2,
                    )}</strong>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

window.selectCustomerForCredits = function (customerId) {
  selectedCustomerForCredits = customerId;
  const customer = customersData[customerId];

  document.getElementById("selectedCustomerName").textContent =
    customer.businessName;
  document.getElementById("btnAddCustomerPayment").style.display = "block";

  renderCustomerCreditsList();
  loadCustomerCreditLedger(customerId);
};

function loadCustomerCreditLedger(customerId) {
  const customerCreditsRef = window.firebaseRef(
    db,
    "customerCredits/" + customerId,
  );
  window.firebaseGet(customerCreditsRef).then((snapshot) => {
    const credits = snapshot.val() || {};
    const container = document.getElementById("customerCreditLedger");

    const entries = Object.entries(credits).sort(
      (a, b) => (a[1].createdAt || 0) - (b[1].createdAt || 0),
    );

    if (entries.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><p>No credit transactions</p></div>';
      return;
    }

    let html = "";
    entries.forEach(([id, entry]) => {
      const entryClass = entry.type === "sale" ? "debit" : "credit";
      const icon =
        entry.type === "sale"
          ? "arrow-up-circle text-danger"
          : "arrow-down-circle text-success";

      html += `
                <div class="ledger-entry ${entryClass}">
                    <div>
                        <i class="bi bi-${icon}"></i>
                        <strong>${entry.description}</strong>
                        <br><small class="text-muted">${entry.date}</small>
                    </div>
                    <div class="text-end">
                        <div><strong>₹${entry.amount.toFixed(2)}</strong></div>
                        <small>Balance: ₹${entry.balance.toFixed(2)}</small>
                    </div>
                </div>
            `;
    });

    container.innerHTML = html;
  });
}

function renderWholesalerCreditsList() {
  const container = document.getElementById("wholesalerCreditsList");
  if (!container) return;

  const wholesalersWithCredits = Object.entries(wholesalersData)
    .filter(([id, wholesaler]) => (wholesaler.creditBalance || 0) > 0)
    .sort((a, b) => (b[1].creditBalance || 0) - (a[1].creditBalance || 0));

  if (wholesalersWithCredits.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><p>No wholesaler credits</p></div>';
    return;
  }

  let html = "";
  wholesalersWithCredits.forEach(([id, wholesaler]) => {
    const activeClass = selectedWholesalerForCredits === id ? "active" : "";
    html += `
            <div class="credit-item ${activeClass}" onclick="selectWholesalerForCredits('${id}')">
                <strong>${wholesaler.businessName}</strong>
                <div class="text-danger mt-1">
                    <strong>₹${(wholesaler.creditBalance || 0).toFixed(
                      2,
                    )}</strong>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

window.selectWholesalerForCredits = function (wholesalerId) {
  selectedWholesalerForCredits = wholesalerId;
  const wholesaler = wholesalersData[wholesalerId];

  document.getElementById("selectedWholesalerName").textContent =
    wholesaler.businessName;
  document.getElementById("btnAddWholesalerPayment").style.display = "block";

  renderWholesalerCreditsList();
  loadWholesalerCreditLedger(wholesalerId);
};

function loadWholesalerCreditLedger(wholesalerId) {
  const wholesalerCreditsRef = window.firebaseRef(
    db,
    "wholesalerCredits/" + wholesalerId,
  );
  window.firebaseGet(wholesalerCreditsRef).then((snapshot) => {
    const credits = snapshot.val() || {};
    const container = document.getElementById("wholesalerCreditLedger");

    const entries = Object.entries(credits).sort(
      (a, b) => (a[1].createdAt || 0) - (b[1].createdAt || 0),
    );

    if (entries.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><p>No credit transactions</p></div>';
      return;
    }

    let html = "";
    entries.forEach(([id, entry]) => {
      const entryClass = entry.type === "purchase" ? "debit" : "credit";
      const icon =
        entry.type === "purchase"
          ? "arrow-up-circle text-danger"
          : "arrow-down-circle text-success";

      html += `
                <div class="ledger-entry ${entryClass}">
                    <div>
                        <i class="bi bi-${icon}"></i>
                        <strong>${entry.description}</strong>
                        <br><small class="text-muted">${entry.date}</small>
                    </div>
                    <div class="text-end">
                        <div><strong>₹${entry.amount.toFixed(2)}</strong></div>
                        <small>Balance: ₹${entry.balance.toFixed(2)}</small>
                    </div>
                </div>
            `;
    });

    container.innerHTML = html;
  });
}

window.showAddCustomerPaymentModal = function () {
  if (!selectedCustomerForCredits) return;

  document.getElementById("paymentModalTitle").textContent =
    "Add Customer Payment";
  document.getElementById("paymentType").value = "customer";
  document.getElementById("paymentEntityId").value = selectedCustomerForCredits;
  document.getElementById("paymentAmount").value = "";
  document.getElementById("paymentNote").value = "";

  const modal = new bootstrap.Modal(document.getElementById("paymentModal"));
  modal.show();
};

window.showAddWholesalerPaymentModal = function () {
  if (!selectedWholesalerForCredits) return;

  document.getElementById("paymentModalTitle").textContent =
    "Add Wholesaler Payment";
  document.getElementById("paymentType").value = "wholesaler";
  document.getElementById("paymentEntityId").value =
    selectedWholesalerForCredits;
  document.getElementById("paymentAmount").value = "";
  document.getElementById("paymentNote").value = "";

  const modal = new bootstrap.Modal(document.getElementById("paymentModal"));
  modal.show();
};

window.savePayment = function () {
  const type = document.getElementById("paymentType").value;
  const entityId = document.getElementById("paymentEntityId").value;
  const amount = parseFloat(document.getElementById("paymentAmount").value);
  const date = document.getElementById("paymentDate").value;
  const note = document.getElementById("paymentNote").value.trim();

  if (!amount || amount <= 0) {
    showToast("Error", "Please enter a valid amount", "danger");
    return;
  }

  if (type === "customer") {
    const customer = customersData[entityId];
    const currentCredit = customer.creditBalance || 0;
    
    if (amount > currentCredit) {
      showToast("Error", `Paid amount (₹${amount.toFixed(2)}) cannot be greater than the total credit amount (₹${currentCredit.toFixed(2)}).`, "warning");
      return;
    }

    const newCredit = Math.max(0, currentCredit - amount);

    const creditData = {
      date,
      type: "payment",
      amount: -amount,
      description: `Payment Received${note ? " - " + note : ""}`,
      balance: newCredit,
      createdAt: Date.now(),
    };

    const creditsRef = window.firebaseRef(db, `customerCredits/${entityId}`);
    const creditRef = window.firebasePush(creditsRef);
    window
      .firebaseSet(creditRef, creditData)
      .then(() => {
        const customerBalanceRef = window.firebaseRef(
          db,
          `customers/${entityId}/creditBalance`,
        );
        return window.firebaseSet(customerBalanceRef, newCredit);
      })
      .then(() => {
        showToast("Success", "Payment recorded successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("paymentModal"),
        );
        modal.hide();
        loadCustomerCreditLedger(entityId);

        // ✅ Send WhatsApp Confirmation
        if (customer && customer.phone) {
          let phone = customer.phone.replace(/\D/g, '');
          if (phone.length === 10) phone = '91' + phone;

          const formattedDate = new Date(date || Date.now()).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
          let text = `*Payment Confirmation*\n\n`;
          text += `*Date:* ${formattedDate}\n`;
          text += `*Total Credit:* ₹${currentCredit.toFixed(2)}\n`;
          text += `*Paid Amount:* ₹${amount.toFixed(2)}\n`;
          text += `*Balance Amount:* ₹${newCredit.toFixed(2)}\n\n`;
          if (note) text += `*Note:* ${note}\n\n`;
          text += `Thank you for your payment!`;

          const encodedText = encodeURIComponent(text);
          const whatsappUrl = `https://wa.me/${phone}?text=${encodedText}`;
          setTimeout(() => window.open(whatsappUrl, '_blank'), 500);
        }
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to record payment: " + error.message,
          "danger",
        );
      });
  } else if (type === "wholesaler") {
    const wholesaler = wholesalersData[entityId];
    const currentCredit = wholesaler.creditBalance || 0;

    if (amount > currentCredit) {
      showToast("Error", `Paid amount (₹${amount.toFixed(2)}) cannot be greater than the total credit amount (₹${currentCredit.toFixed(2)}).`, "warning");
      return;
    }

    const newCredit = Math.max(0, currentCredit - amount);

    const creditData = {
      date,
      type: "payment",
      amount: -amount,
      description: `Payment Made${note ? " - " + note : ""}`,
      balance: newCredit,
      createdAt: Date.now(),
    };

    const creditsRef = window.firebaseRef(db, `wholesalerCredits/${entityId}`);
    const creditRef = window.firebasePush(creditsRef);
    window
      .firebaseSet(creditRef, creditData)
      .then(() => {
        const wholesalerBalanceRef = window.firebaseRef(
          db,
          `wholesalers/${entityId}/creditBalance`,
        );
        return window.firebaseSet(wholesalerBalanceRef, newCredit);
      })
      .then(() => {
        showToast("Success", "Payment recorded successfully", "success");
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("paymentModal"),
        );
        modal.hide();
        loadWholesalerCreditLedger(entityId);

        // ✅ Send WhatsApp Confirmation
        if (wholesaler && wholesaler.phone) {
          let phone = wholesaler.phone.replace(/\D/g, '');
          if (phone.length === 10) phone = '91' + phone;

          const formattedDate = new Date(date || Date.now()).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
          let text = `*Payment Confirmation*\n\n`;
          text += `*Date:* ${formattedDate}\n`;
          text += `*Total Credit:* ₹${currentCredit.toFixed(2)}\n`;
          text += `*Paid Amount:* ₹${amount.toFixed(2)}\n`;
          text += `*Balance Amount:* ₹${newCredit.toFixed(2)}\n\n`;
          if (note) text += `*Note:* ${note}\n\n`;
          text += `Thank you for your payment!`;

          const encodedText = encodeURIComponent(text);
          const whatsappUrl = `https://wa.me/${phone}?text=${encodedText}`;
          setTimeout(() => window.open(whatsappUrl, '_blank'), 500);
        }
      })
      .catch((error) => {
        showToast(
          "Error",
          "Failed to record payment: " + error.message,
          "danger",
        );
      });
  }
};

// ============= STOCK FUNCTIONS =============

// ============= STOCK FILTERS =============

let stockFilters = { search: "", level: "" };

function initializeStockFilters() {
  const searchInput = document.getElementById("stockSearch");
  const clearSearchBtn = document.getElementById("clearStockSearch");
  const levelFilter = document.getElementById("stockLevelFilter");
  const clearFiltersBtn = document.getElementById("clearStockFilters");

  if (!searchInput) return;

  searchInput.addEventListener(
    "input",
    debounce((e) => {
      stockFilters.search = e.target.value;
      filterStock();
    }, 300),
  );

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    stockFilters.search = "";
    filterStock();
  });

  levelFilter.addEventListener("change", (e) => {
    stockFilters.level = e.target.value;
    filterStock();
  });

  clearFiltersBtn.addEventListener("click", () => {
    stockFilters = { search: "", level: "" };
    searchInput.value = "";
    levelFilter.value = "";
    filterStock();
  });
}

function filterStock() {
  let filtered = Object.entries(productsData);

  // Search filter
  if (stockFilters.search) {
    const searchLower = stockFilters.search.toLowerCase();
    filtered = filtered.filter(
      ([id, p]) =>
        p.name.toLowerCase().includes(searchLower) ||
        (p.category && p.category.toLowerCase().includes(searchLower)),
    );
  }

  // Stock level filter
  if (stockFilters.level) {
    filtered = filtered.filter(([id, p]) => {
      const stock = p.currentStock || 0;
      const minStock = p.minStock || 0;

      if (stockFilters.level === "critical") return stock === 0;
      if (stockFilters.level === "low") return stock > 0 && stock <= minStock;
      if (stockFilters.level === "good") return stock > minStock;
      return true;
    });
  }

  renderStockTable(Object.fromEntries(filtered));
  updateStockFilterCount(filtered.length, Object.keys(productsData).length);
}

function updateStockFilterCount(filtered, total) {
  const countEl = document.getElementById("stockFilterCount");
  if (!countEl) return;

  if (filtered === total) {
    countEl.textContent = `Showing all ${total} products`;
  } else {
    countEl.textContent = `Showing ${filtered} of ${total} products`;
  }
}

function renderStockTable() {
  const table = document.getElementById("stockTable");
  if (!table) return;

  if (!window.stockDataTable) {
    window.stockDataTable = window.initServerSideTable("stockTable", "api/stock_dt.php");
  } else {
    window.stockDataTable.ajax.reload(null, false);
  }
}

window.showStockAdjustment = function (productId) {
  const product = productsData[productId];
  if (!product) return;

  document.getElementById("adjustmentProductId").value = productId;
  document.getElementById("adjustmentProductName").value = product.name;
  document.getElementById("adjustmentCurrentStock").value = `${
    product.currentStock || 0
  } ${product.unit}`;
  document.getElementById("adjustmentNewStock").value =
    product.currentStock || 0;
  document.getElementById("adjustmentReason").value = "";

  const modal = new bootstrap.Modal(
    document.getElementById("stockAdjustmentModal"),
  );
  modal.show();
};

window.saveStockAdjustment = function () {
  const productId = document.getElementById("adjustmentProductId").value;
  const newStock = parseFloat(
    document.getElementById("adjustmentNewStock").value,
  );
  const reason = document.getElementById("adjustmentReason").value.trim();

  if (isNaN(newStock) || newStock < 0) {
    showToast("Error", "Please enter a valid stock quantity", "danger");
    return;
  }

  const product = productsData[productId];
  const oldStock = product.currentStock || 0;
  const difference = newStock - oldStock;

  const productStockRef = window.firebaseRef(
    db,
    `products/${productId}/currentStock`,
  );
  window
    .firebaseSet(productStockRef, newStock)
    .then(() => {
      // Add stock movement
      const movementsRef = window.firebaseRef(db, "stockMovements");
      const movementRef = window.firebasePush(movementsRef);
      return window.firebaseSet(movementRef, {
        productId,
        productName: product.name,
        type: "adjustment",
        qty: difference,
        date: new Date().toISOString().split("T")[0],
        reference: "manual",
        note: reason || "Manual adjustment",
        createdAt: Date.now(),
      });
    })
    .then(() => {
      showToast("Success", "Stock adjusted successfully", "success");
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("stockAdjustmentModal"),
      );
      modal.hide();
    })
    .catch((error) => {
      showToast("Error", "Failed to adjust stock: " + error.message, "danger");
    });
};

// ============= REPORTS FUNCTIONS =============

window.generateReport = function () {
  const fromDate = document.getElementById("reportFromDate").value;
  const toDate = document.getElementById("reportToDate").value;

  if (!fromDate || !toDate) {
    showToast("Error", "Please select date range", "danger");
    return;
  }

  let totalSalesRevenue = 0;
  let totalCostOfSoldItems = 0;
  const productSales = {};
  
  // Initialize customerSales with ALL customers (including those with 0 profit/sales)
  const customerSales = {};
  Object.values(customersData).forEach(customer => {
    customerSales[customer.businessName] = { 
        revenue: 0, 
        cost: 0, 
        profit: 0 
    };
  });

  // Calculate sales and profit from SOLD items only in date range
  Object.values(salesData).forEach((sale) => {
    if (sale.date >= fromDate && sale.date <= toDate) {
      totalSalesRevenue += sale.totalAmount || 0;

      // Track by customer (Revenue)
      if (customerSales[sale.customerName]) {
        customerSales[sale.customerName].revenue += sale.totalAmount || 0;
      } else {
        // Handle cases where customer might not be in current customersData (deleted?)
        customerSales[sale.customerName] = { revenue: sale.totalAmount || 0, cost: 0, profit: 0 };
      }

      // Track by product and calculate cost of sold items
      sale.items.forEach((item) => {
        // Get purchase price for this item
        const product = productsData[item.productId];
        const purchasePrice =
          item.purchasePrice ||
          (product ? product.lastPurchasePrice : null) ||
          (product ? product.basePrice : 0) ||
          0;
        const itemCost = purchasePrice * item.qty;

        totalCostOfSoldItems += itemCost;
        
        // Add cost to customer for gross profit calculation
        customerSales[sale.customerName].cost += itemCost;
        customerSales[sale.customerName].profit = customerSales[sale.customerName].revenue - customerSales[sale.customerName].cost;

        if (!productSales[item.productName]) {
          productSales[item.productName] = {
            qty: 0,
            amount: 0,
            cost: 0,
            profit: 0,
          };
        }
        productSales[item.productName].qty += item.qty;
        productSales[item.productName].amount += item.total;
        productSales[item.productName].cost += itemCost;
        productSales[item.productName].profit += item.total - itemCost;
      });
    }
  });

  // Calculate actual profit from sold items only
  const grossProfit = totalSalesRevenue - totalCostOfSoldItems;
  const profitMargin =
    totalSalesRevenue > 0 ? (grossProfit / totalSalesRevenue) * 100 : 0;

  document.getElementById("reportTotalSales").textContent =
    "₹" + totalSalesRevenue.toFixed(2);
  document.getElementById("reportTotalPurchase").textContent =
    "₹" + totalCostOfSoldItems.toFixed(2);
  document.getElementById("reportGrossProfit").textContent =
    "₹" + grossProfit.toFixed(2);
  document.getElementById("reportProfitMargin").textContent =
    profitMargin.toFixed(2) + "%";

  // Store report data for export
  window.currentReportData = {
    fromDate,
    toDate,
    totalSalesRevenue,
    totalCostOfSoldItems,
    grossProfit,
    profitMargin,
    productSales,
    customerSales,
  };

  // Render breakdowns
  renderCustomerGrossProfit(customerSales);
  renderSalesBreakdown(customerSales);
  renderTopProducts(productSales);
};

function renderCustomerGrossProfit(customerSales) {
  const tbody = document.getElementById("customerGrossProfitBody");
  if (!tbody) return;

  // Clear existing DataTable instance if it exists
  if ($.fn.DataTable.isDataTable('#customerGrossProfitTable')) {
    $('#customerGrossProfitTable').DataTable().destroy();
  }

  const sorted = Object.entries(customerSales)
    .filter(([_, data]) => data.profit > 0)
    .sort((a, b) => b[1].profit - a[1].profit);

  let html = "";
  sorted.forEach(([customer, data]) => {
    html += `
            <tr>
                <td>${customer}</td>
                <td class="text-end fw-bold">₹${data.profit.toFixed(2)}</td>
            </tr>
        `;
  });

  tbody.innerHTML = html;

  // Re-initialize DataTable for searching/sorting
  $('#customerGrossProfitTable').DataTable({
    pageLength: 25,
    order: [[1, 'desc']],
    language: { search: "_INPUT_", searchPlaceholder: "Search customers..." }
  });
}

function renderSalesBreakdown(customerSales) {
  const tbody = document.getElementById("salesBreakdownBody");
  if (!tbody) return;

  if ($.fn.DataTable.isDataTable('#salesBreakdownTable')) {
    $('#salesBreakdownTable').DataTable().destroy();
  }

  // Filter to show only customers with revenue > 0 for this breakdown, sorted by revenue
  const sorted = Object.entries(customerSales)
    .filter(([_, data]) => data.revenue > 0)
    .sort((a, b) => b[1].revenue - a[1].revenue);

  let html = "";
  sorted.forEach(([customer, data]) => {
    html += `
            <tr>
                <td>${customer}</td>
                <td class="text-end">₹${data.revenue.toFixed(2)}</td>
            </tr>
        `;
  });

  tbody.innerHTML = html;
  
  $('#salesBreakdownTable').DataTable({
    pageLength: 10,
    order: [[1, 'desc']],
    language: { search: "_INPUT_", searchPlaceholder: "Search revenue..." }
  });
}

function renderTopProducts(productSales) {
  const tbody = document.getElementById("topProductsBody");
  if (!tbody) return;

  if ($.fn.DataTable.isDataTable('#topProductsTable')) {
    $('#topProductsTable').DataTable().destroy();
  }

  const sorted = Object.entries(productSales).sort((a, b) => b[1].amount - a[1].amount);

  let html = "";
  sorted.forEach(([product, data]) => {
    html += `
            <tr>
                <td>${product}</td>
                <td>${data.qty.toFixed(2)}</td>
                <td class="text-end">₹${data.amount.toFixed(2)}</td>
                <td class="text-end fw-bold">₹${data.profit.toFixed(2)}</td>
            </tr>
        `;
  });

  tbody.innerHTML = html;

  $('#topProductsTable').DataTable({
    pageLength: 10,
    order: [[2, 'desc']],
    language: { search: "_INPUT_", searchPlaceholder: "Search products..." }
  });
}

window.printGrossProfitReport = function() {
    const fromDate = document.getElementById("reportFromDate").value;
    const toDate = document.getElementById("reportToDate").value;
    const tableHtml = document.getElementById("customerGrossProfitTable").outerHTML;
    
    const printWindow = window.open("", "", "height=600,width=800");
    printWindow.document.write("<html><head><title>Gross Profit Report</title>");
    printWindow.document.write('<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">');
    printWindow.document.write(`<style>
        body { padding: 40px; }
        .print-header { text-align: center; margin-bottom: 30px; }
        .dataTables_filter, .dataTables_length, .dataTables_paginate, .dataTables_info { display: none !important; }
        table { width: 100% !important; border-collapse: collapse; }
        th, td { border: 1px solid #dee2e6; padding: 8px; }
    </style>`);
    printWindow.document.write("</head><body>");
    printWindow.document.write(`
        <div class="print-header">
            <h2>Quality Dairy - Gross Profit Report</h2>
            <h5>Period: ${fromDate} to ${toDate}</h5>
        </div>
    `);
    printWindow.document.write(tableHtml);
    printWindow.document.write("<footer class='mt-5 text-center text-muted' style='font-size: 12px;'>Generated on " + new Date().toLocaleString() + "</footer>");
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    
    // Wait for styles/images to load
    printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
    };
};

// ============= AUTOCOMPLETE FUNCTIONALITY =============

function initializeAutocomplete(
  inputId,
  dataSource,
  formatFunction,
  onSelectCallback,
) {
  const input = document.getElementById(inputId);
  if (!input) return;

  // Replace select with input if it's a select element
  if (input.tagName === "SELECT") {
    const newInput = document.createElement("input");
    newInput.type = "text";
    newInput.id = inputId;
    newInput.className = input.className;
    newInput.placeholder = "Type to search...";
    newInput.setAttribute("autocomplete", "off");
    input.parentNode.replaceChild(newInput, input);
    return initializeAutocomplete(
      inputId,
      dataSource,
      formatFunction,
      onSelectCallback,
    );
  }

  // Create autocomplete dropdown
  const container = document.createElement("div");
  container.className = "autocomplete-container";
  input.parentNode.insertBefore(container, input);
  container.appendChild(input);

  const dropdown = document.createElement("div");
  dropdown.className = "autocomplete-dropdown";
  dropdown.id = inputId + "_dropdown";
  container.appendChild(dropdown);

  let selectedId = "";
  let filteredItems = [];
  let selectedIndex = -1;

  // Input event handler
  input.addEventListener("input", function () {
    const searchTerm = this.value.toLowerCase();
    selectedId = "";

    if (searchTerm.length < 1) {
      dropdown.classList.remove("show");
      return;
    }

    // Filter items
    filteredItems = Object.entries(dataSource)
      .map(([id, item]) => ({ id, ...formatFunction(id, item) }))
      .filter(
        (item) =>
          item.title.toLowerCase().includes(searchTerm) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(searchTerm)),
      )
      .slice(0, 10); // Limit to 10 results

    if (filteredItems.length === 0) {
      dropdown.innerHTML =
        '<div class="autocomplete-item">No results found</div>';
      dropdown.classList.add("show");
      return;
    }

    // Render dropdown
    let html = "";
    filteredItems.forEach((item, index) => {
      html += `
                <div class="autocomplete-item" data-id="${
                  item.id
                }" data-index="${index}">
                    <div class="autocomplete-item-title">${item.title}</div>
                    ${
                      item.subtitle
                        ? `<div class="autocomplete-item-subtitle">${item.subtitle}</div>`
                        : ""
                    }
                </div>
            `;
    });
    dropdown.innerHTML = html;
    dropdown.classList.add("show");
    selectedIndex = -1;

    // Add click handlers
    dropdown.querySelectorAll(".autocomplete-item").forEach((item) => {
      item.addEventListener("click", function () {
        selectItem(this.getAttribute("data-id"));
      });
    });
  });

  // Keyboard navigation
  input.addEventListener("keydown", function (e) {
    if (!dropdown.classList.contains("show")) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, filteredItems.length - 1);
      highlightItem();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      highlightItem();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && filteredItems[selectedIndex]) {
        selectItem(filteredItems[selectedIndex].id);
      }
    } else if (e.key === "Escape") {
      dropdown.classList.remove("show");
    }
  });

  function highlightItem() {
    const items = dropdown.querySelectorAll(".autocomplete-item");
    items.forEach((item, index) => {
      item.classList.toggle("active", index === selectedIndex);
    });
  }

  function selectItem(id) {
    selectedId = id;
    const item = filteredItems.find((i) => i.id === id);
    if (item) {
      input.value = item.title;
      input.setAttribute("data-selected-id", id);
    }
    dropdown.classList.remove("show");

    if (onSelectCallback) {
      onSelectCallback(id);
    }
  }

  // Close dropdown when clicking outside
  document.addEventListener("click", function (e) {
    if (!container.contains(e.target)) {
      dropdown.classList.remove("show");
    }
  });

  // Store instance
  autocompleteInstances[inputId] = {
    getSelectedId: () => input.getAttribute("data-selected-id") || "",
    setSelectedId: (id) => {
      if (dataSource[id]) {
        const formatted = formatFunction(id, dataSource[id]);
        input.value = formatted.title;
        input.setAttribute("data-selected-id", id);
        selectedId = id;
      }
    },
    clear: () => {
      input.value = "";
      input.removeAttribute("data-selected-id");
      selectedId = "";
    },
  };
}

// ============= CSV EXPORT =============

window.exportToCSV = function (type) {
  let data = [];
  let filename = "";
  let headers = [];

  if (type === "products") {
    headers = [
      "Name",
      "Category",
      "Base Price",
      "Unit",
      "Current Stock",
      "Min Stock",
      "Status",
    ];
    data = Object.values(productsData).map((p) => [
      p.name,
      p.category || "",
      p.basePrice,
      p.unit,
      p.currentStock || 0,
      p.minStock || 0,
      p.status,
    ]);
    filename = "products.csv";
  } else if (type === "wholesalers") {
    headers = [
      "Business Name",
      "Contact Person",
      "Phone",
      "Email",
      "Address",
      "Credit Balance",
    ];
    data = Object.values(wholesalersData).map((w) => [
      w.businessName,
      w.contactPerson || "",
      w.phone,
      w.email || "",
      w.address || "",
      (w.creditBalance || 0).toFixed(2),
    ]);
    filename = "wholesalers.csv";
  } else if (type === "customers") {
    headers = [
      "Business Name",
      "Contact Person",
      "Phone",
      "Type",
      "Email",
      "Address",
      "Credit Balance",
    ];
    data = Object.values(customersData).map((c) => [
      c.businessName,
      c.contactPerson || "",
      c.phone,
      c.type || "",
      c.email || "",
      c.address || "",
      (c.creditBalance || 0).toFixed(2),
    ]);
    filename = "customers.csv";
  } else if (type === "stock") {
    headers = [
      "Product",
      "Category",
      "Current Stock",
      "Min Stock",
      "Unit",
      "Status",
      "Value",
    ];
    data = Object.values(productsData).map((p) => {
      const stock = p.currentStock || 0;
      const minStock = p.minStock || 0;
      let status = "Good";
      if (stock === 0) status = "Out of Stock";
      else if (stock <= minStock) status = "Low Stock";

      return [
        p.name,
        p.category || "",
        stock,
        minStock,
        p.unit,
        status,
        (stock * (p.basePrice || 0)).toFixed(2),
      ];
    });
    filename = "stock_report.csv";
  } else if (type === "report") {
    const fromDate = document.getElementById("reportFromDate").value;
    const toDate = document.getElementById("reportToDate").value;

    headers = [
      "Date",
      "Type",
      "Customer/Wholesaler",
      "Amount",
      "Items",
      "Status",
    ];
    const transactions = [];

    // Add sales
    Object.values(salesData).forEach((sale) => {
      if (sale.date >= fromDate && sale.date <= toDate) {
        transactions.push([
          sale.date,
          "Sale",
          sale.customerName,
          sale.totalAmount.toFixed(2),
          sale.items.length,
          sale.amountReceived >= sale.totalAmount ? "Paid" : "Partial/Credit",
        ]);
      }
    });

    // Add purchases
    Object.values(purchasesData).forEach((purchase) => {
      if (purchase.date >= fromDate && purchase.date <= toDate) {
        transactions.push([
          purchase.date,
          "Purchase",
          purchase.wholesalerName,
          purchase.totalAmount.toFixed(2),
          purchase.items.length,
          purchase.amountPaid >= purchase.totalAmount
            ? "Paid"
            : "Partial/Credit",
        ]);
      }
    });

    data = transactions.sort((a, b) => a[0].localeCompare(b[0]));
    filename = `transactions_${fromDate}_to_${toDate}.csv`;
  } else if (type === "sales-details") {
    headers = ["Invoice #", "Date", "Customer", "Total Amount"];
    
    data = Object.values(salesData).sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0)).map(sale => {
        return [
            sale.invoiceNumber,
            sale.date,
            sale.customerName,
            (sale.totalAmount || 0).toFixed(2)
        ];
    });
    filename = "sales_details_report.csv";
  }

  if (data.length === 0) {
    showToast("Info", "No data to export", "info");
    return;
  }

  // Create CSV content
  let csvContent = headers.join(",") + "\n";
  data.forEach((row) => {
    csvContent += row.map((field) => `"${field}"`).join(",") + "\n";
  });

  // Create download link
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast("Success", "Data exported successfully", "success");
};

// ============= QUICK DATE RANGES =============

// Helper to format date as YYYY-MM-DD in local time
function formatDateLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

window.applyQuickDateRange = function (range) {
  const now = new Date();
  // Create a copy to avoid mutation issues
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let fromDate, toDate;

  switch (range) {
    case "today":
      fromDate = toDate = today;
      break;
    case "yesterday":
      fromDate = toDate = new Date(today);
      fromDate.setDate(today.getDate() - 1);
      break;
    case "thisweek":
      // Start of week (Sunday)
      fromDate = new Date(today);
      fromDate.setDate(today.getDate() - today.getDay());
      toDate = new Date(today);
      break;
    case "lastweek":
      // Previous week Sunday to Saturday
      fromDate = new Date(today);
      fromDate.setDate(today.getDate() - today.getDay() - 7);
      toDate = new Date(today);
      toDate.setDate(today.getDate() - today.getDay() - 1);
      break;
    case "thismonth":
      fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
      toDate = new Date(today);
      break;
    case "lastmonth":
      fromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      toDate = new Date(today.getFullYear(), today.getMonth(), 0);
      break;
    default:
      return;
  }

  document.getElementById("reportFromDate").value = formatDateLocal(fromDate);
  document.getElementById("reportToDate").value = formatDateLocal(toDate);
};

// my js code

// Existing print function
window.printInvoice = function () {
  const printContent = document.getElementById("invoiceContent").innerHTML;
  const printWindow = window.open("", "", "height=600,width=800");
  printWindow.document.write("<html><head><title>Invoice</title>");
  printWindow.document.write(
    '<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">',
  );
  printWindow.document.write('<link href="style.css" rel="stylesheet">');
  printWindow.document.write("<style>body{padding:20px;}</style>");
  printWindow.document.write("</head><body>");
  printWindow.document.write(printContent);
  printWindow.document.write("</body></html>");
  printWindow.document.close();
  printWindow.print();
};

// ✅ New: Download Invoice as Image
window.downloadInvoiceImage = function () {
  const invoiceElement = document.querySelector(".thermal-receipt");
  html2canvas(invoiceElement, { scale: 3 }).then((canvas) => {
    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = "invoice.png"; // filename
    link.click();
  });
};

// ✅ New: Share Invoice on WhatsApp
window.shareInvoiceOnWhatsApp = function () {
  const sale = window.currentInvoiceSale;
  const customer = window.currentInvoiceCustomer;

  if (!sale || !customer) {
    if (typeof showToast === 'function') {
      showToast("Error", "No invoice data found to share.", "danger");
    } else {
      alert("No invoice data found to share.");
    }
    return;
  }

  if (!customer.phone) {
    if (typeof showToast === 'function') {
      showToast("Error", "Customer does not have a phone number.", "warning");
    } else {
      alert("Customer does not have a phone number.");
    }
    return;
  }

  // Format phone number (remove +, spaces, add 91 if length is 10)
  let phone = customer.phone.replace(/\D/g, '');
  if (phone.length === 10) {
    phone = '91' + phone;
  }

  // Generate Image from Invoice
  const invoiceElement = document.querySelector(".thermal-receipt");
  
  if (typeof showToast === 'function') {
      showToast("Info", "Generating invoice image...", "info");
  }

  html2canvas(invoiceElement, { scale: 3 }).then((canvas) => {
    canvas.toBlob((blob) => {
        if (!blob) {
            if (typeof showToast === 'function') {
                showToast("Error", "Failed to generate image.", "danger");
            }
            return;
        }

        const formattedDate = new Date(sale.date).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
        const textMsg = `*Date:* ${formattedDate}`;
        const encodedText = encodeURIComponent(textMsg);
        const whatsappUrl = `https://wa.me/${phone}?text=${encodedText}`;

        // Attempt to copy the image to the clipboard
        try {
            const item = new ClipboardItem({ "image/png": blob });
            navigator.clipboard.write([item]).then(() => {
                if (typeof showToast === 'function') {
                    showToast("Success", "Invoice copied! Opening WhatsApp... Please paste (Ctrl+V) the image in the chat.", "success");
                }
                setTimeout(() => window.open(whatsappUrl, '_blank'), 1500);
            }).catch((err) => {
                console.error("Clipboard write failed:", err);
                if (typeof showToast === 'function') {
                    showToast("Warning", "Could not copy image automatically. You may need to use Download Image.", "warning");
                }
                setTimeout(() => window.open(whatsappUrl, '_blank'), 1500);
            });
        } catch (e) {
            console.error("ClipboardItem not supported:", e);
            if (typeof showToast === 'function') {
                showToast("Warning", "Clipboard not supported by browser. Falling back to text only.", "warning");
            }
            setTimeout(() => window.open(whatsappUrl, '_blank'), 1500);
        }
    }, "image/png");
  });
};
