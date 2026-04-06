<?php
$current_page = basename($_SERVER['PHP_SELF']);
if ($current_page == '' || $current_page == 'dairy2')
    $current_page = 'index.php';
?>
<!-- Sidebar -->
<div class="sidebar" id="sidebar">
    <div class="sidebar-header">
        <h4 style="color: white; display: flex; justify-content: center; align-items: center;"><i class="bi bi-shop"
                style="margin-right: 10px;"></i><span id="sidebarBusinessName">Quality Dairy</span></h4>
        <button class="btn-close-sidebar d-lg-none" onclick="toggleSidebar()">
            <i class="bi bi-x-lg"></i>
        </button>
    </div>
    <ul class="sidebar-menu">
        <li><a href="index.php"
                class="<?php echo ($current_page == 'index.php' || $current_page == '') ? 'active' : ''; ?>"
                data-page="dashboard">
                <i class="bi bi-speedometer2"></i> Dashboard
            </a></li>
        <li><a href="products.php" class="<?php echo $current_page == 'products.php' ? 'active' : ''; ?>"
                data-page="products">
                <i class="bi bi-box-seam"></i> Products
            </a></li>
        <li><a href="wholesalers.php" class="<?php echo $current_page == 'wholesalers.php' ? 'active' : ''; ?>"
                data-page="wholesalers">
                <i class="bi bi-truck"></i> Wholesalers
            </a></li>
        <li><a href="customers.php" class="<?php echo $current_page == 'customers.php' ? 'active' : ''; ?>"
                data-page="customers">
                <i class="bi bi-people"></i> Customers
            </a></li>
        <li><a href="purchase.php" class="<?php echo $current_page == 'purchase.php' ? 'active' : ''; ?>"
                data-page="purchase">
                <i class="bi bi-cart-plus"></i> Purchase
            </a></li>
        <li><a href="sales.php" class="<?php echo $current_page == 'sales.php' ? 'active' : ''; ?>" data-page="sales">
                <i class="bi bi-bag-check"></i> Sales
            </a></li>
        <li><a href="credits.php" class="<?php echo $current_page == 'credits.php' ? 'active' : ''; ?>"
                data-page="credits">
                <i class="bi bi-credit-card"></i> Credits
            </a></li>
        <li><a href="stock.php" class="<?php echo $current_page == 'stock.php' ? 'active' : ''; ?>" data-page="stock">
                <i class="bi bi-boxes"></i> Stock
            </a></li>
        <li><a href="reports.php" class="<?php echo $current_page == 'reports.php' ? 'active' : ''; ?>"
                data-page="reports">
                <i class="bi bi-graph-up"></i> Reports
            </a></li>
        <li><a href="sales_details.php" class="<?php echo $current_page == 'sales_details.php' ? 'active' : ''; ?>"
                data-page="sales-details">
                <i class="bi bi-receipt-cutoff"></i> Sales Details
            </a></li>
        <li id="sidebarSettingsListItem" style="display: none;"><a href="settings.php"
                class="<?php echo $current_page == 'settings.php' ? 'active' : ''; ?>" data-page="settings">
                <i class="bi bi-gear"></i> Settings
            </a></li>
    </ul>
</div>