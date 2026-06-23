// ─── State ───────────────────────────────────────────
const state = {
  user: null,
  token: localStorage.getItem('token'),
  currentRoute: '',
  events: [],
  currentEvent: null,
  photos: [],
  members: [],
  notifications: [],
};

// ─── API Client ──────────────────────────────────────
async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  if (options.body instanceof FormData) delete headers['Content-Type'];

  const res = await fetch(path, { ...options, headers });
  let data;
  try {
    data = await res.json();
  } catch {
    const text = await res.text().catch(() => '');
    throw new Error(`Server returned ${res.status}: ${text.slice(0, 200)}. Check that Supabase env vars are set in Vercel.`);
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function apiFormData(path, formData) {
  const headers = {};
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(path, { method: 'POST', headers, body: formData });
  let data;
  try {
    data = await res.json();
  } catch {
    const text = await res.text().catch(() => '');
    throw new Error(`Upload failed (${res.status}): ${text.slice(0, 200)}`);
  }
  if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
  return data;
}

// ─── Auth ────────────────────────────────────────────
async function checkSession() {
  if (!state.token) return false;
  try {
    const data = await api('/api/auth/session');
    state.user = data.user;
    return true;
  } catch {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    return false;
  }
}

async function signup(email, password, displayName) {
  const data = await api('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName }),
  });
  if (data.session?.access_token) {
    state.token = data.session.access_token;
    localStorage.setItem('token', data.session.access_token);
  }
  state.user = data.user;
  return data;
}

async function login(email, password) {
  const data = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.session?.access_token) {
    state.token = data.session.access_token;
    localStorage.setItem('token', data.session.access_token);
  }
  state.user = data.user || (await api('/api/auth/session')).user;
  return data;
}

async function logout() {
  try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
  state.token = null;
  state.user = null;
  state.events = [];
  state.currentEvent = null;
  localStorage.removeItem('token');
  navigate('/');
}

