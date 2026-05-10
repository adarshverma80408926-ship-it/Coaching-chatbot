/**
 * Coaching Institute Chatbot — Auth Page (auth.js)
 * Login / Register with email or phone + password.
 * Google Sign-In via Google Identity Services (GSI) — modern approach.
 */

const API_BASE = 'http://localhost:5000/api';

// ─────────────────────────────────────────────
// THEME
// ─────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('chatbot-theme', theme);
  document.getElementById('themeIcon').className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}
applyTheme(localStorage.getItem('chatbot-theme') || 'light');
document.getElementById('themeToggle').addEventListener('click', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

// ─────────────────────────────────────────────
// REDIRECT IF ALREADY LOGGED IN
// ─────────────────────────────────────────────

(async function checkSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) window.location.replace('/');
  } catch { /* stay on page */ }
})();

// ─────────────────────────────────────────────
// UTILITY
// ─────────────────────────────────────────────

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function clearErrors() {
  ['loginError', 'registerError'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.style.display = 'none'; }
  });
}

function setLoading(btnId, loading, defaultHtml) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.innerHTML = loading ? '<i class="fas fa-spinner fa-spin"></i> Please wait…' : defaultHtml;
}

function showSuccess(title, msg) {
  document.getElementById('successTitle').textContent = title;
  document.getElementById('successMsg').textContent   = msg;
  document.getElementById('successOverlay').removeAttribute('hidden');
}

function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function isPhone(v) { return /^\d{10}$/.test(v.trim()); }

// ─────────────────────────────────────────────
// TAB SWITCHING
// ─────────────────────────────────────────────

function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('loginTab').classList.toggle('active', isLogin);
  document.getElementById('registerTab').classList.toggle('active', !isLogin);
  document.getElementById('loginTab').setAttribute('aria-selected', isLogin);
  document.getElementById('registerTab').setAttribute('aria-selected', !isLogin);

  const lp = document.getElementById('loginPanel');
  const rp = document.getElementById('registerPanel');
  lp.classList.toggle('active', isLogin);
  rp.classList.toggle('active', !isLogin);
  isLogin ? lp.removeAttribute('hidden') : lp.setAttribute('hidden', '');
  isLogin ? rp.setAttribute('hidden', '') : rp.removeAttribute('hidden');
  clearErrors();
}

document.getElementById('loginTab').addEventListener('click',    () => switchTab('login'));
document.getElementById('registerTab').addEventListener('click', () => switchTab('register'));
document.getElementById('goToRegister').addEventListener('click',() => switchTab('register'));
document.getElementById('goToLogin').addEventListener('click',   () => switchTab('login'));

// ─────────────────────────────────────────────
// PASSWORD TOGGLE
// ─────────────────────────────────────────────

document.querySelectorAll('.toggle-password').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    btn.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
  });
});

// ─────────────────────────────────────────────
// PASSWORD STRENGTH
// ─────────────────────────────────────────────

document.getElementById('registerPassword').addEventListener('input', function () {
  const pwd = this.value;
  let score = 0;
  if (pwd.length >= 6)           score++;
  if (pwd.length >= 10)          score++;
  if (/[A-Z]/.test(pwd))         score++;
  if (/[0-9]/.test(pwd))         score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  const level = score <= 2 ? 'weak' : score <= 3 ? 'medium' : 'strong';
  const label = score <= 2 ? 'Weak' : score <= 3 ? 'Medium' : 'Strong';

  document.getElementById('strengthFill').className  = `strength-fill ${pwd ? level : ''}`;
  document.getElementById('strengthLabel').className = `strength-label ${pwd ? level : ''}`;
  document.getElementById('strengthLabel').textContent = pwd ? label : '';
});

// ─────────────────────────────────────────────
// LOGIN FORM
// ─────────────────────────────────────────────

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password   = document.getElementById('loginPassword').value;

  if (!identifier) {
    return showError('loginError', '⚠️ Please enter your email or phone number.');
  }
  if (!isEmail(identifier) && !isPhone(identifier)) {
    return showError('loginError', '⚠️ Enter a valid email address or 10-digit phone number.');
  }
  if (!password) {
    return showError('loginError', '⚠️ Please enter your password.');
  }

  setLoading('loginSubmitBtn', true);
  try {
    const res  = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    const data = await res.json();

    if (res.ok && data.success) {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user_name',  data.user.name);
      showSuccess(`Welcome back, ${data.user.name}!`, 'Redirecting to chatbot…');
      setTimeout(() => window.location.replace('/'), 1400);
    } else {
      showError('loginError', `⚠️ ${data.error || 'Login failed.'}`);
      setLoading('loginSubmitBtn', false, '<i class="fas fa-sign-in-alt"></i> Sign In');
    }
  } catch {
    showError('loginError', '⚠️ Network error. Please check your connection.');
    setLoading('loginSubmitBtn', false, '<i class="fas fa-sign-in-alt"></i> Sign In');
  }
});

