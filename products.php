<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Products Page -->
<div class="page" id="products-page">
    <div class="page-header">
        <h2><i class="bi bi-box-seam"></i> Products</h2>
        <button class="btn btn-primary" onclick="showAddProductModal()"><i class="bi bi-plus-circle"></i> Add
            Product</button>
    </div>
    <div class="card">
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover" id="productsTable">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Base Price</th>
                            <th>Unit</th>
                            <th>Status</th>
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
        if (window.showPage) showPage('products');
    });
</script>

<?php include 'includes/footer.php'; ?>