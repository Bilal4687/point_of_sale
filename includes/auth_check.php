<?php
session_start();

// Simple PHP-based auth check to prevent direct access to pages
// Note: primary auth will be handled by Firebase in JS for a seamless SPA-like feel
if (!isset($_SESSION['user_email']) && !str_contains($_SERVER['PHP_SELF'], 'login.php') && !str_contains($_SERVER['PHP_SELF'], 'register.php')) {
    // We don't redirect here because Firebase check is more reliable for client-side state
    // But we can use this for server-side protection if we add a session sync logic later
}
?>