// ─────────────────────────────────────────────
// REGISTER FORM
// ─────────────────────────────────────────────

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const name       = document.getElementById('registerName').value.trim();
  const identifier = document.getElementById('registerIdentifier').value.trim();
  const password   = document.getElementById('registerPassword').value;
  const confirm    = document.getElementById('registerConfirm').value;

  if (!name || name.length < 2)
    return showError('registerError', '⚠️ Please enter your full name (min 2 characters).');
  if (!identifier)
    return showError('registerError', '⚠️ Please enter your email or phone number.');
  if (!isEmail(identifier) && !isPhone(identifier))
    return showError('registerError', '⚠️ Enter a valid email address or 10-digit phone number.');
  if (!password || password.length < 6)
    return showError('registerError', '⚠️ Password must be at least 6 characters.');
  if (password !== confirm)
    return showError('registerError', '⚠️ Passwords do not match.');

  setLoading('registerSubmitBtn', true);
  try {
    const res  = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, identifier, password })
    });
    const data = await res.json();

    if (res.ok && data.success) {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user_name',  data.user.name);
      showSuccess(`Welcome, ${data.user.name}!`, 'Account created! Redirecting…');
      setTimeout(() => window.location.replace('/'), 1400);
    } else {
      showError('registerError', `⚠️ ${data.error || 'Registration failed.'}`);
      setLoading('registerSubmitBtn', false, '<i class="fas fa-user-plus"></i> Create Account');
    }
  } catch {
    showError('registerError', '⚠️ Network error. Please check your connection.');
    setLoading('registerSubmitBtn', false, '<i class="fas fa-user-plus"></i> Create Account');
  }
});

// ─────────────────────────────────────────────
// GOOGLE SIGN-IN — Google Identity Services (GSI)
// ─────────────────────────────────────────────

/**
 * Called by the GSI library after the user picks a Google account.
 * Sends the credential (ID token) to our backend for verification.
 */
