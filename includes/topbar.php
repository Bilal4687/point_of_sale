<!-- Main Content -->
<div class="main-content" id="mainContent">
    <!-- Top Bar -->
    <div class="top-bar">
        <button class="btn-toggle-sidebar" onclick="toggleSidebar()">
            <i class="bi bi-list"></i>
        </button>
        <div class="top-bar-right d-flex align-items-center gap-3">
            <span class="text-muted"><i class="bi bi-calendar3"></i> <span id="currentDate"></span></span>
            <div class="user-profile ms-3 d-flex align-items-center">
                <i class="bi bi-person-circle fs-4 me-2"></i>
                <span id="topbarUserName" class="fw-bold me-3">User</span>
                <button class="btn btn-sm btn-outline-danger" onclick="handleLogout()">
                    <i class="bi bi-box-arrow-right"></i> Logout
                </button>
            </div>
        </div>
    </div>