<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Dashboard Page -->
<div class="page" id="dashboard-page">
    <div class="page-header">
        <h2><i class="bi bi-speedometer2"></i> Dashboard</h2>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions mb-4">
        <a href="sales.php" class="btn btn-primary"><i class="bi bi-bag-check"></i> New Sale</a>
        <a href="purchase.php" class="btn btn-success"><i class="bi bi-cart-plus"></i> New Purchase</a>
        <a href="credits.php" class="btn btn-info"><i class="bi bi-credit-card"></i> Manage Credits</a>
        <button class="btn btn-secondary" onclick="showKeyboardShortcuts()"><i class="bi bi-keyboard"></i> Shortcuts
            (?)</button>
    </div>

    <!-- Metrics Cards -->
    <div class="row g-3 mb-4">
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-primary">
                <div class="metric-icon"><i class="bi bi-cash-stack"></i></div>
                <div class="metric-content">
                    <h6>Today's Sales</h6>
                    <h3 id="todaySales">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-success">
                <div class="metric-icon"><i class="bi bi-graph-up-arrow"></i></div>
                <div class="metric-content">
                    <h6>Today's Profit</h6>
                    <h3 id="todayProfit">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-warning">
                <div class="metric-icon"><i class="bi bi-boxes"></i></div>
                <div class="metric-content">
                    <h6>Inventory Value</h6>
                    <h3 id="inventoryValue">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-danger">
                <div class="metric-icon"><i class="bi bi-exclamation-triangle"></i></div>
                <div class="metric-content">
                    <h6>Customer Credits</h6>
                    <h3 id="totalCustomerCredits">₹0</h3>
                </div>
            </div>
        </div>
    </div>

    <div class="row g-3">
        <div class="col-lg-6">
            <div class="card">
                <div class="card-header">
                    <h5><i class="bi bi-clock-history"></i> Recent Transactions</h5>
                </div>
                <div class="card-body">
                    <div id="recentTransactions" class="transaction-list"></div>
                </div>
            </div>
        </div>
        <div class="col-lg-6">
            <div class="card">
                <div class="card-header">
                    <h5><i class="bi bi-exclamation-circle"></i> Low Stock Alerts</h5>
                </div>
                <div class="card-body">
                    <div id="lowStockAlerts" class="alert-list"></div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    // Initialize page-specific logic
    window.addEventListener('load', function () {
        if (window.showPage) {
            showPage('dashboard');
        }
    });
</script>

<?php include 'includes/footer.php'; ?>