window.handleGoogleCredential = async function (response) {
  const credential = response.credential;
  if (!credential) {
    showError('loginError', '⚠️ Google sign-in failed. No credential received.');
    return;
  }

  // Show loading state on both Google buttons
  setGoogleBtnsLoading(true);

  try {
    const res  = await fetch(`${API_BASE}/auth/google/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential })
    });
    const data = await res.json();

    if (res.ok && data.success) {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user_name',  data.user.name);
      if (data.user.avatar) localStorage.setItem('user_avatar', data.user.avatar);
      showSuccess(`Welcome, ${data.user.name}!`, 'Signed in with Google. Redirecting…');
      setTimeout(() => window.location.replace('/'), 1400);
    } else {
      showError('loginError', `⚠️ ${data.error || 'Google sign-in failed.'}`);
      setGoogleBtnsLoading(false);
    }
  } catch {
    showError('loginError', '⚠️ Network error during Google sign-in. Please try again.');
    setGoogleBtnsLoading(false);
  }
};

function setGoogleBtnsLoading(loading) {
  ['googleLoginBtn', 'googleRegisterBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = loading;
    if (loading) {
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in with Google…';
    } else {
      btn.innerHTML = `
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
             alt="Google" width="20" height="20" />
        Continue with Google`;
    }
  });
}

/**
 * Initialise Google Sign-In.
 * 1. Ask backend if Google is configured and get the client_id.
 * 2a. If configured: load GSI script, init google.accounts.id, render button.
 * 2b. If NOT configured: show a friendly setup modal instead of crashing.
 */
async function initGoogleSignIn() {
  let clientId = '';
  let configured = false;

  try {
    const res  = await fetch(`${API_BASE}/auth/google/status`);
    const data = await res.json();
    configured = data.configured;
    clientId   = data.client_id || '';
  } catch {
    // Backend unreachable — disable Google buttons gracefully
    disableGoogleButtons('⚠️ Server unreachable');
    return;
  }

  if (!configured) {
    // Show setup info modal instead of a broken button
    showGoogleSetupModal();
    return;
  }

  // Load the GSI script dynamically
  const script  = document.createElement('script');
  script.src    = 'https://accounts.google.com/gsi/client';
  script.async  = true;
  script.defer  = true;
  script.onload = () => {
    // Initialise with One Tap + button rendering
    google.accounts.id.initialize({
      client_id:         clientId,
      callback:          window.handleGoogleCredential,
      auto_select:       false,
      cancel_on_tap_outside: true,
    });

    // Render the official Google button inside our custom button wrappers
    ['googleLoginBtn', 'googleRegisterBtn'].forEach(id => {
      const wrapper = document.getElementById(id);
      if (!wrapper) return;

      // Replace our custom button with the official GSI button
      wrapper.innerHTML = '';
      wrapper.style.padding = '0';
      wrapper.style.border  = 'none';
      wrapper.style.background = 'transparent';
      wrapper.style.width   = '100%';

      const div = document.createElement('div');
      wrapper.appendChild(div);

      google.accounts.id.renderButton(div, {
        type:  'standard',
        theme: document.documentElement.getAttribute('data-theme') === 'dark'
               ? 'filled_black' : 'outline',
        size:  'large',
        text:  'continue_with',
        shape: 'rectangular',
        width: wrapper.offsetWidth || 340,
      });
    });
  };
  script.onerror = () => {
    disableGoogleButtons('⚠️ Could not load Google Sign-In');
  };
  document.head.appendChild(script);
}

function disableGoogleButtons(msg) {
  ['googleLoginBtn', 'googleRegisterBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = true;
    btn.style.opacity = '0.5';
    btn.style.cursor  = 'not-allowed';
    btn.title = msg;
  });
}

// ─────────────────────────────────────────────
// GOOGLE SETUP MODAL (shown when not configured)
// ─────────────────────────────────────────────

function showGoogleSetupModal() {
  // Replace Google buttons with a "Setup required" notice
  ['googleLoginBtn', 'googleRegisterBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = false;
    btn.innerHTML = `<i class="fas fa-info-circle" style="color:var(--color-warning)"></i>
                     Google Sign-In (Setup Required)`;
    btn.addEventListener('click', openSetupModal, { once: false });
  });
}

function openSetupModal() {
  // Create modal if it doesn't exist yet
  if (document.getElementById('googleSetupModal')) {
    document.getElementById('googleSetupModal').classList.add('active');
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.id = 'googleSetupModal';
  overlay.innerHTML = `
    <div class="modal" style="max-width:520px;">
      <div class="modal-header">
        <div class="modal-icon">🔵</div>
        <h2>Enable Google Sign-In</h2>
        <p>Follow these steps to activate Google login</p>
        <button class="modal-close" id="setupModalClose" aria-label="Close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div style="padding:24px 28px 28px;font-size:14px;line-height:1.7;color:var(--text-primary);">
        <ol style="padding-left:20px;display:flex;flex-direction:column;gap:14px;">
          <li>
            Go to
            <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener"
               style="color:var(--color-primary);font-weight:600;">
              Google Cloud Console → Credentials
            </a>
          </li>
          <li>Click <strong>Create Credentials → OAuth 2.0 Client ID</strong></li>
          <li>Application type: <strong>Web application</strong></li>
          <li>
            Add to <strong>Authorised JavaScript origins</strong>:<br/>
            <code style="background:var(--bg-page);padding:3px 8px;border-radius:6px;font-size:13px;">
              http://localhost:5000
            </code>
          </li>
          <li>Copy the <strong>Client ID</strong> (looks like <code style="font-size:12px;">123456...apps.googleusercontent.com</code>)</li>
          <li>
            Open <code style="background:var(--bg-page);padding:3px 8px;border-radius:6px;font-size:13px;">
              coaching-chatbot/backend/app.py
            </code>
            and replace:<br/>
            <code style="background:var(--bg-page);padding:4px 8px;border-radius:6px;font-size:12px;display:block;margin-top:6px;">
              'YOUR_GOOGLE_CLIENT_ID'
            </code>
            with your actual Client ID, then restart the server.
          </li>
        </ol>
        <div style="margin-top:20px;padding:12px 16px;background:var(--bg-page);border-radius:var(--border-radius-sm);border:1px solid var(--border-color);font-size:13px;color:var(--text-secondary);">
          💡 <strong>Email/Phone login works right now</strong> — Google Sign-In is optional.
        </div>
      </div>
    </div>`;

  document.body.appendChild(overlay);

  document.getElementById('setupModalClose').addEventListener('click', () => {
    overlay.classList.remove('active');
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('active');
  });
}

// ─────────────────────────────────────────────
// BOOT
// ─────────────────────────────────────────────

initGoogleSignIn();
