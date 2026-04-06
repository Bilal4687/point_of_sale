</div><!-- End main-content -->

<!-- Modals -->

<!-- Product Modal -->
<div class="modal fade" id="productModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="productModalTitle">Add Product</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="productId">
                <div class="mb-3">
                    <label class="form-label">Product Name *</label>
                    <input type="text" class="form-control" id="productName" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Category</label>
                    <input type="text" class="form-control" id="productCategory" placeholder="e.g., Dairy, Groceries">
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="productDescription" rows="2"></textarea>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Base Price *</label>
                        <input type="number" class="form-control" id="productBasePrice" step="0.01" min="0" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Unit *</label>
                        <select class="form-select" id="productUnit" required>
                            <option value="kg">kg</option>
                            <option value="gram">gram</option>
                            <option value="liter">liter</option>
                            <option value="ml">ml</option>
                            <option value="piece">piece</option>
                            <option value="dozen">dozen</option>
                            <option value="box">box</option>
                            <option value="packet">packet</option>
                        </select>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Minimum Stock Level</label>
                        <input type="number" class="form-control" id="productMinStock" step="0.01" min="0" value="0">
                    </div>
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Initial Stock</label>
                        <input type="number" class="form-control" id="productCurrentStock" step="0.01" min="0"
                            value="0">
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Status</label>
                    <select class="form-select" id="productStatus">
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" onclick="saveProduct()">Save Product</button>
            </div>
        </div>
    </div>
</div>

<!-- Wholesaler Modal -->
<div class="modal fade" id="wholesalerModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="wholesalerModalTitle">Add Wholesaler</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="wholesalerId">
                <div class="mb-3">
                    <label class="form-label">Business Name *</label>
                    <input type="text" class="form-control" id="wholesalerBusinessName" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Contact Person</label>
                    <input type="text" class="form-control" id="wholesalerContactPerson">
                </div>
                <div class="mb-3">
                    <label class="form-label">Phone *</label>
                    <input type="tel" class="form-control" id="wholesalerPhone" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-control" id="wholesalerEmail">
                </div>
                <div class="mb-3">
                    <label class="form-label">Address</label>
                    <textarea class="form-control" id="wholesalerAddress" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" onclick="saveWholesaler()">Save Wholesaler</button>
            </div>
        </div>
    </div>
</div>

<!-- Customer Modal -->
<div class="modal fade" id="customerModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="customerModalTitle">Add Customer</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="customerId">
                <div class="mb-3">
                    <label class="form-label">Business Name *</label>
                    <input type="text" class="form-control" id="customerBusinessName" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Contact Person</label>
                    <input type="text" class="form-control" id="customerContactPerson">
                </div>
                <div class="mb-3">
                    <label class="form-label">Phone *</label>
                    <input type="tel" class="form-control" id="customerPhone" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-control" id="customerEmail">
                </div>
                <div class="mb-3">
                    <label class="form-label">Customer Type</label>
                    <select class="form-select" id="customerType">
                        <option value="Restaurant">Restaurant</option>
                        <option value="Canteen">Canteen</option>
                        <option value="Shop">Shop</option>
                        <option value="Hotel">Hotel</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label">Credit Balance (₹)</label>
                    <input type="number" class="form-control" id="customerCreditBalance" step="0.01" min="0" value="0">
                </div>
                <div class="mb-3">
                    <label class="form-label">Address</label>
                    <textarea class="form-control" id="customerAddress" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" onclick="saveCustomer()">Save Customer</button>
            </div>
        </div>
    </div>
</div>

<!-- Customer Pricing Modal -->
<div class="modal fade" id="customerPricingModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Customer Pricing - <span id="pricingCustomerName"></span></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="pricingCustomerId">
                <div id="customerPricingList"></div>
            </div>
        </div>
    </div>
</div>

<!-- Payment Modal -->
<div class="modal fade" id="paymentModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="paymentModalTitle">Add Payment</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="paymentType">
                <input type="hidden" id="paymentEntityId">
                <div class="mb-3">
                    <label class="form-label">Payment Amount *</label>
                    <input type="number" class="form-control" id="paymentAmount" step="0.01" min="0" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Payment Date</label>
                    <input type="date" class="form-control" id="paymentDate">
                </div>
                <div class="mb-3">
                    <label class="form-label">Note</label>
                    <textarea class="form-control" id="paymentNote" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" onclick="savePayment()">Save Payment</button>
            </div>
        </div>
    </div>
</div>

