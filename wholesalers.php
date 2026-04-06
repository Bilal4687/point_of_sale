<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Wholesalers Page -->
<div class="page" id="wholesalers-page">
    <div class="page-header">
        <h2><i class="bi bi-truck"></i> Wholesalers</h2>
        <div class="d-flex gap-2">
            <button class="btn btn-success" onclick="exportToCSV('wholesalers')"><i
                    class="bi bi-file-earmark-spreadsheet"></i> Export</button>
            <button class="btn btn-primary" onclick="showAddWholesalerModal()"><i class="bi bi-plus-circle"></i>
                Add Wholesaler</button>
        </div>
    </div>
    <div class="card">
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover" id="wholesalersTable">
                    <thead>
                        <tr>
                            <th>Business Name</th>
                            <th>Contact Person</th>
                            <th>Phone</th>
                            <th>Address</th>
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
        if (window.showPage) showPage('wholesalers');
    });
</script>

<?php include 'includes/footer.php'; ?>