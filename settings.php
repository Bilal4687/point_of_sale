<?php include 'includes/header.php'; ?>
<?php include 'includes/sidebar.php'; ?>
<?php include 'includes/topbar.php'; ?>

<!-- Settings Page -->
<div class="page" id="settings-page">
    <div class="page-header">
        <h2><i class="bi bi-gear"></i> Application Settings</h2>
        <button class="btn btn-primary" onclick="saveAppSettings()"><i class="bi bi-save"></i> Save All Settings</button>
    </div>

    <div class="row g-4">
        <!-- Sidebar Navigation for Settings -->
        <div class="col-md-3">
            <div class="card h-100">
                <div class="list-group list-group-flush" id="settingsTabs" role="tablist">
                    <a class="list-group-item list-group-item-action active" id="general-tab" data-bs-toggle="list" href="#general" role="tab">
                        <i class="bi bi-building me-2"></i> General (Branding)
                    </a>
                    <a class="list-group-item list-group-item-action" id="appearance-tab" data-bs-toggle="list" href="#appearance" role="tab">
                        <i class="bi bi-palette me-2"></i> Appearance (Colors)
                    </a>
                    <a class="list-group-item list-group-item-action" id="labels-tab" data-bs-toggle="list" href="#labels" role="tab">
                        <i class="bi bi-type me-2"></i> Custom Labels
                    </a>
                    <a class="list-group-item list-group-item-action" id="placeholders-tab" data-bs-toggle="list" href="#placeholders" role="tab">
                        <i class="bi bi-input-cursor-text me-2"></i> Custom Placeholders
                    </a>
                </div>
            </div>
        </div>

        <!-- Settings Content -->
        <div class="col-md-9">
            <div class="card h-100">
                <div class="card-body">
                    <div class="tab-content" id="nav-tabContent">
                        <!-- General Settings -->
                        <div class="tab-pane fade show active" id="general" role="tabpanel">
                            <h5>General Branding</h5>
                            <p class="text-muted mb-4">Update your business identity across the application.</p>
                            <div class="mb-3">
                                <label class="form-label">Business Name</label>
                                <input type="text" class="form-control" id="settingsBusinessName" placeholder="e.g., My Quality Dairy">
                            </div>
                        </div>

                        <!-- Appearance Settings -->
                        <div class="tab-pane fade" id="appearance" role="tabpanel">
                            <h5>Appearance & Colors</h5>
                            <p class="text-muted mb-4">Choose your brand colors. Changes apply instantly after saving.</p>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label class="form-label">Primary Color</label>
                                    <div class="d-flex gap-2">
                                        <input type="color" class="form-control form-control-color" id="settingsPrimaryColor" value="#1e40af">
                                        <input type="text" class="form-control" id="settingsPrimaryColorHex" value="#1e40af" oninput="syncColorInput('settingsPrimaryColor', this.value)">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Secondary Color</label>
                                    <div class="d-flex gap-2">
                                        <input type="color" class="form-control form-control-color" id="settingsSecondaryColor" value="#06b6d4">
                                        <input type="text" class="form-control" id="settingsSecondaryColorHex" value="#06b6d4" oninput="syncColorInput('settingsSecondaryColor', this.value)">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Custom Labels -->
                        <div class="tab-pane fade" id="labels" role="tabpanel">
                            <h5>Custom Labels</h5>
                            <p class="text-muted mb-4">Change application text to match your terminology.</p>
                            <div class="table-responsive">
                                <table class="table table-sm table-hover align-middle">
                                    <thead class="table-light">
                                        <tr>
                                            <th>Original Label</th>
                                            <th>Custom Translation</th>
                                        </tr>
                                    </thead>
                                    <tbody id="customLabelsTableBody">
                                        <!-- Will be populated by JS -->
                                    </tbody>
                                </table>
                            </div>
                            <button class="btn btn-sm btn-outline-success mt-2" onclick="addLabelRow()">
                                <i class="bi bi-plus"></i> Add Custom Label
                            </button>
                        </div>

                        <!-- Custom Placeholders -->
                        <div class="tab-pane fade" id="placeholders" role="tabpanel">
                            <h5>Custom Placeholders</h5>
                            <p class="text-muted mb-4">Customize the tooltip text inside input fields.</p>
                            <div class="table-responsive">
                                <table class="table table-sm table-hover align-middle">
                                    <thead class="table-light">
                                        <tr>
                                            <th>Original Placeholder</th>
                                            <th>Custom Placeholder</th>
                                        </tr>
                                    </thead>
                                    <tbody id="customPlaceholdersTableBody">
                                        <!-- Will be populated by JS -->
                                    </tbody>
                                </table>
                            </div>
                            <button class="btn btn-sm btn-outline-success mt-2" onclick="addPlaceholderRow()">
                                <i class="bi bi-plus"></i> Add Custom Placeholder
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    // Theme Settings Logic
    function syncColorInput(inputId, hexValue) {
        document.getElementById(inputId).value = hexValue;
    }

    document.getElementById('settingsPrimaryColor').addEventListener('input', function() {
        document.getElementById('settingsPrimaryColorHex').value = this.value;
    });

    document.getElementById('settingsSecondaryColor').addEventListener('input', function() {
        document.getElementById('settingsSecondaryColorHex').value = this.value;
    });

    function addLabelRow(original = '', custom = '') {
        const tbody = document.getElementById('customLabelsTableBody');
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="form-control form-control-sm original-label" value="${original}" placeholder="e.g., Dashboard"></td>
            <td><input type="text" class="form-control form-control-sm custom-label" value="${custom}" placeholder="e.g., My Home"></td>
            <td class="text-end"><button class="btn btn-sm btn-link text-danger" onclick="this.closest('tr').remove()"><i class="bi bi-trash"></i></button></td>
        `;
        tbody.appendChild(row);
    }

    function addPlaceholderRow(original = '', custom = '') {
        const tbody = document.getElementById('customPlaceholdersTableBody');
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="form-control form-control-sm original-placeholder" value="${original}" placeholder="e.g., Search..."></td>
            <td><input type="text" class="form-control form-control-sm custom-placeholder" value="${custom}" placeholder="e.g., Find something..."></td>
            <td class="text-end"><button class="btn btn-sm btn-link text-danger" onclick="this.closest('tr').remove()"><i class="bi bi-trash"></i></button></td>
        `;
        tbody.appendChild(row);
    }

    window.addEventListener('load', function () {
        if (window.showPage) showPage('settings');
        // Initial rows if empty
        setTimeout(() => {
            if (document.getElementById('customLabelsTableBody').children.length === 0) {
                addLabelRow();
            }
            if (document.getElementById('customPlaceholdersTableBody').children.length === 0) {
                addPlaceholderRow();
            }
        }, 1000);
    });
</script>

<?php include 'includes/footer.php'; ?>
