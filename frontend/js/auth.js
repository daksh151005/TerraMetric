// Lightweight client-side auth utilities used by pages

function getUser() {
    try {
        const s = sessionStorage.getItem('tm_user') || localStorage.getItem('tm_user') || localStorage.getItem('currentUser');
        return s ? JSON.parse(s) : null;
    } catch (e) {
        return null;
    }
}

function setUser(user) {
    try {
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('tm_user', JSON.stringify(user));
    } catch (e) {
        console.error('Error storing user:', e);
    }
}

function checkAuth(redirect = true) {
    const u = getUser();
    if (!u) {
        if (redirect) window.location.href = 'login.html';
        return false;
    }
    // show user display when present
    const el = document.getElementById('userDisplay');
    if (el) el.innerText = u.name || u.username || 'User';
    const lb = document.getElementById('logoutBtn');
    if (lb) lb.style.display = 'inline-block';
    return true;
}

function logout() {
    try {
        sessionStorage.removeItem('tm_user');
        localStorage.removeItem('tm_user');
        localStorage.removeItem('currentUser');
    } catch (e) {
        console.error('Error clearing auth:', e);
    }
    // if on login page, just refresh
    if (window.location.pathname.endsWith('login.html')) location.reload();
    else window.location.href = 'login.html';
}

function checkUserRole() {
    const user = getUser();
    const dashboardLink = document.querySelector('a[href="dashboard.html"]');

    if (dashboardLink) {
        if (user && user.role === 'admin') {
            // Show dashboard for admins
            dashboardLink.style.display = 'inline-block';
        } else {
            // Hide dashboard for regular users
            dashboardLink.style.display = 'none';
        }
    }
}

// if this script loads on index or dashboard, run checkAuth but do not always force redirect
if (typeof window !== 'undefined') {
    // only auto-check on map and dashboard pages (index.html or dashboard.html)
    const p = window.location.pathname.split('/').pop();
    if (p === 'index.html' || p === '' || p === 'dashboard.html') {
        checkAuth(true);
        // Check user role and hide dashboard for non-admin users
        checkUserRole();
    }
}
