<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Stock Page -->
<div class="page" id="stock-page">
    <div class="page-header">
        <h2><i class="bi bi-boxes"></i> Stock Management</h2>
        <button class="btn btn-success" onclick="exportToCSV('stock')"><i class="bi bi-file-earmark-spreadsheet"></i>
            Export</button>
    </div>
    <div class="card">
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover" id="stockTable">
                    <thead>
                        <tr>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Current Stock</th>
                            <th>Min Stock</th>
                            <th>Unit</th>
                            <th>Stock Status</th>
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
        if (window.showPage) showPage('stock');
    });
</script>

<?php include 'includes/footer.php'; ?>