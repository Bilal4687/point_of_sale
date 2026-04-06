// User Authentication Logic for Quality Dairy

// ============= EARLY SETTINGS APPLY (Sync) =============
(function() {
    const cached = localStorage.getItem('app_settings');
    if (cached) {
        try {
            const settings = JSON.parse(cached);
            if (settings.businessName) {
                document.title = settings.businessName + " - Management System";
                // Update dynamic spans after DOM load
                window.addEventListener('DOMContentLoaded', () => {
                    document.querySelectorAll('.dynamic-business-name').forEach(el => {
                        el.textContent = settings.businessName;
                    });
                });
            }
            if (settings.colors) {
                const style = document.createElement('style');
                style.innerHTML = `
                    :root {
                        --primary-color: ${settings.colors.primary} !important;
                        --color-primary: ${settings.colors.primary} !important;
                    }
                    .btn-primary, .text-primary { color: ${settings.colors.primary} !important; }
                    .btn-primary { background-color: ${settings.colors.primary} !important; border-color: ${settings.colors.primary} !important; color: white !important; }
                `;
                document.head.appendChild(style);
            }
        } catch (e) { console.error("Error parsing cached settings", e); }
    }
})();

/**
 * Handle user login
 */
window.handleLogin = function(email, password) {
    if (!window.firebaseAuthLogin) {
        console.error("Firebase Auth not initialized yet");
        return Promise.reject("System initialization in progress...");
    }

    return window.firebaseAuthLogin(window.firebaseAuth, email, password)
        .then((userCredential) => {
            console.log("Login successful:", userCredential.user.email);
            window.location.href = 'index.php';
        })
        .catch((error) => {
            console.error("Login failed:", error.code, error.message);
            let message = "Login failed. Please check your credentials.";
            if (error.code === 'auth/user-not-found') message = "Account not found.";
            if (error.code === 'auth/wrong-password') message = "Incorrect password.";
            
            if (window.showToast) {
                window.showToast("Auth Error", message, "danger");
            } else {
                alert(message);
            }
            throw error;
        });
};

/**
 * Handle user registration
 */
window.handleRegister = function(email, password, displayName) {
    if (!window.firebaseAuthRegister) {
        console.error("Firebase Auth not initialized yet");
        return Promise.reject("System initialization in progress...");
    }

    return window.firebaseAuthRegister(window.firebaseAuth, email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            console.log("Registration successful:", user.email);
            
            // Update profile with business name
            return window.firebaseUpdateProfile(user, {
                displayName: displayName
            }).then(() => {
                window.location.href = 'index.php';
            });
        })
        .catch((error) => {
            console.error("Registration failed:", error.code, error.message);
            let message = "Registration failed. " + error.message;
            if (error.code === 'auth/email-already-in-use') message = "Email already registered.";
            
            if (window.showToast) {
                window.showToast("Auth Error", message, "danger");
            } else {
                alert(message);
            }
            throw error;
        });
};

/**
 * Handle user logout
 */
window.handleLogout = function() {
    if (!window.firebaseAuthLogout) return;
    
    if (confirm("Are you sure you want to logout?")) {
        window.firebaseAuthLogout(window.firebaseAuth)
            .then(() => {
                window.location.href = 'login.php';
            })
            .catch((error) => {
                console.error("Logout failed:", error);
            });
    }
};

/**
 * Watch Auth State
 */
function watchAuthState() {
    // Check if we're on login or register page
    const isAuthPage = window.location.pathname.includes('login.php') || window.location.pathname.includes('register.php');
    
    const checkInterval = setInterval(() => {
        if (window.firebaseAuth && window.firebaseAuthOnStateChange) {
            clearInterval(checkInterval);
            
            window.firebaseAuthOnStateChange(window.firebaseAuth, (user) => {
                if (user) {
                    console.log("User is authenticated:", user.email);
                    
                    // Admin Protection: Only admin@gmail.com can access settings
                    const isAdmin = user.email === 'admin@gmail.com';
                    const isSettingsPage = window.location.pathname.includes('settings.php');
                    if (isSettingsPage && !isAdmin) {
                        window.location.href = 'index.php';
                        return;
                    }

                    updateUserUI(user);
                    if (isAuthPage) window.location.href = 'index.php';
                } else {
                    console.log("No authenticated user found.");
                    if (!isAuthPage) window.location.href = 'login.php';
                }
            });
        }
    }, 500);
}

/**
 * Update UI with user info
 */
function updateUserUI(user) {
    const userDisplay = document.getElementById('topbarUserName');
    if (userDisplay) {
        userDisplay.textContent = user.displayName || user.email.split('@')[0];
    }

    // Show settings only for admin
    const settingsItem = document.getElementById('sidebarSettingsListItem');
    if (settingsItem) {
        settingsItem.style.display = (user.email === 'admin@gmail.com') ? 'block' : 'none';
    }
}

// Start watching auth state
watchAuthState();
