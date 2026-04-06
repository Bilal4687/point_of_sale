<?php include 'includes/header.php'; ?>

<div class="auth-wrapper">
    <div class="auth-card">
        <div class="auth-header">
            <i class="bi bi-person-plus text-primary mb-3" style="font-size: 3rem;"></i>
            <h3>Join Us</h3>
            <p class="text-muted">Create your <span class="dynamic-business-name">Quality Dairy</span> account</p>
        </div>
        
        <form id="registerForm" onsubmit="handleRegisterSubmit(event)">
            <div class="mb-3">
                <label class="form-label">Business Name</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-shop"></i></span>
                    <input type="text" class="form-control" id="regBusinessName" placeholder="e.g., My Shop" required>
                </div>
            </div>
            
            <div class="mb-3">
                <label class="form-label">Email Address</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                    <input type="email" class="form-control" id="regEmail" placeholder="name@example.com" required>
                </div>
            </div>
            
            <div class="mb-3">
                <label class="form-label">Password</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-lock"></i></span>
                    <input type="password" class="form-control" id="regPassword" placeholder="Minimum 6 characters" required minlength="6">
                </div>
            </div>
            
            <div class="mb-4">
                <label class="form-label">Confirm Password</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-lock-fill"></i></span>
                    <input type="password" class="form-control" id="regConfirmPassword" placeholder="Repeat password" required>
                </div>
            </div>
            
            <button type="submit" class="btn btn-primary w-100 btn-lg mb-3">
                <span id="regBtnText">Create Account</span>
                <span id="regBtnSpinner" class="spinner-border spinner-border-sm d-none"></span>
            </button>
            
            <div class="text-center">
                <p class="mb-0 text-muted">Already have an account? <a href="login.php" class="text-primary fw-bold">Login here</a></p>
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
        margin-bottom: 25px;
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
    function handleRegisterSubmit(e) {
        e.preventDefault();
        const businessName = document.getElementById('regBusinessName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        const btnText = document.getElementById('regBtnText');
        const btnSpinner = document.getElementById('regBtnSpinner');
        
        btnText.classList.add('d-none');
        btnSpinner.classList.remove('d-none');
        
        handleRegister(email, password, businessName).finally(() => {
            btnText.classList.remove('d-none');
            btnSpinner.classList.add('d-none');
        });
    }
    
    // Add auth-page class to body
    document.body.classList.add('auth-page');
</script>

<?php include 'includes/footer.php'; ?>