async function resetPassword(email) {
  return api('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

async function sendContactMessage(subject, message, email = '') {
  return api('/api/contact', {
    method: 'POST',
    body: JSON.stringify({ subject, message, email: email || state.user?.email || '' }),
  });
}

// ─── Events API ──────────────────────────────────────
async function loadEvents() {
  const data = await api('/api/events');
  state.events = data.events || [];
  return state.events;
}

async function createEvent(body) {
  const data = await api('/api/events', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return data.event;
}

async function getEvent(id) {
  const data = await api(`/api/events/${id}`);
  state.currentEvent = data.event;
  state.currentRole = data.role;
  return data;
}

async function updateEvent(id, body) {
  const data = await api(`/api/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  state.currentEvent = data.event;
  return data.event;
}

async function deleteEvent(id) {
  return api(`/api/events/${id}`, { method: 'DELETE' });
}

async function loadPhotos(eventId) {
  const data = await api(`/api/events/${eventId}/photos`);
  state.photos = data.photos || [];
  return state.photos;
}

async function uploadPhoto(eventId, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFormData(`/api/events/${eventId}/photos`, formData);
}

async function aiTags(photoUrl, photoId) {
  return api('/api/ai', {
    method: 'POST',
    body: JSON.stringify({ photo_url: photoUrl, photo_id: photoId }),
  });
}

async function getTimeline(eventId) {
  return api(`/api/ai?action=timeline&event_id=${eventId}`);
}

async function createPrintOrder(eventId, photoIds, quantity, size, finish, address) {
  return api('/api/events', {
    method: 'POST',
    body: JSON.stringify({ event_id: eventId, photo_ids: photoIds, quantity, size, finish, shipping_address: address }),
  });
}

async function loadPhotoTags(photoId) {
  return api(`/api/ai?photo_id=${photoId}`);
}

async function getAlbumThemes() {
  return api('/api/events?themes=true');
}

async function upgradeTier(tier) {
  return api('/api/auth/profile', {
    method: 'POST',
    body: JSON.stringify({ action: 'upgrade', tier }),
  });
}

async function updateProfile(displayName) {
  const data = await api('/api/auth/profile', {
    method: 'POST',
    body: JSON.stringify({ action: 'update', displayName }),
  });
  if (state.user) state.user.displayName = data.profile?.display_name || displayName;
  return data.profile;
}

async function loadMembers(eventId) {
  const data = await api(`/api/events/${eventId}/members`);
  state.members = data.members || [];
  return state.members;
}

async function addMember(eventId, email, displayName, role = 'member') {
  return api(`/api/events/${eventId}/members`, {
    method: 'POST',
    body: JSON.stringify({ email, displayName, role }),
  });
}

async function joinEvent(eventId) {
  return api(`/api/events/${eventId}/members`, {
    method: 'POST',
    body: JSON.stringify({ action: 'join' }),
  });
}

async function removeMember(eventId, memberId) {
  return api(`/api/events/${eventId}/members?memberId=${memberId}`, { method: 'DELETE' });
}

// ─── Router ──────────────────────────────────────────
function navigate(path) {
  if (window._clearLiveInterval) window._clearLiveInterval();
  history.pushState(null, '', path);
  handleRoute();
}

function getRoute() {
  return window.location.pathname;
}

function handleRoute() {
  const path = getRoute();
  state.currentRoute = path;
  const authed = !!state.user;
  render(path, authed);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('popstate', handleRoute);

// ─── Render ──────────────────────────────────────────
async function render(path, authed) {
  const app = document.getElementById('app');

  // Public routes
  if (path === '/' || path === '') return renderLanding(app);
  if (path === '/features') return renderLanding(app);
  if (path === '/pricing') return renderLanding(app);
  if (path === '/about') return renderStaticPage(app, 'About', 'OneRoll is a premium private event camera platform.');
  if (path === '/contact') return renderContact(app);
  if (path === '/privacy') return renderStaticPage(app, 'Privacy Policy', 'We respect your privacy. Data is encrypted and stored securely using Supabase.');
  if (path === '/terms') return renderStaticPage(app, 'Terms of Service', 'Use of OneRoll is subject to our terms. By using this service, you agree to these terms.');

  if (path === '/login' && !authed) return renderLogin(app);
  if (path === '/signup' && !authed) return renderSignup(app);
  if (path === '/forgot-password' && !authed) return renderForgotPassword(app);
  if (path === '/verify-email') return renderVerifyEmail(app);
  if (path === '/reset-password' && !authed) return renderResetPassword(app);
  if (path.match(/^\/join\/([^/]+)$/) !== null) {
    const joinId = path.match(/^\/join\/([^/]+)$/)[1];
    return renderJoinEvent(app, joinId, authed);
  }

  // Protected routes
  if (!authed) return navigate('/login');

  switch (true) {
    case path === '/dashboard': return renderDashboard(app);
    case path === '/events': return renderEvents(app);
    case path === '/gallery': return renderGalleryIndex(app);
    case path === '/members': return renderMembersIndex(app);
    case path === '/events/create': return renderCreateEvent(app);
    case path.match(/^\/events\/([^/]+)$/) !== null:
      const id1 = path.match(/^\/events\/([^/]+)$/)[1];
      return renderEventDetail(app, id1);
    case path.match(/^\/events\/([^/]+)\/gallery$/) !== null:
      const id2 = path.match(/^\/events\/([^/]+)\/gallery$/)[1];
      return renderGallery(app, id2);
    case path.match(/^\/events\/([^/]+)\/timeline$/) !== null:
      const idT = path.match(/^\/events\/([^/]+)\/timeline$/)[1];
      return renderTimeline(app, idT);
    case path.match(/^\/events\/([^/]+)\/members$/) !== null:
      const id3 = path.match(/^\/events\/([^/]+)\/members$/)[1];
      return renderMembers(app, id3);
    case path.match(/^\/events\/([^/]+)\/settings$/) !== null:
      const id4 = path.match(/^\/events\/([^/]+)\/settings$/)[1];
      return renderEventSettings(app, id4);
    case path === '/profile': return renderProfile(app);
    case path === '/settings': return renderAppSettings(app);
    case path === '/notifications': return renderNotifications(app);
    case path === '/storage': return renderStorage(app);
    case path === '/billing': return renderBilling(app);
    default: return renderNotFound(app);
  }
}

// ─── Toast ───────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ─── Init ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const isAuthenticated = await checkSession();
  if (isAuthenticated) {
    const sidebarUser = document.getElementById('sidebar-user');
    if (sidebarUser && state.user) {
      sidebarUser.textContent = state.user.displayName || state.user.email;
    }
  }
  handleRoute();
});
