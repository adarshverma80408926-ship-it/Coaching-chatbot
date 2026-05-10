/**
 * Coaching Institute Chatbot — Frontend Application
 * Handles: auth guard, chat UI, API calls (with JWT), lead form,
 *          admin panel, theme toggle, logout
 */

// ─────────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────────

const CONFIG = {
  API_BASE:          'http://localhost:5000/api',
  TYPING_DELAY_MIN:  800,
  TYPING_DELAY_MAX:  1800,
  WELCOME_DELAY:     600,
};

// ─────────────────────────────────────────────
// AUTH GUARD — redirect to login if no token
// ─────────────────────────────────────────────

const authToken = localStorage.getItem('auth_token');

if (!authToken) {
  window.location.replace('/login.html');
  // Stop script execution while redirect happens
  throw new Error('Redirecting to login');
}

/**
 * Return headers with Authorization for every API call.
 */
function authHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${authToken}`,
    ...extra,
  };
}

/**
 * Handle a 401 response — clear token and redirect to login.
 */
function handleUnauthorized() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_name');
  window.location.replace('/login.html');
}

// ─────────────────────────────────────────────
// DOM REFERENCES
// ─────────────────────────────────────────────

const chatMessages    = document.getElementById('chatMessages');
const userInput       = document.getElementById('userInput');
const sendBtn         = document.getElementById('sendBtn');
const quickReplies    = document.getElementById('quickReplies');
const themeToggle     = document.getElementById('themeToggle');
const themeIcon       = document.getElementById('themeIcon');
const menuBtn         = document.getElementById('menuBtn');
const sidebar         = document.getElementById('sidebar');
const sidebarClose    = document.getElementById('sidebarClose');
const sidebarOverlay  = document.getElementById('sidebarOverlay');
const callbackBtn     = document.getElementById('callbackBtn');
const leadModal       = document.getElementById('leadModal');
const modalClose      = document.getElementById('modalClose');
const leadForm        = document.getElementById('leadForm');
const formError       = document.getElementById('formError');
const submitBtn       = document.getElementById('submitBtn');
const adminModal      = document.getElementById('adminModal');
const adminModalClose = document.getElementById('adminModalClose');
const viewAdminBtn    = document.getElementById('viewAdminBtn');
const adminContent    = document.getElementById('adminContent');
const totalLeadsEl    = document.getElementById('totalLeads');
const totalQueriesEl  = document.getElementById('totalQueries');
const userNameEl      = document.getElementById('headerUserName');
const logoutBtn       = document.getElementById('logoutBtn');

// ─────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────

let isTyping          = false;
let messageCount      = 0;
let sessionQueryCount = 0;

// ─────────────────────────────────────────────
// THEME MANAGEMENT
// ─────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('chatbot-theme', theme);
  themeIcon.className   = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  themeToggle.title     = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
}

applyTheme(localStorage.getItem('chatbot-theme') || 'light');

themeToggle.addEventListener('click', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

// ─────────────────────────────────────────────
// USER INFO IN HEADER
// ─────────────────────────────────────────────

const storedName = localStorage.getItem('user_name') || 'Student';
if (userNameEl) userNameEl.textContent = storedName;

// ─────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_name');
    window.location.replace('/login.html');
  });
}

// ─────────────────────────────────────────────
// SIDEBAR MANAGEMENT
// ─────────────────────────────────────────────

function openSidebar() {
  sidebar.classList.add('open');
  sidebarOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

menuBtn.addEventListener('click', openSidebar);
sidebarClose.addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSidebar();
    closeModal(leadModal);
    closeModal(adminModal);
  }
});

// ─────────────────────────────────────────────
// MODAL MANAGEMENT
// ─────────────────────────────────────────────

function openModal(modal) {
  modal.classList.add('active');
  const firstFocusable = modal.querySelector('input, textarea, button');
  if (firstFocusable) setTimeout(() => firstFocusable.focus(), 100);
}

function closeModal(modal) {
  modal.classList.remove('active');
}

callbackBtn.addEventListener('click', () => openModal(leadModal));
modalClose.addEventListener('click',  () => closeModal(leadModal));
leadModal.addEventListener('click',   (e) => { if (e.target === leadModal) closeModal(leadModal); });

viewAdminBtn.addEventListener('click', () => { openModal(adminModal); loadAdminData(); });
adminModalClose.addEventListener('click', () => closeModal(adminModal));
adminModal.addEventListener('click', (e) => { if (e.target === adminModal) closeModal(adminModal); });

// ─────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────

function formatTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function scrollToBottom() {
  chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
}

function autoResizeInput() {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
}
userInput.addEventListener('input', autoResizeInput);

function showToast(message, duration = 3000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className   = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ─────────────────────────────────────────────
// CHAT MESSAGE RENDERING
// ─────────────────────────────────────────────

function appendMessage(text, sender, time = new Date()) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${sender}`;
  const timeStr = formatTime(time);

  if (sender === 'bot') {
    const renderedHtml = marked.parse(text);
    messageEl.innerHTML = `
      <div class="message-avatar" aria-hidden="true">🎓</div>
      <div class="message-content">
        <div class="message-bubble" role="article" aria-label="Bot message">${renderedHtml}</div>
        <span class="message-time" aria-label="Sent at ${timeStr}">${timeStr}</span>
      </div>`;
  } else {
    messageEl.innerHTML = `
      <div class="message-content">
        <div class="message-bubble" role="article" aria-label="Your message">${escapeHtml(text)}</div>
        <span class="message-time" aria-label="Sent at ${timeStr}">${timeStr}</span>
      </div>`;
  }

  chatMessages.appendChild(messageEl);
  scrollToBottom();
  messageCount++;
}

