<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Reports Page -->
<div class="page" id="reports-page">
    <div class="page-header">
        <h2><i class="bi bi-graph-up"></i> Reports &amp; Profit Analysis</h2>
        <button class="btn btn-success" onclick="exportToCSV('report')"><i class="bi bi-file-earmark-spreadsheet"></i>
            Export Report</button>
    </div>
    <div class="card mb-3">
        <div class="card-body">
            <div class="row g-3">
                <div class="col-md-3">
                    <label class="form-label">From Date</label>
                    <input type="date" class="form-control" id="reportFromDate">
                </div>
                <div class="col-md-3">
                    <label class="form-label">To Date</label>
                    <input type="date" class="form-control" id="reportToDate">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Quick Select</label>
                    <select class="form-select" id="reportQuickSelect" onchange="applyQuickDateRange(this.value)">
                        <option value="">Custom Range</option>
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="thisweek">This Week</option>
                        <option value="lastweek">Last Week</option>
                        <option value="thismonth">This Month</option>
                        <option value="lastmonth">Last Month</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">&nbsp;</label>
                    <button class="btn btn-primary w-100" onclick="generateReport()"><i class="bi bi-search"></i>
                        Generate Report</button>
                </div>
            </div>
        </div>
    </div>

    <div class="row g-3 mb-4">
        <div class="col-md-3">
            <div class="metric-card card-primary">
                <div class="metric-content">
                    <h6>Total Sales</h6>
                    <h3 id="reportTotalSales">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="metric-card card-warning">
                <div class="metric-content">
                    <h6>Cost of Sold Items</h6>
                    <h3 id="reportTotalPurchase">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="metric-card card-success">
                <div class="metric-content">
                    <h6>Gross Profit</h6>
                    <h3 id="reportGrossProfit">₹0</h3>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="metric-card card-info">
                <div class="metric-content">
                    <h6>Profit Margin</h6>
                    <h3 id="reportProfitMargin">0%</h3>
                </div>
            </div>
        </div>
    </div>

    <div class="row g-3">
        <div class="col-12">
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5>Individual Gross Profit</h5>
                    <button class="btn btn-sm btn-outline-primary" onclick="printGrossProfitReport()">
                        <i class="bi bi-printer"></i> Print Gross Profit
                    </button>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table id="customerGrossProfitTable" class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Business Name</th>
                                    <th class="text-end">Gross Profit</th>
                                </tr>
                            </thead>
                            <tbody id="customerGrossProfitBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-6">
            <div class="card">
                <div class="card-header">
                    <h5>Sales Revenue Breakdown</h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table id="salesBreakdownTable" class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th class="text-end">Revenue</th>
                                </tr>
                            </thead>
                            <tbody id="salesBreakdownBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-6">
            <div class="card">
                <div class="card-header">
                    <h5>Product Performance</h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table id="topProductsTable" class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Qty Sold</th>
                                    <th class="text-end">Revenue</th>
                                    <th class="text-end">Profit</th>
                                </tr>
                            </thead>
                            <tbody id="topProductsBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    window.addEventListener('load', function () {
        if (window.showPage) showPage('reports');
    });
</script>

<?php include 'includes/footer.php'; ?>