async function login() {
  const custId = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const errorMsg = document.getElementById('errorMsg');

  // Clear previous error message
  errorMsg.style.display = 'none';
  errorMsg.textContent = '';

  // Basic validation
  if (!custId || !password) {
    errorMsg.textContent = 'Please enter both Customer ID and password.';
    errorMsg.style.display = 'block';
    return;
  }

  try {
    const response = await fetch(`http://localhost:8069/login/${custId}`);

    if (!response.ok) {
      if (response.status === 404) {
        errorMsg.textContent = 'User not found.';
      } else {
        errorMsg.textContent = `Error ${response.status}: Unable to fetch login details.`;
      }
      errorMsg.style.display = 'block';
      return;
    }

    const loginData = await response.json();
    console.log('Fetched login data:', loginData);

    if (loginData.loginPassword === password) {
      // Store customer info
      localStorage.setItem('custid', loginData.custid); // for later fetch
      sessionStorage.setItem('custid', loginData.custid);
      sessionStorage.setItem('username', loginData.name || 'User');

      // Redirect to dashboard
      if (window.myRouter && typeof window.myRouter.go === 'function') {
        window.myRouter.go({ path: 'dashboard' });
      } else {
        window.location.href = 'dashboard.html';
      }

    } else {
      errorMsg.textContent = 'Incorrect password.';
      errorMsg.style.display = 'block';
    }

  } catch (error) {
    console.error('Login error:', error);
    errorMsg.textContent = 'Error connecting to the server.';
    errorMsg.style.display = 'block';
  }
}