function showTypingIndicator() {
  const indicator = document.createElement('div');
  indicator.className = 'typing-indicator';
  indicator.id = 'typingIndicator';
  indicator.setAttribute('aria-label', 'Bot is typing');
  indicator.innerHTML = `
    <div class="message-avatar" aria-hidden="true">🎓</div>
    <div class="typing-bubble" aria-hidden="true">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>`;
  chatMessages.appendChild(indicator);
  scrollToBottom();
  return indicator;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typingIndicator');
  if (indicator) indicator.remove();
}

// ─────────────────────────────────────────────
// QUICK REPLY BUTTONS
// ─────────────────────────────────────────────

function renderQuickReplies(replies) {
  quickReplies.innerHTML = '';
  replies.forEach(({ label, value }) => {
    const btn = document.createElement('button');
    btn.className = 'quick-reply-btn';
    btn.textContent = label;
    btn.setAttribute('aria-label', `Quick reply: ${label}`);
    btn.addEventListener('click', () => sendMessage(value));
    quickReplies.appendChild(btn);
  });
}

const DEFAULT_QUICK_REPLIES = [
  { label: '📚 Courses',   value: 'Tell me about your courses' },
  { label: '💰 Fees',      value: 'What are the fees?' },
  { label: '⏰ Timings',   value: 'What are the batch timings?' },
  { label: '📝 Admission', value: 'How to take admission?' },
  { label: '📞 Contact',   value: 'How can I contact you?' },
  { label: '🏆 Results',   value: 'Show me your results' },
];

renderQuickReplies(DEFAULT_QUICK_REPLIES);

// ─────────────────────────────────────────────
// SEND MESSAGE — CORE FLOW (with JWT)
// ─────────────────────────────────────────────

async function sendMessage(overrideText) {
  const text = (overrideText || userInput.value).trim();
  if (!text || isTyping) return;

  userInput.value = '';
  userInput.style.height = 'auto';

  isTyping = true;
  sendBtn.disabled = true;
  userInput.disabled = true;

  appendMessage(text, 'user');
  sessionQueryCount++;

  showTypingIndicator();

  const delay = Math.random() * (CONFIG.TYPING_DELAY_MAX - CONFIG.TYPING_DELAY_MIN) + CONFIG.TYPING_DELAY_MIN;

  try {
    const response = await fetch(`${CONFIG.API_BASE}/chat`, {
      method:  'POST',
      headers: authHeaders(),
      body:    JSON.stringify({ message: text }),
    });

    // Token expired or invalid — redirect to login
    if (response.status === 401) {
      handleUnauthorized();
      return;
    }

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    await new Promise(resolve => setTimeout(resolve, delay));

    removeTypingIndicator();
    appendMessage(data.response, 'bot');

    if (totalQueriesEl) totalQueriesEl.textContent = sessionQueryCount;

  } catch (error) {
    console.error('Chat API error:', error);
    await new Promise(resolve => setTimeout(resolve, delay));
    removeTypingIndicator();
    appendMessage(
      "⚠️ I'm having trouble connecting right now. Please try again in a moment, or contact us directly at **+91 98765 43210**.",
      'bot'
    );
  } finally {
    isTyping = false;
    sendBtn.disabled = false;
    userInput.disabled = false;
    userInput.focus();
  }
}

sendBtn.addEventListener('click', () => sendMessage());
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

// ─────────────────────────────────────────────
// LEAD CAPTURE FORM (with JWT)
// ─────────────────────────────────────────────

leadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.textContent = '';

  const name  = document.getElementById('leadName').value.trim();
  const phone = document.getElementById('leadPhone').value.trim();
  const query = document.getElementById('leadQuery').value.trim();

  if (!name) {
    formError.textContent = '⚠️ Please enter your name.';
    document.getElementById('leadName').focus();
    return;
  }
  if (!phone || !/^\d{10}$/.test(phone)) {
    formError.textContent = '⚠️ Please enter a valid 10-digit phone number.';
    document.getElementById('leadPhone').focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

  try {
    const response = await fetch(`${CONFIG.API_BASE}/lead`, {
      method:  'POST',
      headers: authHeaders(),
      body:    JSON.stringify({ name, phone, query }),
    });

    if (response.status === 401) { handleUnauthorized(); return; }

    const data = await response.json();

    if (response.ok && data.success) {
      closeModal(leadModal);
      leadForm.reset();
      appendMessage(
        `✅ **Thank you, ${name}!**\n\nYour callback request has been received. Our counselor will contact you at **${phone}** within 2 hours.\n\nIs there anything else I can help you with?`,
        'bot'
      );
      showToast('✅ Callback request submitted successfully!');
      loadAdminStats();
    } else {
      formError.textContent = `⚠️ ${data.error || 'Something went wrong. Please try again.'}`;
    }
  } catch (error) {
    console.error('Lead API error:', error);
    formError.textContent = '⚠️ Network error. Please try again or call us directly.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Request';
  }
});

