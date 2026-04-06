<?php include 'includes/header.php'; ?>

<div class="auth-wrapper">
    <div class="auth-card">
        <div class="auth-header">
            <i class="bi bi-shop text-primary mb-3" style="font-size: 3rem;"></i>
            <h3>Welcome Back</h3>
            <p class="text-muted">Login to your account</p>
        </div>
        
        <form id="loginForm" onsubmit="handleLoginSubmit(event)">
            <div class="mb-4">
                <label class="form-label">Email Address</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                    <input type="email" class="form-control" id="loginEmail" placeholder="name@example.com" required>
                </div>
            </div>
            
            <div class="mb-4">
                <label class="form-label">Password</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-lock"></i></span>
                    <input type="password" class="form-control" id="loginPassword" placeholder="Enter password" required>
                </div>
            </div>
            
            <button type="submit" class="btn btn-primary w-100 btn-lg mb-3">
                <span id="loginBtnText">Login</span>
                <span id="loginBtnSpinner" class="spinner-border spinner-border-sm d-none"></span>
            </button>
            
            <div class="text-center">
                <p class="mb-0 text-muted">Don't have an account? <a href="register.php" class="text-primary fw-bold">Register here</a></p>
            </div>
        </form>
    </div>
</div>

<style>
    body {
        background: linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%);
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .auth-wrapper {
        padding: 20px;
        width: 100%;
        max-width: 450px;
    }
    
    .auth-card {
        background: rgba(255, 255, 255, 0.8);
        backdrop-filter: blur(10px);
        padding: 40px;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    .auth-header {
        text-align: center;
        margin-bottom: 30px;
    }
    
    .input-group-text {
        background-color: transparent;
        border-right: none;
        color: #627d98;
    }
    
    .form-control {
        border-left: none;
        padding-left: 10px;
    }
    
    .form-control:focus {
        border-color: #dee2e6;
        box-shadow: none;
    }
    
    .btn-primary {
        background-color: #243b53;
        border: none;
        padding: 12px;
        border-radius: 10px;
        transition: all 0.3s ease;
    }
    
    .btn-primary:hover {
        background-color: #102a43;
        transform: translateY(-2px);
    }
    
    .sidebar { display: none !important; }
    .topbar { display: none !important; }
    .main-content { margin-left: 0 !important; padding: 0 !important; }
</style>

<script src="auth.js"></script>
<script>
    function handleLoginSubmit(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        const btnText = document.getElementById('loginBtnText');
        const btnSpinner = document.getElementById('loginBtnSpinner');
        
        btnText.classList.add('d-none');
        btnSpinner.classList.remove('d-none');
        
        handleLogin(email, password).finally(() => {
            btnText.classList.remove('d-none');
            btnSpinner.classList.add('d-none');
        });
    }

    // Add auth-page class to body
    document.body.classList.add('auth-page');

    // Check if already logged in
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (window.firebaseAuth && window.firebaseAuth.currentUser) {
                window.location.href = 'index.php';
            }
        }, 1000);
    });
</script>

<?php include 'includes/footer.php'; ?>
