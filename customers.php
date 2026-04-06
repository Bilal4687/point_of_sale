<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Customers Page -->
<div class="page" id="customers-page">
    <div class="page-header">
        <h2><i class="bi bi-people"></i> Customers</h2>
        <div class="d-flex gap-2">
            <button class="btn btn-success" onclick="exportToCSV('customers')"><i
                    class="bi bi-file-earmark-spreadsheet"></i> Export</button>
            <button class="btn btn-primary" onclick="showAddCustomerModal()"><i class="bi bi-plus-circle"></i>
                Add Customer</button>
        </div>
    </div>
    <div class="card">
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover" id="customersTable">
                    <thead>
                        <tr>
                            <th>Business Name</th>
                            <th>Contact Person</th>
                            <th>Phone</th>
                            <th>Type</th>
                            <th>Credit Balance</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<script>
    window.addEventListener('load', function () {
        if (window.showPage) showPage('customers');
    });
</script>

<?php include 'includes/footer.php'; ?>