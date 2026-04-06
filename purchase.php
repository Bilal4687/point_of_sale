<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Purchase Page -->
<div class="page" id="purchase-page">
    <div class="page-header">
        <h2><i class="bi bi-cart-plus"></i> Purchase</h2>
    </div>
    <div class="row g-3">
        <div class="col-lg-8">
            <div class="card">
                <div class="card-header">
                    <h5>New Purchase</h5>
                </div>
                <div class="card-body">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Select Wholesaler *</label>
                            <select class="form-select" id="purchaseWholesaler" required>
                                <option value="">Choose...</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Purchase Date</label>
                            <input type="date" class="form-control" id="purchaseDate">
                        </div>
                    </div>
                    <hr>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h6>Purchase Items</h6>
                    </div>
                    <div id="purchaseItemsContainer"></div>
                    <div class="mt-2">
                        <button class="btn btn-sm btn-success" onclick="addPurchaseItem()"><i class="bi bi-plus"></i>
                            Add Item</button>
                    </div>
                    <hr>
                    <div id="purchaseBalanceSection" style="display:none;">
                        <div class="card mb-3" style="background-color: #f8f9fa; border: 1px solid #dee2e6;">
                            <div class="card-body">
                                <div class="row mb-2">
                                    <div class="col-6"><strong>Total Amount (Current Purchase):</strong></div>
                                    <div class="col-6 text-end">
                                        <h5 id="purchaseCurrentTotal">₹0.00</h5>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-6"><strong>Previous Balance:</strong></div>
                                    <div class="col-6 text-end">
                                        <h5 class="text-danger" id="purchasePreviousBalance">₹0.00</h5>
                                    </div>
                                </div>
                                <hr>
                                <div class="row mb-3">
                                    <div class="col-6"><strong>Grand Total:</strong></div>
                                    <div class="col-6 text-end">
                                        <h4 class="text-primary" id="purchaseGrandTotal">₹0.00</h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Hidden element for backward compatibility if needed -->
                    <span id="purchaseTotalAmount" style="display:none;">₹0.00</span>
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <label class="form-label">Amount Paid</label>
                            <input type="number" class="form-control" id="purchaseAmountPaid" value="0" min="0"
                                step="0.01" oninput="calculatePurchaseCredit()">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">New Balance</label>
                            <input type="number" class="form-control" id="purchaseCreditAmount" value="0" readonly>
                        </div>
                    </div>
                    <div class="mt-4">
                        <button class="btn btn-primary btn-lg" onclick="savePurchase()"><i class="bi bi-save"></i> Save
                            Purchase</button>
                        <button class="btn btn-secondary btn-lg" onclick="resetPurchaseForm()"><i
                                class="bi bi-arrow-counterclockwise"></i> Reset</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-4">
            <div class="card">
                <div class="card-header">
                    <h5>Recent Purchases</h5>
                </div>
                <div class="card-body">
                    <div id="recentPurchasesList" class="history-list"></div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    window.addEventListener('load', function () {
        if (window.showPage) showPage('purchase');
    });
</script>

<?php include 'includes/footer.php'; ?>