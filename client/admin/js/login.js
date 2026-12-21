(function () {
  'use strict';

  const form = document.getElementById('loginForm');
  const errorBox = document.getElementById('loginError');
  const button = form.querySelector('button');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.textContent = '';
    button.disabled = true;
    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.elements.email.value.trim(), password: form.elements.password.value }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        location.href = '/admin/';
        return;
      }
      errorBox.textContent = data.message || 'The server could not sign you in. Try again.';
    } catch {
      errorBox.textContent = 'No connection to the server. Check that it is running.';
    }
    button.disabled = false;
  });
})();