// ─────────────────────────────────────────────
// ADMIN ANALYTICS (with JWT)
// ─────────────────────────────────────────────

async function loadAdminStats() {
  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/stats`, {
      headers: authHeaders(),
    });
    if (response.status === 401) { handleUnauthorized(); return; }
    if (!response.ok) return;
    const data = await response.json();
    if (totalLeadsEl) totalLeadsEl.textContent = data.total_leads ?? '0';
  } catch (e) {
    console.warn('Could not load admin stats:', e);
  }
}

async function loadAdminData() {
  adminContent.innerHTML = `
    <div class="loading-spinner">
      <i class="fas fa-spinner fa-spin"></i> Loading analytics data...
    </div>`;

  try {
    const response = await fetch(`${CONFIG.API_BASE}/admin/stats`, {
      headers: authHeaders(),
    });
    if (response.status === 401) { handleUnauthorized(); return; }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    renderAdminContent(data);
  } catch (error) {
    adminContent.innerHTML = `
      <div class="admin-empty">
        <i class="fas fa-exclamation-triangle" style="color: var(--color-danger)"></i>
        <p>Could not load data. Make sure the backend server is running.</p>
      </div>`;
  }
}

function renderAdminContent(data) {
  const { total_leads, leads, recent_queries } = data;

  let html = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;">
      <div class="stat-card">
        <div class="stat-number">${total_leads}</div>
        <div class="stat-label">Total Leads</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${recent_queries.length}</div>
        <div class="stat-label">Recent Queries</div>
      </div>
    </div>`;

  html += `<h3 class="admin-section-title"><i class="fas fa-users"></i> Recent Leads</h3>`;

  if (leads && leads.length > 0) {
    html += `
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Query</th><th>Date</th></tr></thead>
          <tbody>
            ${leads.map(lead => `
              <tr>
                <td><strong>${escapeHtml(lead.name || '–')}</strong></td>
                <td>${escapeHtml(lead.phone || '–')}</td>
                <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(lead.query || '–')}</td>
                <td style="white-space:nowrap;font-size:12px;color:var(--text-secondary);">${formatAdminDate(lead.timestamp)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } else {
    html += `<div class="admin-empty"><i class="fas fa-inbox"></i><p>No leads yet.</p></div>`;
  }

  html += `<h3 class="admin-section-title" style="margin-top:24px;"><i class="fas fa-comments"></i> Recent Queries</h3>`;

  if (recent_queries && recent_queries.length > 0) {
    html += `
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead><tr><th>User Message</th><th>Bot Response (preview)</th><th>Time</th></tr></thead>
          <tbody>
            ${recent_queries.map(q => `
              <tr>
                <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(q.user_message || '–')}</td>
                <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-secondary);">${escapeHtml((q.bot_response || '–').substring(0, 80))}…</td>
                <td style="white-space:nowrap;font-size:12px;color:var(--text-secondary);">${formatAdminDate(q.timestamp)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } else {
    html += `<div class="admin-empty"><i class="fas fa-comment-slash"></i><p>No queries logged yet.</p></div>`;
  }

  adminContent.innerHTML = html;
}

function formatAdminDate(isoString) {
  if (!isoString) return '–';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch { return isoString; }
}

// ─────────────────────────────────────────────
// WELCOME MESSAGE
// ─────────────────────────────────────────────

function showWelcomeMessage() {
  const name = localStorage.getItem('user_name') || 'there';
  const welcomeText = `👋 Hello, **${name}**! Welcome to **Bright Future Coaching Institute**!

I'm your virtual assistant. I can help you with:
• 📚 Course information (NEET, JEE, Boards)
• 💰 Fee structure & scholarships
• ⏰ Batch timings & schedules
• 📝 Admission process
• 📞 Contact details

What would you like to know today? You can also use the quick reply buttons below! 👇`;

  setTimeout(() => appendMessage(welcomeText, 'bot'), CONFIG.WELCOME_DELAY);
}

// ─────────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────────

function init() {
  showWelcomeMessage();
  loadAdminStats();
  if (totalQueriesEl) totalQueriesEl.textContent = '0';
  setTimeout(() => userInput.focus(), CONFIG.WELCOME_DELAY + 500);
  console.log('🎓 Bright Future Coaching Chatbot initialized');
}

init();
