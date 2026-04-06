<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Sales Details Page -->
<div class="page" id="sales-details-page">
    <div class="page-header">
        <h2><i class="bi bi-receipt-cutoff"></i> Sales Details</h2>
        <button class="btn btn-success" onclick="exportToCSV('sales-details')">
            <i class="bi bi-file-earmark-spreadsheet"></i> Export Sales Data
        </button>
    </div>

    <!-- Summary Cards -->
    <div class="row g-3 mb-4">
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-primary">
                <h6>Total Sales Count</h6>
                <h3 id="totalSalesCount">0</h3>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-success">
                <h6>Total Revenue</h6>
                <h3 id="totalSalesRevenue">₹0.00</h3>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-info">
                <h6>Total Items Sold</h6>
                <h3 id="totalItemsSold">0</h3>
            </div>
        </div>
        <div class="col-md-3 col-sm-6">
            <div class="metric-card card-warning">
                <h6>Avg Sale Value</h6>
                <h3 id="avgSaleValue">₹0.00</h3>
            </div>
        </div>
    </div>

    <div class="card">
        <div class="card-body">
            <!-- Filters -->
            <div class="filters-section mb-4">
                <div class="row g-3">
                    <div class="col-md-4">
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-search"></i></span>
                            <input type="text" class="form-control" id="salesSearch" placeholder="Search sales...">
                            <button class="btn btn-outline-secondary" type="button" id="clearSalesSearch">
                                <i class="bi bi-x-lg"></i>
                            </button>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <select class="form-select" id="salesDateFilter">
                            <option value="">All Dates</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <select class="form-select" id="salesStatusFilter">
                            <option value="">All Status</option>
                            <option value="completed">Completed</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </div>
            </div>

            <!-- Table -->
            <div class="table-responsive">
                <table class="table table-striped table-hover" id="salesDetailsTable" style="width:100%">
                    <thead>
                        <tr>
                            <th>Invoice Number</th>
                            <th>Sale Date</th>
                            <th>Customer Name</th>
                            <th>Total Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- DataTables will populate this -->
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<script>
    window.addEventListener('load', function () {
        // Initialize once everything is loaded
        if (window.renderSalesDetailsTable) {
            renderSalesDetailsTable();
            calculateSalesDetailsMetrics();
            initializeSalesDetailsFilters();
        }
    });
</script>

<?php include 'includes/footer.php'; ?>