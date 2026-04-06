<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Credits Page -->
<div class="page" id="credits-page">
    <div class="page-header">
        <h2><i class="bi bi-credit-card"></i> Credits Management</h2>
    </div>
    <ul class="nav nav-tabs mb-3" role="tablist">
        <li class="nav-item">
            <a class="nav-link active" data-bs-toggle="tab" href="#customerCreditsTab">Customer Credits</a>
        </li>
        <li class="nav-item">
            <a class="nav-link" data-bs-toggle="tab" href="#wholesalerCreditsTab">Wholesaler Credits</a>
        </li>
    </ul>
    <div class="tab-content">
        <div class="tab-pane fade show active" id="customerCreditsTab">
            <div class="row g-3">
                <div class="col-lg-4">
                    <div class="card">
                        <div class="card-header">
                            <h6>Customers with Credits</h6>
                        </div>
                        <div class="card-body p-0">
                            <div id="customerCreditsList" class="credit-list"></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h6 id="selectedCustomerName">Select a customer</h6>
                            <button class="btn btn-sm btn-success" onclick="showAddCustomerPaymentModal()"
                                id="btnAddCustomerPayment" style="display:none;">
                                <i class="bi bi-plus-circle"></i> Add Payment
                            </button>
                        </div>
                        <div class="card-body">
                            <div id="customerCreditLedger" class="ledger-container"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="tab-pane fade" id="wholesalerCreditsTab">
            <div class="row g-3">
                <div class="col-lg-4">
                    <div class="card">
                        <div class="card-header">
                            <h6>Wholesalers with Credits</h6>
                        </div>
                        <div class="card-body p-0">
                            <div id="wholesalerCreditsList" class="credit-list"></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h6 id="selectedWholesalerName">Select a wholesaler</h6>
                            <button class="btn btn-sm btn-success" onclick="showAddWholesalerPaymentModal()"
                                id="btnAddWholesalerPayment" style="display:none;">
                                <i class="bi bi-plus-circle"></i> Add Payment
                            </button>
                        </div>
                        <div class="card-body">
                            <div id="wholesalerCreditLedger" class="ledger-container"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    window.addEventListener('load', function () {
        if (window.showPage) showPage('credits');
    });
</script>

<?php include 'includes/footer.php'; ?>