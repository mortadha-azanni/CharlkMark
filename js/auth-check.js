// auth-check.js
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await fetch('../api/auth/check.php');
        const data = await res.json();
        
        if (!data.authenticated) {
            window.location.href = 'login.html';
        } else {
            // Update UI with username if needed
            const userDisplay = document.getElementById('user-display');
            if (userDisplay) {
                userDisplay.innerText = data.user.username;
            }
        }
    } catch(err) {
        window.location.href = 'login.html';
    }
});

function logout() {
    fetch('../api/auth/logout.php', { method: 'POST' })
        .then(() => {
            window.location.href = 'login.html';
        });
}