<!-- Invoice Modal -->
<div class="modal fade" id="invoiceModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Invoice</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="invoiceContent"></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                <button type="button" class="btn btn-primary" onclick="printInvoice()"><i class="bi bi-printer"></i>
                    Print</button>
                <button type="button" class="btn btn-info text-white" onclick="downloadInvoiceImage()">
                    <i class="bi bi-download"></i> Download Image
                </button>
                <button type="button" class="btn btn-success" onclick="shareInvoiceOnWhatsApp()">
                    <i class="bi bi-whatsapp"></i> Share on WhatsApp
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Stock Adjustment Modal -->
<div class="modal fade" id="stockAdjustmentModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Stock Adjustment</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="adjustmentProductId">
                <div class="mb-3">
                    <label class="form-label">Product</label>
                    <input type="text" class="form-control" id="adjustmentProductName" readonly>
                </div>
                <div class="mb-3">
                    <label class="form-label">Current Stock</label>
                    <input type="text" class="form-control" id="adjustmentCurrentStock" readonly>
                </div>
                <div class="mb-3">
                    <label class="form-label">New Stock Quantity *</label>
                    <input type="number" class="form-control" id="adjustmentNewStock" step="0.01" min="0" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Reason</label>
                    <textarea class="form-control" id="adjustmentReason" rows="2"
                        placeholder="e.g., Damaged goods, inventory correction"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary" onclick="saveStockAdjustment()">Save
                    Adjustment</button>
            </div>
        </div>
    </div>
</div>

<!-- Keyboard Shortcuts Modal -->
<div class="modal fade" id="keyboardShortcutsModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Keyboard Shortcuts</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <h6>Navigation</h6>
                <div class="shortcut-list">
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>D</kbd> Dashboard</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>P</kbd> Products</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>W</kbd> Wholesalers</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>C</kbd> Customers</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>B</kbd> Purchase</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>S</kbd> Sales</div>
                    <div class="shortcut-item"><kbd>Alt</kbd> + <kbd>R</kbd> Reports</div>
                </div>
                <h6 class="mt-3">Actions</h6>
                <div class="shortcut-list">
                    <div class="shortcut-item"><kbd>/</kbd> Focus Search</div>
                    <div class="shortcut-item"><kbd>Esc</kbd> Close Modal</div>
                    <div class="shortcut-item"><kbd>?</kbd> Show Shortcuts</div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Toast Notification -->
<div class="toast-container position-fixed top-0 end-0 p-3">
    <div id="toastNotification" class="toast" role="alert">
        <div class="toast-header">
            <strong class="me-auto" id="toastTitle">Notification</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body" id="toastMessage"></div>
    </div>
</div>

<!-- Core JS -->
<script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

<!-- DataTables JS -->
<script src="https://cdn.datatables.net/1.13.7/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.7/js/dataTables.bootstrap5.min.js"></script>

<!-- Select2 JS -->
<script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>

<script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>


<!-- Firebase SDK v10.7.1 - Modular -->
<script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
    import { getDatabase, ref, set, get, push, update, remove, onValue, child } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';
    import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
    import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

    // Firebase Configuration
    // For Firebase JS SDK v7.20.0 and later, measurementId is optional
    const firebaseConfig = {
        apiKey: "AIzaSyDokyTBGND-_WBBvPDi4-qoOTBOaMB6h1g",
        authDomain: "test-e6200.firebaseapp.com",
        projectId: "test-e6200",
        storageBucket: "test-e6200.firebasestorage.app",
        messagingSenderId: "335594501973",
        appId: "1:335594501973:web:f157feb4680bc0c10a21dc",
        measurementId: "G-LSQ8RPJH19"
    };
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);
    const auth = getAuth(app);
    const storageInstance = getStorage(app);

    // Make Firebase functions available globally
    window.firebaseDB = database;
    window.firebaseAuth = auth;
    window.firebaseRef = ref;
    window.firebaseSet = set;
    window.firebaseGet = get;
    window.firebasePush = push;
    window.firebaseUpdate = update;
    window.firebaseRemove = remove;
    window.firebaseOnValue = onValue;
    window.firebaseChild = child;
    window.firebaseAuthLogin = signInWithEmailAndPassword;
    window.firebaseAuthRegister = createUserWithEmailAndPassword;
    window.firebaseAuthLogout = signOut;
    window.firebaseAuthOnStateChange = onAuthStateChanged;
    window.firebaseUpdateProfile = updateProfile;
    window.firebaseStorageInstance = storageInstance;
    window.firebaseStorageRef = storageRef;
    window.firebaseUploadBytes = uploadBytes;
    window.firebaseGetDownloadURL = getDownloadURL;
    window.firebaseInitialized = true;

    console.log('Firebase v10.7.1 initialized successfully!');

    // Trigger app initialization after Firebase is ready
    if (window.initializeApp) {
        window.initializeApp();
    }
</script>

<!-- Custom JS -->
<script src="app.js?v=2"></script>
</body>

</html>