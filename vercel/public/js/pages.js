// ─── Helpers ─────────────────────────────────────────
function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const c of children) e.append(c);
  return e;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function sidebar(path) {
  const items = [
    { icon: 'layout-dashboard', label: 'Dashboard', path: '/dashboard' },
    { icon: 'calendar-days', label: 'Events', path: '/events' },
    { icon: 'plus', label: 'Create Event', path: '/events/create' },
    { icon: 'images', label: 'Gallery', path: '/gallery' },
    { icon: 'users', label: 'Members', path: '/members' },
    { icon: 'bell', label: 'Notifications', path: '/notifications' },
    { icon: 'user', label: 'Profile', path: '/profile' },
    { icon: 'settings', label: 'Settings', path: '/settings' },
    { icon: 'database', label: 'Storage', path: '/storage' },
    { icon: 'credit-card', label: 'Billing', path: '/billing' },
  ];
  return `
    <div class="sidebar">
      <a href="/dashboard" class="sidebar-brand" onclick="event.preventDefault(); navigate('/dashboard')">
        <span class="brand-icon"></span>OneRoll
      </a>
      <nav class="sidebar-nav">
        ${items.map(i => `
          <a href="${i.path}" class="${path.startsWith(i.path) ? 'active' : ''}"
             onclick="event.preventDefault(); navigate('${i.path}')">
            <span class="icon"><i data-lucide="${i.icon}"></i></span> <span class="nav-label">${i.label}</span>
          </a>
        `).join('')}
        <hr class="sidebar-divider"/>
        <a href="#" onclick="event.preventDefault(); logout()">
          <span class="icon"><i data-lucide="log-out"></i></span> Sign Out
        </a>
      </nav>
      <div class="sidebar-footer">
        ${state.user?.email || ''}
      </div>
    </div>`;
}

function topbar() {
  return `
    <div class="topbar">
      <button class="menu-btn" onclick="document.querySelector('.sidebar').classList.toggle('open')" aria-label="Toggle navigation"><i data-lucide="menu"></i></button>
      <div class="brand"><span class="brand-icon"></span>OneRoll</div>
      <div></div>
    </div>`;
}

function layout(path, content) {
  document.getElementById('app').innerHTML = `
    ${topbar()}
    <div class="app-layout scene-3d">
      ${sidebar(path)}
      <div class="main-content page">${content}</div>
    </div>`;
  if (window.lucide) window.lucide.createIcons();
  setTimeout(() => { if (window._3dRefresh) window._3dRefresh(); }, 50);
}

function loading() {
  return '<div class="loading"><div class="spinner"></div><span>Loading...</span></div>';
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ─── Landing Page ────────────────────────────────────
function renderLanding(app) {
  const isAuthed = !!state.user;
  app.innerHTML = `
    <header class="header-fixed">
      <nav>
        <a href="/" class="brand" onclick="event.preventDefault(); navigate('/')">
          <span class="brand-icon"></span>OneRoll
        </a>
        <div class="nav-links">
          <a href="/features" onclick="event.preventDefault(); navigate('/features')">Features</a>
          <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
          <a href="/about" onclick="event.preventDefault(); navigate('/about')">About</a>
          <a href="/contact" onclick="event.preventDefault(); navigate('/contact')">Contact</a>
          ${isAuthed
            ? `<a href="/dashboard" class="nav-cta" onclick="event.preventDefault(); navigate('/dashboard')">Dashboard</a>`
            : `<a href="/login" onclick="event.preventDefault(); navigate('/login')">Sign In</a>
               <a href="/signup" class="nav-cta" onclick="event.preventDefault(); navigate('/signup')">Get Started Free</a>`
          }
        </div>
      </nav>
    </header>

    <main>
      <div class="hero">
        <div class="hero-inner">
          <div class="animate-in">
            <div class="hero-badge"><span class="dot"></span> Now in Beta</div>
            <h1>Everyone captures.<br><span>One shared memory.</span></h1>
            <p class="hero-sub">OneRoll is a private disposable camera for your event. Invite guests with a QR code, capture memories, and reveal the shared album when you're ready.</p>
            <div class="hero-actions">
              <a class="btn btn-primary btn-3d" href="/signup" onclick="event.preventDefault(); navigate('/signup')">Get Started Free</a>
              <a class="btn btn-ghost btn-3d" href="#how" onclick="event.preventDefault(); document.getElementById('how').scrollIntoView({behavior:'smooth'})">How it works →</a>
            </div>
          </div>
          <div class="phone-wrap animate-in-d3 float-3d-slow">
            <div class="phone depth-card tilt-card" style="cursor:default">
              <div class="phone-screen">
                <div class="phone-header">
                  <div class="back">←</div>
                  <div class="title">Wedding Album</div>
                  <div class="more">•••</div>
                </div>
                <div class="phone-banner">
                  <div class="banner-icon">📷</div>
                  <div class="banner-text">
                    <strong>Sarah &amp; Tom</strong>
                    June 15, 2026 · 24 photos
                  </div>
                </div>
                <div class="phone-grid-wrap">
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1519741497674-611481863552?w=200&h=200&fit=crop&crop=face" alt="Wedding ceremony" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1511285560929-80b456fea0b6?w=200&h=200&fit=crop&crop=face" alt="Bride and groom" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1529636798458-92182e662485?w=200&h=200&fit=crop&crop=face" alt="Wedding party" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=200&h=200&fit=crop&crop=face" alt="Family celebration" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1510076857177-7470076d4098?w=200&h=200&fit=crop&crop=face" alt="Wedding dance" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&h=200&fit=crop&crop=face" alt="Celebration" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face" alt="Portrait" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=200&h=200&fit=crop&crop=face" alt="Friends" loading="lazy"/></div>
                  <div class="phone-grid-item"><img src="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=200&h=200&fit=crop&crop=face" alt="Wedding dinner" loading="lazy"/></div>
                </div>
                <div class="phone-footer">
                  <div class="album-stats"><span>🔒 12 hidden</span><span>❤️ 8 likes</span></div>
                  <div class="upload-btn">+ Upload</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <hr class="divider"/>

      <section id="how">
        <span class="section-label">How it works</span>
        <h2 class="section-title">Three steps to unforgettable memories.</h2>
        <p class="section-desc">Hosts create the event and control the reveal. Guests join free, take photos, and wait for the shared album.</p>
        <div class="steps stagger-children">
          <div class="step tilt-card card-3d depth-card"><div class="step-num depth-layer-2">1</div><h3 class="depth-layer-1">Create your event</h3><p>Set the name, date, reveal time, photo limits, and choose your plan. It takes less than a minute.</p><div class="card-shine"></div></div>
          <div class="step tilt-card card-3d depth-card"><div class="step-num depth-layer-2">2</div><h3 class="depth-layer-1">Invite with QR</h3><p>Share a unique QR code or invite link. Guests scan, join, and start capturing instantly — no app install needed.</p><div class="card-shine"></div></div>
          <div class="step tilt-card card-3d depth-card"><div class="step-num depth-layer-2">3</div><h3 class="depth-layer-1">Reveal the album</h3><p>Photos stay hidden until your set reveal time. Then everyone gets access to the shared event album with likes and comments.</p><div class="card-shine"></div></div>
        </div>
      </section>

      <hr class="divider"/>

      <div class="features-bg">
        <section id="features">
          <span class="section-label">Features</span>
          <h2 class="section-title">Everything you need for the perfect event.</h2>
          <div class="features-grid stagger-children">
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">📸</div><h3 class="depth-layer-1">Premium Camera</h3><p>Clean, distraction-free camera with auto-compression and offline upload queue.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🤖</div><h3 class="depth-layer-1">AI Photo Tagging</h3><p>Vision AI automatically tags every photo. Filter your gallery by people, places, food, and more.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">📱</div><h3 class="depth-layer-1">QR Code Invites</h3><p>Generate unique QR codes for each event. Guests scan and join instantly.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🔒</div><h3 class="depth-layer-1">Private & Secure</h3><p>Row-level security on every photo. Only event members can see the album.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">⏰</div><h3 class="depth-layer-1">Timed Reveal</h3><p>Set a reveal time — photos stay hidden until the big moment. Build anticipation.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🎨</div><h3 class="depth-layer-1">Custom Album Themes</h3><p>Choose from 6 album themes — Classic Grid, Modern Masonry, Timeline Story, and more premium styles.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">📋</div><h3 class="depth-layer-1">Auto Timeline</h3><p>Photos are automatically organized into a visual timeline by day and time segment.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🌐</div><h3 class="depth-layer-1">12 Languages</h3><p>Full interface in 12 languages including English, Spanish, Japanese, Arabic, and more.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">👥</div><h3 class="depth-layer-1">Roles & Permissions</h3><p>Owner, admin, and member roles. Control who can manage, moderate, or upload.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🖨️</div><h3 class="depth-layer-1">Print Delivery</h3><p>Order premium prints of your favorite photos in 4x6, 5x7, 8x10, or wallet size. Shipped to your door.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">💬</div><h3 class="depth-layer-1">Likes & Comments</h3><p>React to photos, leave comments, and engage with the shared album in real-time.</p></div>
            <div class="feature tilt-card card-3d depth-card"><div class="card-shine"></div><div class="feature-icon depth-layer-2">🔄</div><h3 class="depth-layer-1">Live Updates</h3><p>See new photos appear in real-time as guests upload. Never miss a moment.</p></div>
          </div>
        </section>
      </div>

      <hr class="divider"/>

      <section id="pricing">
        <span class="section-label">Pricing</span>
        <h2 class="section-title">Simple plans for every event.</h2>
        <p class="section-desc">Guests always join free. Hosts upgrade only when they need more.</p>
        <div class="pricing-grid stagger-children">
          <div class="plan tilt-card card-3d depth-card animate-in-d1">
            <div class="card-shine"></div>
            <h3 class="depth-layer-1">Free</h3>
            <div class="price depth-layer-2">$0</div>
            <div class="price-sub">Forever free</div>
            <ul>
              <li>1 Event</li>
              <li>100 Photos</li>
              <li>10 guests per event</li>
              <li>AI photo tagging ✨</li>
            <li>Standard reveal album</li>
            </ul>
            <a class="btn btn-primary btn-sm btn-3d" href="/signup" onclick="event.preventDefault(); navigate('/signup')" style="margin-top:16px;width:100%;display:flex">Get Started</a>
          </div>
          <div class="plan featured tilt-card card-3d depth-card animate-in-d2">
            <div class="card-shine"></div>
            <h3 class="depth-layer-1">Pro</h3>
            <div class="price depth-layer-2">$9</div>
            <div class="price-sub">Per event</div>
            <ul>
              <li>Unlimited events</li>
              <li>500 photos per event</li>
              <li>50 guests</li>
              <li>5 GB storage</li>
            <li>Print delivery 🖨️</li>
            <li>Downloads enabled</li>
            </ul>
            <a class="btn btn-primary btn-sm btn-3d" href="/signup" onclick="event.preventDefault(); navigate('/signup')" style="margin-top:16px;width:100%;display:flex">Choose Pro</a>
          </div>
          <div class="plan tilt-card card-3d depth-card animate-in-d3">
            <div class="card-shine"></div>
            <h3 class="depth-layer-1">Business</h3>
            <div class="price depth-layer-2">$19</div>
            <div class="price-sub">Per event</div>
            <ul>
              <li>Unlimited events</li>
              <li>Unlimited photos</li>
              <li>Unlimited guests</li>
              <li>Priority support</li>
            </ul>
            <a class="btn btn-primary btn-sm btn-3d" href="/signup" onclick="event.preventDefault(); navigate('/signup')" style="margin-top:16px;width:100%;display:flex">Choose Business</a>
          </div>
        </div>
      </section>

      <hr class="divider"/>

      <section>
        <span class="section-label">Testimonials</span>
        <h2 class="section-title">Loved by event hosts worldwide.</h2>
        <div class="testimonials-grid">
          <div class="testimonial">
            <div class="stars">★★★★★</div>
            <p>"OneRoll made our wedding reception unforgettable. Guests loved the QR invite and the reveal was magical!"</p>
            <div class="author"><div class="author-avatar">S</div><div><div class="author-name">Sarah M.</div><div class="author-title">Bride, NYC</div></div></div>
          </div>
          <div class="testimonial">
            <div class="stars">★★★★★</div>
            <p>"Used it for our company retreat. 60 people, 300+ photos. The timed reveal built so much hype!"</p>
            <div class="author"><div class="author-avatar">J</div><div><div class="author-name">James K.</div><div class="author-title">Event Manager, SF</div></div></div>
          </div>
          <div class="testimonial">
            <div class="stars">★★★★★</div>
            <p>"Finally, a private photo-sharing app that doesn't spam my guests with ads. Clean, fast, beautiful."</p>
            <div class="author"><div class="author-avatar">L</div><div><div class="author-name">Lisa R.</div><div class="author-title">Photographer, LA</div></div></div>
          </div>
        </div>
      </section>

      <hr class="divider"/>

      <section id="faq">
        <div style="text-align:center"><span class="section-label">FAQ</span><h2 class="section-title">Questions? We've got answers.</h2></div>
        <div class="faq-list">
          <details class="faq-item"><summary>What is OneRoll?</summary><p>A private disposable camera for events. Create an event, invite guests, and reveal photos together. Features AI tagging, custom albums, and print delivery.</p></details>
          <details class="faq-item"><summary>Do guests need to install an app?</summary><p>No! Guests join via QR code or invite link and use the mobile web experience. The native app provides the best camera experience but is optional.</p></details>
          <details class="faq-item"><summary>How does AI photo tagging work?</summary><p>OneRoll uses vision AI to automatically tag your photos with descriptive labels. You can filter your gallery by these tags and organize your event timeline automatically.</p></details>
          <details class="faq-item"><summary>How does the reveal work?</summary><p>Photos are encrypted and hidden until the host-set reveal time. Once revealed, all members get access with likes, comments, and downloads.</p></details>
          <details class="faq-item"><summary>Is my data secure?</summary><p>Yes. We use Supabase with Row Level Security — only event members can access their event's photos. Storage is encrypted and JWT-authenticated.</p></details>
          <details class="faq-item"><summary>What happens if I go offline?</summary><p>OneRoll has an offline-first upload queue. Photos are saved locally and auto-upload when you're back online.</p></details>
          <details class="faq-item"><summary>Can I cancel anytime?</summary><p>Yes. No long-term contracts. You can downgrade or cancel your plan at any time.</p></details>
          <details class="faq-item"><summary>Can I order prints?</summary><p>Yes! Select any photos from your gallery and order premium prints delivered to your doorstep in sizes 4x6, 5x7, 8x10, and wallet.</p></details>
        </div>
      </section>

      <div class="cta">
        <h2>Ready to capture the night?</h2>
        <p>Create your first event in under a minute. No credit card required.</p>
        <a class="btn btn-primary" href="/signup" onclick="event.preventDefault(); navigate('/signup')">Get Started Free</a>
      </div>
    </main>

    <footer>
      <div class="footer-inner">
        <span>© 2026 OneRoll. Premium private event camera platform.</span>
        <div class="footer-links">
          <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
          <a href="/about" onclick="event.preventDefault(); navigate('/about')">About</a>
          <a href="/contact" onclick="event.preventDefault(); navigate('/contact')">Contact</a>
          <a href="/privacy" onclick="event.preventDefault(); navigate('/privacy')">Privacy</a>
          <a href="/terms" onclick="event.preventDefault(); navigate('/terms')">Terms</a>
        </div>
      </div>
    </footer>`;
  setTimeout(() => { if (window._3dRefresh) window._3dRefresh(); }, 50);
}

// ─── Login ───────────────────────────────────────────
function renderLogin(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in">
        <div style="text-align:center;margin-bottom:16px"><span class="brand-icon-lg"></span></div>
        <h1>Welcome back</h1>
        <p>Sign in to access your events and memories.</p>
        <form id="login-form">
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="login-email" placeholder="you@example.com" required/>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="login-password" placeholder="Enter your password" required/>
          </div>
          <div style="text-align:right;margin-bottom:16px">
            <a href="/forgot-password" onclick="event.preventDefault(); navigate('/forgot-password')" style="font-size:13px">Forgot password?</a>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">Sign In</button>
        </form>
        <div class="form-footer">
          Don't have an account? <a href="/signup" onclick="event.preventDefault(); navigate('/signup')">Create one</a>
        </div>
      </div>
    </div>`;

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Signing in...';
    try {
      await login(
        document.getElementById('login-email').value,
        document.getElementById('login-password').value
      );
      showToast('Welcome back!', 'success');
      const pendingJoin = sessionStorage.getItem('pendingJoinEvent');
      if (pendingJoin) {
        sessionStorage.removeItem('pendingJoinEvent');
        navigate(`/join/${pendingJoin}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Sign In';
    }
  });
}

// ─── Signup ──────────────────────────────────────────
function renderSignup(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in">
        <div style="text-align:center;margin-bottom:16px"><span class="brand-icon-lg"></span></div>
        <h1>Create your account</h1>
        <p>Start capturing memories with OneRoll.</p>
        <form id="signup-form">
          <div class="form-group">
            <label>Display Name</label>
            <input type="text" id="signup-name" placeholder="Your name" required/>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="signup-email" placeholder="you@example.com" required/>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="signup-password" placeholder="Min 8 characters" minlength="8" required/>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">Create Account</button>
        </form>
        <div class="form-footer">
          Already have an account? <a href="/login" onclick="event.preventDefault(); navigate('/login')">Sign in</a>
        </div>
      </div>
    </div>`;

  document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Creating account...';
    try {
      const result = await signup(
        document.getElementById('signup-email').value,
        document.getElementById('signup-password').value,
        document.getElementById('signup-name').value
      );
      if (!result.profile?.email_verified) {
        showToast('Account created! Check your email to verify.', 'success');
      } else {
        showToast('Account created!', 'success');
      }
      const pendingJoin = sessionStorage.getItem('pendingJoinEvent');
      if (pendingJoin) {
        sessionStorage.removeItem('pendingJoinEvent');
        navigate(`/join/${pendingJoin}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Create Account';
    }
  });
}

// ─── Dashboard ───────────────────────────────────────
async function renderDashboard(app) {
  layout('/dashboard', loading());
  try {
    const events = await loadEvents();
    const totalPhotos = events.reduce((s, e) => s + (e.photo_count || 0), 0);
    const activeEvents = events.filter(e => !e.reveal_date || new Date(e.reveal_date) > new Date()).length;
    layout('/dashboard', `
      <div class="page-header"><h1>Dashboard</h1><p>Welcome back, ${state.user?.displayName || state.user?.email?.split('@')[0] || 'friend'}</p></div>
      <div class="stats-grid stagger-children">
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${events.length}</div><div class="stat-label depth-layer-1">Total Events</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${activeEvents}</div><div class="stat-label depth-layer-1">Active Events</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${totalPhotos}</div><div class="stat-label depth-layer-1">Photos Captured</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${events.reduce((s, e) => s + (e.member_count || 0), 0)}</div><div class="stat-label depth-layer-1">Total Members</div><div class="card-shine"></div></div>
      </div>
      <h2 style="font-size:20px;font-weight:700;margin-bottom:16px">Your Events</h2>
      ${events.length === 0 ? `
        <div class="empty-state">
          <div class="icon">📷</div>
          <h3>No events yet</h3>
          <p>Create your first event to start capturing memories.</p>
          <a class="btn btn-primary" href="/events/create" onclick="event.preventDefault(); navigate('/events/create')">Create Event</a>
        </div>` : `
        <div class="card-grid stagger-children">
          ${events.map(e => `
            <div class="event-card tilt-card card-3d depth-card" onclick="navigate('/events/${e.id}')">
              <div class="event-card-cover depth-layer-1">${e.is_public ? '🌐' : '🔒'}</div>
              <div class="event-card-body">
                <h3 class="depth-layer-2">${e.name}</h3>
                <div class="meta depth-layer-1">
                  <span>📅 ${formatDate(e.event_date)}</span>
                  <span>👥 ${e.member_count || 0}</span>
                  <span>📷 ${e.photo_count || 0}</span>
                </div>
              </div>
              <div class="card-shine"></div>
            </div>`).join('')}
        </div>`
      }
      ${events.length > 0 ? `
      <h2 style="font-size:20px;font-weight:700;margin-bottom:16px;margin-top:32px">Recent Activity</h2>
      <div class="card" style="margin-bottom:24px">
        <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)">
          <div class="live-dot"></div>
          <span style="font-size:14px;font-weight:500">${events[0]?.name}</span>
          <span style="font-size:13px;color:var(--muted-2);margin-left:auto">${events[0]?.photo_count || 0} photos · ${events[0]?.member_count || 1} members</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:12px 0">
          <span style="font-size:13px;color:var(--muted)">✨ AI tagging available on all photos</span>
          <span style="font-size:13px;color:var(--muted-2);margin-left:auto">${events.reduce((s, e) => s + (e.photo_count || 0), 0)} total photos</span>
        </div>
      </div>` : ''}
      <div style="margin-top:24px"><a class="btn btn-primary" href="/events/create" onclick="event.preventDefault(); navigate('/events/create')">+ Create New Event</a></div>
    `);
  } catch (err) {
    showToast(err.message, 'error');
    layout('/dashboard', '<div class="page-header"><h1>Dashboard</h1></div><p>Error loading data. Please try again.</p>');
  }
}

// ─── Events List ─────────────────────────────────────
async function renderEvents(app) {
  layout('/events', loading());
  try {
    const events = await loadEvents();
    layout('/events', `
      <div class="page-header"><h1>All Events</h1><p>Manage your events and memories.</p></div>
      ${events.length === 0 ? `
        <div class="empty-state">
          <div class="icon">📅</div>
          <h3>No events found</h3>
          <p>Create your first event to get started.</p>
          <a class="btn btn-primary" href="/events/create" onclick="event.preventDefault(); navigate('/events/create')">Create Event</a>
        </div>` : `
        <div class="card-grid stagger-children">
          ${events.map(e => `
            <div class="event-card tilt-card card-3d depth-card" onclick="navigate('/events/${e.id}')">
              <div class="event-card-cover depth-layer-1">${e.is_public ? '🌐' : '🔒'}</div>
              <div class="event-card-body">
                <h3 class="depth-layer-2">${e.name}</h3>
                <p style="font-size:13px;color:var(--muted);margin-bottom:8px">${e.description || 'No description'}</p>
                <div class="meta depth-layer-1">
                  <span>📅 ${formatDate(e.event_date)}</span>
                  <span>👥 ${e.member_count || 0}</span>
                  <span>📷 ${e.photo_count || 0}</span>
                </div>
              </div>
              <div class="card-shine"></div>
            </div>`).join('')}
        </div>`
      }
    `);
  } catch (err) {
    showToast(err.message, 'error');
    layout('/events', '<div class="page-header"><h1>Events</h1></div><p>Error loading events.</p>');
  }
}

// ─── Create Event ────────────────────────────────────
const THEMES = [
  { name: 'Classic Grid', layout: 'grid', style: 'classic', premium: false },
  { name: 'Modern Masonry', layout: 'masonry', style: 'modern', premium: false },
  { name: 'Timeline Story', layout: 'timeline', style: 'minimal', premium: true },
  { name: 'Slideshow', layout: 'slideshow', style: 'modern', premium: false },
  { name: 'Vintage Album', layout: 'grid', style: 'vintage', premium: true },
  { name: 'Bold Gallery', layout: 'masonry', style: 'bold', premium: true },
];

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', native: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', native: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', native: 'Deutsch' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', native: 'Italiano' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹', native: 'Português' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', native: '日本語' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', native: '한국어' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', native: '中文' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', native: 'العربية' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', native: 'हिन्दी' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱', native: 'Nederlands' },
];

const STORAGE_TIERS = [
  { name: 'Free', limit: '100 MB', price: '$0', color: 'var(--muted)' },
  { name: 'Pro', limit: '5 GB', price: '$9/mo', color: 'var(--text)' },
  { name: 'Business', limit: '50 GB', price: '$19/mo', color: 'var(--accent)' },
  { name: 'Enterprise', limit: '500 GB', price: 'Custom', color: 'var(--accent)' },
];

function renderCreateEvent(app) {
  layout('/events/create', `
    <div class="page-header"><h1>Create Event</h1><p>Set up a new event for your guests.</p></div>
    <div class="card" style="max-width:600px">
      <form id="create-event-form">
        <div class="form-group">
          <label>Event Name</label>
          <input type="text" id="event-name" placeholder="e.g., Sarah & Tom Wedding" required/>
        </div>
        <div class="form-group">
          <label>Description</label>
          <input type="text" id="event-desc" placeholder="A brief description of your event"/>
        </div>
        <div class="form-group">
          <label>Event Date</label>
          <input type="date" id="event-date" required/>
        </div>
        <div class="form-group">
          <label>Reveal Date</label>
          <input type="date" id="reveal-date"/>
          <span style="font-size:12px;color:var(--muted)">When photos become visible to guests. Leave empty for immediate reveal.</span>
        </div>
        <div class="form-group">
          <label>Photo Limit Per Guest</label>
          <input type="number" id="photo-limit" value="20" min="1"/>
        </div>
        <div class="form-group">
          <label>Album Theme</label>
          <div class="theme-picker" id="theme-picker">
            ${THEMES.map(t => `
              <div class="theme-option ${t.premium ? 'premium' : ''} ${t.name === 'Classic Grid' ? 'selected' : ''}" data-theme="${t.name}" data-layout="${t.layout}" data-style="${t.style}">
                <div class="theme-name">${t.name}</div>
                <div class="theme-style">${t.layout} · ${t.style}</div>
              </div>`).join('')}
          </div>
        </div>
        <div class="form-group">
          <label>Event Language</label>
          <div class="language-selector" id="lang-picker">
            ${LANGUAGES.map(l => `
              <div class="lang-option ${l.code === 'en' ? 'selected' : ''}" data-lang="${l.code}" style="cursor:pointer">
                <span class="lang-flag">${l.flag}</span>
                <span>${l.native}</span>
              </div>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:16px">
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" id="is-public"/> Make event publicly discoverable
          </label>
        </div>
        <button type="submit" class="btn btn-primary" style="justify-content:center">Create Event</button>
      </form>
    </div>`);

  document.getElementById('theme-picker').addEventListener('click', (e) => {
    const opt = e.target.closest('.theme-option');
    if (!opt) return;
    document.querySelectorAll('.theme-option').forEach(el => el.classList.remove('selected'));
    opt.classList.add('selected');
  });

  document.getElementById('lang-picker').addEventListener('click', (e) => {
    const opt = e.target.closest('.lang-option');
    if (!opt) return;
    document.querySelectorAll('.lang-option').forEach(el => el.classList.remove('selected'));
    opt.classList.add('selected');
  });

  document.getElementById('create-event-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Creating...';
    const selTheme = document.querySelector('.theme-option.selected');
    const selLang = document.querySelector('.lang-option.selected');
    try {
      const event = await createEvent({
        name: document.getElementById('event-name').value,
        description: document.getElementById('event-desc').value,
        event_date: document.getElementById('event-date').value,
        reveal_date: document.getElementById('reveal-date').value || null,
        photo_limit: parseInt(document.getElementById('photo-limit').value) || 20,
        is_public: document.getElementById('is-public').checked,
        album_theme: selTheme?.dataset.theme || 'Classic Grid',
        album_layout: selTheme?.dataset.layout || 'grid',
        album_style: selTheme?.dataset.style || 'classic',
        language: selLang?.dataset.lang || 'en',
      });
      showToast('Event created!', 'success');
      navigate(`/events/${event.id}`);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Create Event';
    }
  });
}

// ─── Event Detail ────────────────────────────────────
async function renderEventDetail(app, id) {
  layout(`/events/${id}`, loading());
  try {
    const { event: ev, role } = await getEvent(id);
    const photos = await loadPhotos(id);
    layout(`/events/${id}`, `
      <div class="page-header">
        <div style="display:flex;justify-content:space-between;align-items:start;flex-wrap:wrap;gap:12px">
          <div>
            <h1>${ev.name}</h1>
            <p>${ev.description || 'No description'}</p>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <span class="tag tag-ai">${ev.album_theme || 'Classic'}</span>
              <span class="tag" style="font-size:10px">${LANGUAGES.find(l => l.code === ev.language)?.flag || '🇬🇧'} ${ev.language?.toUpperCase() || 'EN'}</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-ghost btn-sm" href="/events/${id}/gallery" onclick="event.preventDefault(); navigate('/events/${id}/gallery')">📷 Gallery</a>
            <a class="btn btn-ghost btn-sm" href="/events/${id}/timeline" onclick="event.preventDefault(); navigate('/events/${id}/timeline')">📋 Timeline</a>
            <a class="btn btn-ghost btn-sm" href="/events/${id}/members" onclick="event.preventDefault(); navigate('/events/${id}/members')">👥 Members</a>
            ${role !== 'member' ? `<a class="btn btn-ghost btn-sm" href="/events/${id}/settings" onclick="event.preventDefault(); navigate('/events/${id}/settings')">⚙️ Settings</a>` : ''}
          </div>
        </div>
      </div>
      <div class="stats-grid stagger-children">
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${ev.member_count || 0}</div><div class="stat-label depth-layer-1">Members</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${ev.photo_count || 0}</div><div class="stat-label depth-layer-1">Photos</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${ev.photo_limit || '∞'}</div><div class="stat-label depth-layer-1">Limit Per Guest</div><div class="card-shine"></div></div>
        <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">${ev.reveal_date ? formatDate(ev.reveal_date) : 'Immediate'}</div><div class="stat-label depth-layer-1">Reveal Date</div><div class="card-shine"></div></div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <h3 style="margin-bottom:12px">Share Event</h3>
        <p style="font-size:14px;color:var(--muted);margin-bottom:12px">Share this link with guests to join your event:</p>
        <div style="display:flex;gap:8px">
          <input type="text" readonly value="${window.location.origin}/join/${ev.id}" style="flex:1;padding:10px 12px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:monospace;font-size:13px"/>
          <button class="btn btn-primary btn-sm" onclick="navigator.clipboard.writeText('${window.location.origin}/join/${ev.id}');showToast('Link copied!','success')">Copy</button>
        </div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:12px">QR Code</h3>
        <div class="qr-wrap">
          <div class="qr-code">
            <div style="text-align:center">
              <div style="font-size:32px;margin-bottom:8px">📱</div>
              <div>Scan to join</div>
              <div style="font-size:11px;margin-top:4px;color:var(--muted)">${window.location.origin}/join/${ev.id}</div>
              <a class="btn btn-primary btn-sm" href="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(window.location.origin + '/join/' + ev.id)}" target="_blank" style="margin-top:12px" onclick="showToast('QR code generated','success')">Generate QR</a>
            </div>
          </div>
        </div>
      </div>
    `);
  } catch (err) {
    showToast(err.message, 'error');
    layout(`/events/${id}`, '<div class="page-header"><h1>Event not found</h1></div>');
  }
}

// ─── Gallery ─────────────────────────────────────────
async function renderGallery(app, id) {
  layout(`/events/${id}/gallery`, loading());
  try {
    await getEvent(id);
    const photos = await loadPhotos(id);
    const ev = state.currentEvent;
    const activeTags = new Set();

    // Load existing tags for all photos
    const tagMap = {};
    await Promise.all(photos.map(async (p) => {
      try {
        const res = await api(`/api/ai?photo_id=${p.id}`);
        if (res.tags) tagMap[p.id] = res.tags;
      } catch {}
    }));
    const allTags = [...new Set(Object.values(tagMap).flat().map((t) => t.tag))];

    let viewMode = 'grid';
    async function renderGalleryView() {
      const galleryEl = document.querySelector('.gallery-wrap');
      if (!galleryEl) return;
      const filteredPhotos = activeTags.size > 0
        ? photos.filter(p => (tagMap[p.id] || []).some(t => activeTags.has(t.tag)))
        : photos;

      galleryEl.innerHTML = `
        <div class="page-header">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <h1>Gallery</h1>
              <p>${ev?.name || ''} — ${filteredPhotos.length} photos</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <div class="live-indicator"><span class="live-dot"></span> Live</div>
              <div class="view-toggle">
                <button class="${viewMode === 'grid' ? 'active' : ''}" data-view="grid">⊞</button>
                <button class="${viewMode === 'compact' ? 'active' : ''}" data-view="compact">⊟</button>
                <button class="${viewMode === 'masonry' ? 'active' : ''}" data-view="masonry">⋮</button>
              </div>
              <label class="btn btn-primary btn-sm" style="cursor:pointer">
                + Upload
                <input type="file" accept="image/*" style="display:none" class="upload-input" multiple/>
              </label>
              <button class="btn btn-ghost btn-sm" onclick="showPrintModal('${id}', [${filteredPhotos.map(p => `'${p.id}'`).join(',')}])">🖨️ Print</button>
            </div>
          </div>
        </div>
        ${allTags.length > 0 ? `
        <div class="tag-cloud" style="margin-bottom:16px">
          ${allTags.map(t => `
            <span class="tag tag-filter tag-ai ${activeTags.has(t) ? 'active' : ''}" data-tag="${t}">${t}</span>
          `).join('')}
          ${activeTags.size > 0 ? `<span class="tag tag-filter" onclick="document.querySelectorAll('.tag-filter.active').forEach(el=>el.classList.remove('active'));renderGalleryView()">✕ Clear</span>` : ''}
        </div>` : ''}
        ${filteredPhotos.length === 0 ? `
          <div class="empty-state">
            <div class="icon">📷</div>
            <h3>${activeTags.size > 0 ? 'No matching photos' : 'No photos yet'}</h3>
            <p>${activeTags.size > 0 ? 'Try selecting different tags.' : 'Upload photos to start building your event gallery.'}</p>
          </div>` : `
          <div class="gallery-grid ${viewMode}">
            ${filteredPhotos.map((p, idx) => `
              <div class="gallery-item tilt-card" style="position:relative">
                <img src="${p.thumbnail_url || p.url}" alt="${p.filename || 'Photo'}" loading="lazy" style="cursor:pointer" onclick="openLightbox('${id}', '${idx}')"/>
                <div class="overlay">
                  <span>${p.filename || 'Photo'}</span>
                  <span style="float:right">${p.user_id === state.user?.id ? '⬆️ You' : ''}</span>
                </div>
                ${tagMap[p.id] && tagMap[p.id].length > 0 ? `
                <div style="position:absolute;top:4px;left:4px;display:flex;gap:2px;flex-wrap:wrap">
                  ${tagMap[p.id].slice(0, 3).map(t => `<span class="tag tag-ai">${t.tag}</span>`).join('')}
                  ${tagMap[p.id].length > 3 ? `<span class="tag tag-ai">+${tagMap[p.id].length - 3}</span>` : ''}
                </div>` : `
                <div style="position:absolute;top:4px;right:4px">
                  <button class="tag tag-ai tag-filter" style="cursor:pointer;background:var(--surface-3)" onclick="event.stopPropagation();aiTagPhoto('${p.id}','${p.url}',this)">✨ AI Tag</button>
                </div>`}
              </div>`).join('')}
          </div>`
        }`;

      // Re-bind events
      galleryEl.querySelectorAll('.view-toggle button').forEach(btn => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.view;
          renderGalleryView();
        });
      });
      galleryEl.querySelectorAll('.upload-input').forEach(input => {
        input.addEventListener('change', async (e) => {
          for (const file of e.target.files) {
            try { await uploadPhoto(id, file); showToast(`Uploaded ${file.name}`, 'success'); } catch (err) { showToast(`Failed: ${err.message}`, 'error'); }
          }
          renderGallery(app, id);
        });
      });
      galleryEl.querySelectorAll('.tag-filter:not([data-tag])').forEach(el => el.addEventListener('click', () => {
        activeTags.clear();
        renderGalleryView();
      }));
      galleryEl.querySelectorAll('.tag-filter[data-tag]').forEach(el => {
        el.addEventListener('click', () => {
          const tag = el.dataset.tag;
          if (activeTags.has(tag)) activeTags.delete(tag); else activeTags.add(tag);
          renderGalleryView();
        });
      });
      if (window._3dRefresh) window._3dRefresh();
    }

    // Render initial
    document.querySelector('.main-content').innerHTML = '<div class="gallery-wrap"></div>';
    renderGalleryView();

    // Live polling for new photos (lightweight real-time)
    window._liveInterval?.unsubscribe?.();
    window._liveInterval?.clearInterval?.();
    if (window._liveInterval) clearInterval(window._liveInterval);
    window._liveInterval = setInterval(async () => {
      try {
        const data = await api(`/api/events/${id}/photos?t=${Date.now()}`);
        if (data.photos && data.photos.length !== state.photos.length) {
          state.photos = data.photos;
          renderGalleryView();
        }
      } catch {}
    }, 5000);
    window._clearLiveInterval = () => { if (window._liveInterval) { clearInterval(window._liveInterval); window._liveInterval = null; } };
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Timeline ─────────────────────────────────────────
async function renderGalleryIndex(app) {
  layout('/gallery', loading());
  try {
    const events = await loadEvents();
    layout('/gallery', `
      <div class="page-header"><h1>Gallery</h1><p>Open a live event gallery.</p></div>
      ${events.length === 0 ? `
        <div class="empty-state"><div class="icon"><i data-lucide="images"></i></div><h3>No galleries yet</h3><p>Create an event and upload photos to start a gallery.</p></div>
      ` : `
        <div class="card-grid">
          ${events.map((e) => `
            <div class="event-card" onclick="navigate('/events/${e.id}/gallery')">
              <div class="event-card-cover"><i data-lucide="images"></i></div>
              <div class="event-card-body">
                <h3>${escapeHtml(e.name)}</h3>
                <div class="meta"><span>${e.photo_count || 0} photos</span><span>${formatDate(e.event_date)}</span></div>
              </div>
            </div>
          `).join('')}
        </div>
      `}`);
    if (window.lucide) window.lucide.createIcons();
  } catch (e) {
    layout('/gallery', `<div class="empty-state"><h3>Could not load galleries</h3><p>${escapeHtml(e.message)}</p></div>`);
  }
}

async function renderTimeline(app, id) {
  layout(`/events/${id}/timeline`, loading());
  try {
    await getEvent(id);
    const { timeline } = await getTimeline(id);
    layout(`/events/${id}/timeline`, `
      <div class="page-header">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <h1>Event Timeline</h1>
            <p>${state.currentEvent?.name} — ${timeline.reduce((s, t) => s + t.photos.length, 0)} photos across ${timeline.length} segments</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="/events/${id}/gallery" onclick="event.preventDefault(); navigate('/events/${id}/gallery')">← Gallery</a>
        </div>
      </div>
      ${timeline.length === 0 ? `
        <div class="empty-state">
          <div class="icon">📋</div>
          <h3>No timeline data yet</h3>
          <p>Upload photos to build your event timeline.</p>
        </div>` : `
        <div class="timeline">
          ${timeline.map((seg, si) => `
            <div class="timeline-segment stagger-children">
              <div class="timeline-header">
                <span class="timeline-title">${seg.title}</span>
                <span class="timeline-meta">${seg.photos.length} photo${seg.photos.length !== 1 ? 's' : ''}</span>
              </div>
              <div class="timeline-photos">
                ${seg.photos.map((p, pi) => `
                  <img src="${p.thumbnail_url || p.url}" alt="${p.filename || 'Photo'}" loading="lazy"
                    onclick="navigate('/events/${id}/gallery')"/>
                `).join('')}
              </div>
            </div>`).join('')}
        </div>`
      }`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Lightbox ───────────────────────────────────────
window.openLightbox = function(eventId, photoIdx) {
  const photos = state.photos;
  if (!photos || !photos.length) return;
  let idx = parseInt(photoIdx);
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = `
    <button class="lightbox-close" onclick="this.closest('.lightbox-overlay').remove()">✕</button>
    <div class="lightbox-nav">
      <button onclick="document.querySelector('.lightbox-overlay').remove();window.openLightbox('${eventId}', ${idx - 1})" ${idx <= 0 ? 'disabled style="opacity:0.3"' : ''}>← Prev</button>
      <div class="lightbox-info">
        <span id="lightbox-counter">${idx + 1} / ${photos.length}</span>
      </div>
      <button onclick="document.querySelector('.lightbox-overlay').remove();window.openLightbox('${eventId}', ${idx + 1})" ${idx >= photos.length - 1 ? 'disabled style="opacity:0.3"' : ''}>Next →</button>
    </div>
    <img src="${photos[idx]?.url}" alt="${photos[idx]?.filename || 'Photo'}"/>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { overlay.remove(); }
    if (e.key === 'ArrowLeft' && idx > 0) { overlay.remove(); window.openLightbox(eventId, idx - 1); }
    if (e.key === 'ArrowRight' && idx < photos.length - 1) { overlay.remove(); window.openLightbox(eventId, idx + 1); }
  });
};

// ─── AI Tag Photo ─────────────────────────────────────
window.aiTagPhoto = async function(photoId, photoUrl, btn) {
  btn.textContent = '...'; btn.disabled = true;
  try {
    await aiTags(photoUrl, photoId);
    showToast('AI tags generated!', 'success');
    const evId = window.location.pathname.split('/')[2];
    renderGallery(document.getElementById('app'), evId);
  } catch (err) {
    showToast(err.message, 'error');
    btn.textContent = '✨ AI Tag'; btn.disabled = false;
  }
};

// ─── Print Modal ──────────────────────────────────────
window.showPrintModal = function(eventId, photoIds) {
  if (!photoIds || !photoIds.length) { showToast('No photos to print', 'warning'); return; }
  const modal = document.createElement('div');
  modal.className = 'lightbox-overlay';
  modal.style.alignItems = 'center';
  const sizes = [
    { name: '4×6', price: '$0.49', value: '4x6' },
    { name: '5×7', price: '$0.99', value: '5x7' },
    { name: '8×10', price: '$2.49', value: '8x10' },
    { name: 'Wallet', price: '$0.29', value: 'wallet' },
  ];
  let selectedSize = '4x6';
  let selectedFinish = 'glossy';
  let quantity = 1;

  function renderPrintModal() {
    const total = parseFloat(((sizes.find(s => s.value === selectedSize)?.price.replace('$','') || 0.49) * quantity * photoIds.length).toFixed(2));
    modal.innerHTML = `
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:32px;max-width:500px;width:100%;max-height:90vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <h2 style="font-size:20px">Order Prints</h2>
          <button style="background:none;border:none;color:var(--text);font-size:24px;cursor:pointer" onclick="this.closest('.lightbox-overlay').remove()">✕</button>
        </div>
        <p style="font-size:14px;color:var(--muted);margin-bottom:16px">${photoIds.length} photo${photoIds.length !== 1 ? 's' : ''} selected</p>
        <label style="font-size:14px;font-weight:600;margin-bottom:8px;display:block">Size</label>
        <div class="print-options">
          ${sizes.map(s => `
            <div class="print-option ${s.value === selectedSize ? 'selected' : ''}" data-value="${s.value}">
              <div class="print-size">${s.name}</div>
              <div class="print-price">${s.price} each</div>
            </div>`).join('')}
        </div>
        <div class="form-group">
          <label>Finish</label>
          <select id="print-finish" style="width:100%;padding:10px 14px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:14px">
            <option value="glossy" ${selectedFinish === 'glossy' ? 'selected' : ''}>Glossy</option>
            <option value="matte" ${selectedFinish === 'matte' ? 'selected' : ''}>Matte</option>
            <option value="lustre" ${selectedFinish === 'lustre' ? 'selected' : ''}>Lustre</option>
          </select>
        </div>
        <div class="form-group">
          <label>Quantity (copies per photo)</label>
          <input type="number" id="print-qty" value="${quantity}" min="1" max="50" style="width:100%;padding:10px 14px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:14px"/>
        </div>
        <div class="form-group">
          <label>Shipping Address</label>
          <textarea id="print-address" rows="2" style="width:100%;padding:10px 14px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:14px;resize:vertical" placeholder="Street, City, ZIP, Country"></textarea>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid var(--line);margin-top:12px">
          <span style="font-size:14px;color:var(--muted)">Total (${photoIds.length} photos × ${quantity} copies)</span>
          <span style="font-size:22px;font-weight:700">$${total}</span>
        </div>
        <button class="btn btn-primary" style="justify-content:center;width:100%;margin-top:12px" id="print-submit">Place Order</button>
      </div>`;

    modal.querySelectorAll('.print-option').forEach(el => {
      el.addEventListener('click', () => {
        modal.querySelectorAll('.print-option').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
        selectedSize = el.dataset.value;
        renderPrintModal();
      });
    });
    modal.querySelector('#print-finish')?.addEventListener('change', (e) => { selectedFinish = e.target.value; });
    modal.querySelector('#print-qty')?.addEventListener('input', (e) => { quantity = parseInt(e.target.value) || 1; renderPrintModal(); });
    modal.querySelector('#print-submit')?.addEventListener('click', async () => {
      const addr = modal.querySelector('#print-address')?.value || '';
      const btn = modal.querySelector('#print-submit');
      btn.disabled = true; btn.textContent = 'Placing order...';
      try {
        await createPrintOrder(eventId, photoIds, quantity, selectedSize, selectedFinish, addr);
        showToast('Print order placed!', 'success');
        modal.remove();
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Place Order';
      }
    });
  }
  renderPrintModal();
  document.body.appendChild(modal);
};

// ─── Members ─────────────────────────────────────────
async function renderMembers(app, id) {
  layout(`/events/${id}/members`, loading());
  try {
    await getEvent(id);
    const members = await loadMembers(id);
    layout(`/events/${id}/members`, `
      <div class="page-header">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <h1>Members</h1>
            <p>${members.length} member${members.length !== 1 ? 's' : ''}</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="document.getElementById('add-member-modal').style.display='grid'">+ Invite</button>
        </div>
      </div>
      <div class="card">
        ${members.map(m => `
          <div class="member-item">
            <div class="member-info">
              <div class="member-avatar">${(m.display_name || '?')[0].toUpperCase()}</div>
              <div>
                <div class="member-name">${m.display_name || 'Unknown'}</div>
                <div class="member-email">Role: ${m.role}</div>
              </div>
            </div>
            <div>
              <span class="badge badge-${m.role}">${m.role}</span>
              ${m.role !== 'owner' && state.currentRole === 'owner' ? `
                <button class="btn btn-ghost-danger btn-sm" style="margin-left:8px;padding:4px 8px;font-size:11px"
                  onclick="if(confirm('Remove this member?')){removeMember('${id}','${m.id}').then(()=>{showToast('Member removed','success');renderMembers(app,'${id}')}).catch(e=>showToast(e.message,'error'))}">Remove</button>` : ''}
            </div>
          </div>`).join('')}
      </div>

      <div class="modal-backdrop" id="add-member-modal" style="display:none" onclick="if(event.target===this)this.style.display='none'">
        <div class="modal" onclick="event.stopPropagation()">
          <h2>Invite Member</h2>
          <form id="invite-form">
            <div class="form-group">
              <label>Email</label>
              <input type="email" id="invite-email" placeholder="guest@example.com" required/>
            </div>
            <div class="form-group">
              <label>Display Name</label>
              <input type="text" id="invite-name" placeholder="Guest name"/>
            </div>
            <div class="form-group">
              <label>Role</label>
              <select id="invite-role" style="width:100%;padding:12px 16px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:15px">
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">Add Member</button>
          </form>
        </div>
      </div>`);

    document.getElementById('invite-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      btn.disabled = true; btn.textContent = 'Adding...';
      try {
        await addMember(id, document.getElementById('invite-email').value, document.getElementById('invite-name').value, document.getElementById('invite-role').value);
        showToast('Member added!', 'success');
        document.getElementById('add-member-modal').style.display = 'none';
        renderMembers(app, id);
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Add Member';
      }
    });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Event Settings ──────────────────────────────────
async function renderMembersIndex(app) {
  layout('/members', loading());
  try {
    const events = await loadEvents();
    layout('/members', `
      <div class="page-header"><h1>Members</h1><p>Manage people by event.</p></div>
      ${events.length === 0 ? `
        <div class="empty-state"><div class="icon"><i data-lucide="users"></i></div><h3>No events yet</h3><p>Create an event before inviting members.</p></div>
      ` : `
        <div class="card-grid">
          ${events.map((e) => `
            <div class="event-card" onclick="navigate('/events/${e.id}/members')">
              <div class="event-card-cover"><i data-lucide="users"></i></div>
              <div class="event-card-body">
                <h3>${escapeHtml(e.name)}</h3>
                <div class="meta"><span>${e.member_count || 0} members</span><span>${formatDate(e.event_date)}</span></div>
              </div>
            </div>
          `).join('')}
        </div>
      `}`);
    if (window.lucide) window.lucide.createIcons();
  } catch (e) {
    layout('/members', `<div class="empty-state"><h3>Could not load members</h3><p>${escapeHtml(e.message)}</p></div>`);
  }
}

async function renderEventSettings(app, id) {
  layout(`/events/${id}/settings`, loading());
  try {
    const { event: ev } = await getEvent(id);
    layout(`/events/${id}/settings`, `
      <div class="page-header"><h1>Event Settings</h1><p>Manage your event configuration.</p></div>
      <div class="card" style="max-width:600px">
        <form id="event-settings-form">
          <div class="form-group">
            <label>Event Name</label>
            <input type="text" id="edit-name" value="${ev.name}" required/>
          </div>
          <div class="form-group">
            <label>Description</label>
            <input type="text" id="edit-desc" value="${ev.description || ''}"/>
          </div>
          <div class="form-group">
            <label>Event Date</label>
            <input type="date" id="edit-date" value="${ev.event_date ? ev.event_date.slice(0,10) : ''}"/>
          </div>
          <div class="form-group">
            <label>Reveal Date</label>
            <input type="date" id="edit-reveal" value="${ev.reveal_date ? ev.reveal_date.slice(0,10) : ''}"/>
          </div>
          <div class="form-group">
            <label>Photo Limit Per Guest</label>
            <input type="number" id="edit-limit" value="${ev.photo_limit || 20}"/>
          </div>
          <div class="form-group">
            <label>Album Theme</label>
            <div class="theme-picker" id="edit-theme-picker">
              ${THEMES.map(t => `
                <div class="theme-option ${t.premium ? 'premium' : ''} ${(ev.album_theme || 'Classic Grid') === t.name ? 'selected' : ''}" data-theme="${t.name}" data-layout="${t.layout}" data-style="${t.style}">
                  <div class="theme-name">${t.name}</div>
                  <div class="theme-style">${t.layout} \u00B7 ${t.style}</div>
                </div>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label>Event Language</label>
            <div class="language-selector" id="edit-lang-picker">
              ${LANGUAGES.map(l => `
                <div class="lang-option ${(ev.language || 'en') === l.code ? 'selected' : ''}" data-lang="${l.code}" style="cursor:pointer">
                  <span class="lang-flag">${l.flag}</span>
                  <span>${l.native}</span>
                </div>`).join('')}
            </div>
          </div>
          <div style="margin-bottom:16px">
            <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
              <input type="checkbox" id="edit-public" ${ev.is_public ? 'checked' : ''}/> Make event publicly discoverable
            </label>
          </div>
          <button type="submit" class="btn btn-primary" style="justify-content:center">Save Changes</button>
        </form>
        <hr style="border:none;border-top:1px solid var(--line);margin:24px 0"/>
        <h3 style="color:var(--coral);margin-bottom:12px">Danger Zone</h3>
        <button class="btn btn-danger" onclick="if(confirm('Are you sure you want to delete this event? This cannot be undone.')){deleteEvent('${id}').then(()=>{showToast('Event deleted','info');navigate('/events')}).catch(e=>showToast(e.message,'error'))}">Delete Event</button>
      </div>`);

    document.getElementById('edit-theme-picker')?.addEventListener('click', (e) => {
      const opt = e.target.closest('.theme-option');
      if (!opt) return;
      document.querySelectorAll('#edit-theme-picker .theme-option').forEach(el => el.classList.remove('selected'));
      opt.classList.add('selected');
    });

    document.getElementById('edit-lang-picker')?.addEventListener('click', (e) => {
      const opt = e.target.closest('.lang-option');
      if (!opt) return;
      document.querySelectorAll('#edit-lang-picker .lang-option').forEach(el => el.classList.remove('selected'));
      opt.classList.add('selected');
    });

    document.getElementById('event-settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      btn.disabled = true; btn.textContent = 'Saving...';
      const selTheme = document.querySelector('#edit-theme-picker .theme-option.selected');
      const selLang = document.querySelector('#edit-lang-picker .lang-option.selected');
      try {
        await updateEvent(id, {
          name: document.getElementById('edit-name').value,
          description: document.getElementById('edit-desc').value,
          event_date: document.getElementById('edit-date').value,
          reveal_date: document.getElementById('edit-reveal').value || null,
          photo_limit: parseInt(document.getElementById('edit-limit').value) || 20,
          is_public: document.getElementById('edit-public').checked,
          album_theme: selTheme?.dataset.theme || ev.album_theme || 'Classic Grid',
          album_layout: selTheme?.dataset.layout || ev.album_layout || 'grid',
          album_style: selTheme?.dataset.style || ev.album_style || 'classic',
          language: selLang?.dataset.lang || ev.language || 'en',
        });
        showToast('Event updated!', 'success');
        btn.disabled = false; btn.textContent = 'Save Changes';
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Save Changes';
      }
    });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Profile ─────────────────────────────────────────
async function renderProfile(app) {
  layout('/profile', `
    <div class="page-header"><h1>Profile</h1><p>Manage your account information.</p></div>
    <div class="card" style="max-width:500px">
      <div style="text-align:center;margin-bottom:24px">
        <div style="width:80px;height:80px;border-radius:50%;background:var(--accent-soft);display:inline-grid;place-items:center;font-size:32px;font-weight:700;color:var(--accent)">${(state.user?.displayName || state.user?.email || '?')[0].toUpperCase()}</div>
      </div>
      <div class="form-group">
        <label>Display Name</label>
        <input type="text" id="profile-name" value="${state.user?.displayName || ''}" placeholder="Your name"/>
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" value="${state.user?.email || ''}" disabled style="opacity:0.5"/>
      </div>
      <button class="btn btn-primary" style="justify-content:center" onclick="updateProfile(document.getElementById('profile-name').value).then(()=>showToast('Profile updated','success')).catch(e=>showToast(e.message,'error'))">Save Profile</button>
    </div>`);
}

// ─── App Settings ────────────────────────────────────
function renderAppSettings(app) {
  const currentLang = localStorage.getItem('preferred_lang') || 'en';
  layout('/settings', `
    <div class="page-header"><h1>Settings</h1><p>Customize your experience.</p></div>
    <div class="card" style="max-width:500px">
      <div class="form-group">
        <label>Language</label>
        <div class="language-selector" id="settings-lang-picker">
          ${LANGUAGES.map(l => `
            <div class="lang-option ${currentLang === l.code ? 'selected' : ''}" data-lang="${l.code}" style="cursor:pointer">
              <span class="lang-flag">${l.flag}</span>
              <span>${l.native}</span>
              <span style="font-size:11px;color:var(--muted-2);margin-left:auto">${l.name}</span>
            </div>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label>Theme</label>
        <select id="settings-theme" style="width:100%;padding:12px 16px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:15px">
          <option value="dark">Dark (Default)</option>
          <option value="light">Light</option>
        </select>
      </div>
      <div style="margin-bottom:16px">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
          <input type="checkbox" id="settings-email-notif" checked/> Email notifications
        </label>
      </div>
      <div style="margin-bottom:16px">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
          <input type="checkbox" id="settings-push-notif" checked/> Push notifications
        </label>
      </div>
      <button class="btn btn-primary" style="justify-content:center" id="settings-save-btn">Save Settings</button>
    </div>
    <hr style="border:none;border-top:1px solid var(--line);margin:24px 0"/>
    <div class="card" style="max-width:500px">
      <h3 style="color:var(--coral);margin-bottom:12px">Danger Zone</h3>
      <button class="btn btn-ghost-danger" onclick="if(confirm('Delete your account? This cannot be undone.')){logout();showToast('Account deleted','info')}" style="width:100%;justify-content:center">Delete Account</button>
    </div>`);

  document.getElementById('settings-lang-picker')?.addEventListener('click', (e) => {
    const opt = e.target.closest('.lang-option');
    if (!opt) return;
    document.querySelectorAll('#settings-lang-picker .lang-option').forEach(el => el.classList.remove('selected'));
    opt.classList.add('selected');
  });

  document.getElementById('settings-save-btn')?.addEventListener('click', () => {
    const sel = document.querySelector('#settings-lang-picker .lang-option.selected');
    if (sel) localStorage.setItem('preferred_lang', sel.dataset.lang);
    showToast('Settings saved', 'success');
  });
}

// ─── Notifications ───────────────────────────────────
async function renderNotifications(app) {
  layout('/notifications', `
    <div class="page-header"><h1>Notifications</h1><p>Stay updated on your events.</p></div>
    <div class="card">
      <div class="empty-state">
        <div class="icon">🔔</div>
        <h3>No notifications yet</h3>
        <p>When someone uploads a photo, AI tags are generated, or a print order ships, you'll see it here.</p>
      </div>
      <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--line)">
        <h4 style="font-size:14px;font-weight:600;margin-bottom:12px">Notification Preferences</h4>
        <div style="margin-bottom:12px">
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" checked/> New photo uploads
          </label>
        </div>
        <div style="margin-bottom:12px">
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" checked/> AI tags generated
          </label>
        </div>
        <div style="margin-bottom:12px">
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox" checked/> Print order updates
          </label>
        </div>
        <div style="margin-bottom:12px">
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
            <input type="checkbox"/> Weekly digest email
          </label>
        </div>
      </div>
    </div>`);
}

// ─── Storage ─────────────────────────────────────────
async function renderStorage(app) {
  layout('/storage', `
    <div class="page-header"><h1>Storage</h1><p>Manage your uploaded media and data.</p></div>
    <div class="stats-grid stagger-children" style="margin-bottom:24px">
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">15 MB</div><div class="stat-label depth-layer-1">Used</div><div class="card-shine"></div></div>
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">100 MB</div><div class="stat-label depth-layer-1">Free Limit</div><div class="card-shine"></div></div>
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">15%</div><div class="stat-label depth-layer-1">Usage</div><div class="card-shine"></div></div>
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">2</div><div class="stat-label depth-layer-1">Events</div><div class="card-shine"></div></div>
    </div>
    <div class="card" style="max-width:600px;margin-bottom:24px">
      <h3 style="margin-bottom:16px">Storage Usage</h3>
      <div style="background:var(--surface-3);border-radius:999px;height:12px;overflow:hidden;margin-bottom:8px">
        <div style="width:15%;height:100%;background:var(--text);border-radius:999px;transition:width 0.5s"></div>
      </div>
      <p style="font-size:14px;color:var(--muted-2)">15 MB used of 100 MB (Free plan)</p>
    </div>
    <div class="card" style="max-width:600px">
      <h3 style="margin-bottom:16px">Upgrade Storage</h3>
      <p style="font-size:14px;color:var(--muted);margin-bottom:16px">Choose a plan that fits your needs. More storage, more privacy controls.</p>
      ${STORAGE_TIERS.map(t => `
        <div class="storage-tier ${t.name === 'Free' ? 'active' : ''}">
          <div>
            <div class="tier-name">${t.name}</div>
            <div class="tier-limit">${t.limit} storage</div>
          </div>
          <div style="text-align:right">
            <div class="tier-price">${t.price}</div>
            <button class="btn btn-sm ${t.name === 'Free' ? 'btn-ghost' : 'btn-primary'}" style="margin-top:4px;font-size:11px"
              onclick="${t.name === 'Free' ? "showToast('Already on free plan','info')" : `upgradeTier('${t.name.toLowerCase()}').then(()=>showToast('Plan updated to ${t.name}','success')).catch(e=>showToast(e.message,'error'))`}">
              ${t.name === 'Free' ? 'Current' : 'Upgrade'}
            </button>
          </div>
        </div>`).join('')}
    </div>
    <div class="card" style="max-width:600px;margin-top:24px">
      <h3 style="margin-bottom:16px">Privacy & Security</h3>
      <div style="margin-bottom:16px">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
          <input type="checkbox" checked/> End-to-end encryption for all uploads
        </label>
      </div>
      <div style="margin-bottom:16px">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
          <input type="checkbox"/> Auto-delete photos after 30 days
        </label>
      </div>
      <div style="margin-bottom:16px">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer">
          <input type="checkbox"/> Require face verification to view albums
        </label>
      </div>
      <div class="form-group">
        <label>Data Export</label>
        <button class="btn btn-ghost btn-sm" onclick="showToast('Data export requested. You will receive an email within 24 hours.','success')" style="width:100%;justify-content:center">Export All Data</button>
      </div>
    </div>`);
}

// ─── Billing ─────────────────────────────────────────
async function renderBilling(app) {
  layout('/billing', `
    <div class="page-header"><h1>Billing</h1><p>Manage your subscription.</p></div>
    <div class="stats-grid stagger-children">
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2" style="font-size:24px">Free</div><div class="stat-label depth-layer-1">Current Plan</div><div class="card-shine"></div></div>
      <div class="stat-card tilt-card card-3d depth-card"><div class="stat-value depth-layer-2">$0</div><div class="stat-label depth-layer-1">This Month</div><div class="card-shine"></div></div>
    </div>
    <h2 style="font-size:20px;font-weight:700;margin-bottom:16px">Available Plans</h2>
    <div class="pricing-grid stagger-children" style="margin-top:0">
      <div class="plan featured tilt-card card-3d depth-card">
        <div class="card-shine"></div>
        <h3 class="depth-layer-1">Pro</h3>
        <div class="price depth-layer-2">$9</div>
        <div class="price-sub">Per event</div>
        <ul>
          <li>Unlimited events</li>
          <li>500 photos per event</li>
          <li>5 GB storage</li>
          <li>AI photo tagging ✨</li>
          <li>Custom album themes</li>
          <li>Print delivery</li>
          <li>Downloads enabled</li>
        </ul>
        <a class="btn btn-primary btn-sm" href="#" onclick="event.preventDefault();upgradeTier('premium').then(()=>showToast('Plan updated to Pro','success')).catch(e=>showToast(e.message,'error'))" style="margin-top:16px;width:100%;display:flex">Upgrade to Pro</a>
      </div>
      <div class="plan tilt-card card-3d depth-card">
        <div class="card-shine"></div>
        <h3 class="depth-layer-1">Business</h3>
        <div class="price depth-layer-2">$19</div>
        <div class="price-sub">Per event</div>
        <ul>
          <li>Unlimited events</li>
          <li>Unlimited photos</li>
          <li>50 GB storage</li>
          <li>AI photo tagging ✨</li>
          <li>Premium themes</li>
          <li>Print delivery</li>
          <li>Multi-language events</li>
          <li>Priority support</li>
        </ul>
        <a class="btn btn-primary btn-sm" href="#" onclick="event.preventDefault();upgradeTier('business').then(()=>showToast('Plan updated to Business','success')).catch(e=>showToast(e.message,'error'))" style="margin-top:16px;width:100%;display:flex">Upgrade to Business</a>
      </div>
    </div>`);
}

// ─── Contact ─────────────────────────────────────────
function renderContact(app) {
  const isAuthed = !!state.user;
  if (isAuthed) {
    layout('/contact', `
      <div class="page-header"><h1>Contact Us</h1><p>We'd love to hear from you.</p></div>
      <div class="card" style="max-width:500px">
        <form id="contact-form">
          <div class="form-group">
            <label>Subject</label>
            <input type="text" id="contact-subject" placeholder="How can we help?" required/>
          </div>
          <div class="form-group">
            <label>Message</label>
            <textarea id="contact-message" rows="5" style="width:100%;padding:12px 16px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:15px;resize:vertical" placeholder="Tell us more..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="justify-content:center">Send Message</button>
        </form>
      </div>`);
    document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await sendContactMessage(
          document.getElementById('contact-subject').value,
          document.getElementById('contact-message').value
        );
        showToast('Message sent! We\'ll get back to you soon.', 'success');
        e.target.reset();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  } else {
    app.innerHTML = `
      <header class="header-fixed">
        <nav>
          <a href="/" class="brand" onclick="event.preventDefault(); navigate('/')"><span class="brand-icon"></span>OneRoll</a>
          <div class="nav-links">
            <a href="/features" onclick="event.preventDefault(); navigate('/features')">Features</a>
            <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
            <a href="/about" onclick="event.preventDefault(); navigate('/about')">About</a>
            <a href="/login" onclick="event.preventDefault(); navigate('/login')">Sign In</a>
            <a href="/signup" class="nav-cta" onclick="event.preventDefault(); navigate('/signup')">Get Started Free</a>
          </div>
        </nav>
      </header>
      <main style="padding-top:120px">
        <section style="text-align:center">
          <span class="section-label">Contact</span>
          <h2 class="section-title">Get in touch</h2>
          <p class="section-desc" style="margin:0 auto 32px">Have a question or feedback? We'd love to hear from you.</p>
          <div style="max-width:500px;margin:0 auto">
            <form id="contact-form">
              <div class="form-group"><input type="text" placeholder="Subject" required/></div>
              <div class="form-group"><textarea rows="5" style="width:100%;padding:12px 16px;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--text);font-family:inherit;font-size:15px;resize:vertical" placeholder="Your message..." required></textarea></div>
              <button type="submit" class="btn btn-primary" style="justify-content:center;width:100%">Send Message</button>
            </form>
          </div>
        </section>
        <footer>
          <div class="footer-inner">
            <span>© 2026 OneRoll.</span>
            <div class="footer-links">
              <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
              <a href="/about" onclick="event.preventDefault(); navigate('/about')">About</a>
              <a href="/privacy" onclick="event.preventDefault(); navigate('/privacy')">Privacy</a>
              <a href="/terms" onclick="event.preventDefault(); navigate('/terms')">Terms</a>
            </div>
          </div>
        </footer>
      </main>`;
    document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fields = e.target.querySelectorAll('input, textarea');
      try {
        await sendContactMessage(fields[0].value, fields[1].value);
        showToast('Message sent!', 'success');
        e.target.reset();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }
}

// ─── Static Pages (About, Privacy, Terms) ────────────
function renderStaticPage(app, title, content) {
  const isAuthed = !!state.user;
  if (isAuthed) {
    layout(path, `
      <div class="page-header"><h1>${title}</h1></div>
      <div class="card"><p style="color:var(--muted);line-height:1.8">${content}</p></div>`);
  } else {
    app.innerHTML = `
      <header class="header-fixed">
        <nav>
          <a href="/" class="brand" onclick="event.preventDefault(); navigate('/')"><span class="brand-icon"></span>OneRoll</a>
          <div class="nav-links">
            <a href="/features" onclick="event.preventDefault(); navigate('/features')">Features</a>
            <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
            <a href="/login" onclick="event.preventDefault(); navigate('/login')">Sign In</a>
            <a href="/signup" class="nav-cta" onclick="event.preventDefault(); navigate('/signup')">Get Started Free</a>
          </div>
        </nav>
      </header>
      <main style="padding-top:120px">
        <section>
          <span class="section-label">${title}</span>
          <h2 class="section-title">${title}</h2>
          <div style="margin-top:24px;color:var(--muted);line-height:1.8;max-width:720px;font-size:15px"><p>${content}</p></div>
        </section>
        <footer>
          <div class="footer-inner">
            <span>© 2026 OneRoll.</span>
            <div class="footer-links">
              <a href="/pricing" onclick="event.preventDefault(); navigate('/pricing')">Pricing</a>
              <a href="/about" onclick="event.preventDefault(); navigate('/about')">About</a>
              <a href="/contact" onclick="event.preventDefault(); navigate('/contact')">Contact</a>
              <a href="/privacy" onclick="event.preventDefault(); navigate('/privacy')">Privacy</a>
              <a href="/terms" onclick="event.preventDefault(); navigate('/terms')">Terms</a>
            </div>
          </div>
        </footer>
      </main>`;
  }
}

// ─── Forgot Password ─────────────────────────────────
function renderForgotPassword(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in">
        <div style="text-align:center;margin-bottom:16px"><span class="brand-icon-lg"></span></div>
        <h1>Reset password</h1>
        <p>Enter your email and we'll send you a reset link.</p>
        <form id="forgot-form">
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="forgot-email" placeholder="you@example.com" required/>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">Send Reset Link</button>
        </form>
        <div class="form-footer">
          Remember your password? <a href="/login" onclick="event.preventDefault(); navigate('/login')">Sign in</a>
        </div>
      </div>
    </div>`;

  let cooldown = 0;
  document.getElementById('forgot-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    if (cooldown > 0) {
      showToast(`Please wait ${cooldown}s before requesting again`, 'warning');
      return;
    }
    btn.disabled = true; btn.textContent = 'Sending...';
    try {
      await resetPassword(document.getElementById('forgot-email').value);
      showToast('Reset link sent! Check your email.', 'success');
      cooldown = 60;
      btn.textContent = `Resend in ${cooldown}s`;
      const timer = setInterval(() => {
        cooldown--;
        if (cooldown <= 0) { clearInterval(timer); btn.textContent = 'Send Reset Link'; btn.disabled = false; }
        else { btn.textContent = `Resend in ${cooldown}s`; }
      }, 1000);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Send Reset Link';
    }
  });
}

// ─── Reset Password (from email link) ────────────────
function renderResetPassword(app) {
  const params = new URLSearchParams(window.location.search);
  const tokenParam = params.get('token');
  const hash = window.location.hash;
  const hashParams = hash ? new URLSearchParams(hash.replace('#', '')) : null;
  const accessToken = hashParams?.get('access_token');
  const type = hashParams?.get('type');
  const hasToken = !!(tokenParam || (accessToken && type === 'recovery'));

  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in">
        <div style="text-align:center;margin-bottom:16px"><span class="brand-icon-lg"></span></div>
        <h1>${hasToken ? 'Set new password' : 'Reset password'}</h1>
        <p>${hasToken ? 'Enter your new password below.' : 'This reset link is invalid or has expired. Please request a new one.'}</p>
        ${hasToken ? `
        <form id="reset-form">
          <div class="form-group">
            <label>New Password</label>
            <input type="password" id="reset-password" placeholder="Min 8 characters" minlength="8" required autocomplete="new-password"/>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center">Update Password</button>
        </form>
        <div class="form-footer">
          <a href="/login" onclick="event.preventDefault(); navigate('/login')">Back to sign in</a>
        </div>` : `
        <a class="btn btn-primary" href="/forgot-password" onclick="event.preventDefault(); navigate('/forgot-password')" style="display:inline-flex;margin:0 auto">Request New Link</a>
        `}
      </div>
    </div>`;

  const form = document.getElementById('reset-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      const password = document.getElementById('reset-password').value;
      btn.disabled = true; btn.textContent = 'Updating...';
      try {
        if (accessToken && type === 'recovery') {
          // Supabase hash-based recovery flow
          state.token = accessToken;
          localStorage.setItem('token', accessToken);
          await api('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ password, action: 'update' }),
          });
        } else if (tokenParam) {
          // Custom token-based reset flow (our fallback email)
          await api('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ password, action: 'reset-with-token', token: tokenParam }),
          });
        } else {
          throw new Error('No valid reset token found');
        }
        showToast('Password updated!', 'success');
        navigate('/login');
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Update Password';
      }
    });
  }
}

// ─── Verify Email ─────────────────────────────────────
function renderVerifyEmail(app) {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in" style="text-align:center">
        <div style="margin-bottom:16px"><span class="brand-icon-lg"></span></div>
        <h1 style="margin-bottom:12px">Verify your email</h1>
        ${token ? `
          <p style="margin-bottom:24px">We're verifying your email address...</p>
          <div class="spinner" style="margin:0 auto"></div>
        ` : `
          <p style="margin-bottom:24px">No verification token found. The link may be invalid or expired.</p>
          <a class="btn btn-primary" href="/login" onclick="event.preventDefault(); navigate('/login')">Go to Login</a>
        `}
      </div>
    </div>`;

  if (token) {
    api('/api/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ action: 'verify', token }),
    }).then(data => {
      app.innerHTML = `
        <div class="auth-page">
          <div class="auth-card animate-in" style="text-align:center">
            <div style="margin-bottom:16px"><span class="brand-icon-lg"></span></div>
            <h1 style="margin-bottom:12px">Email verified!</h1>
            <p style="margin-bottom:24px">Your email has been verified successfully. You can now sign in.</p>
            <a class="btn btn-primary" href="/login" onclick="event.preventDefault(); navigate('/login')">Sign In</a>
          </div>
        </div>`;
    }).catch(err => {
      app.innerHTML = `
        <div class="auth-page">
          <div class="auth-card animate-in" style="text-align:center">
            <div style="margin-bottom:16px"><span class="brand-icon-lg"></span></div>
            <h1 style="margin-bottom:12px">Verification failed</h1>
            <p style="margin-bottom:24px">${err.message || 'The link may be invalid or expired.'}</p>
            <a class="btn btn-primary" href="/login" onclick="event.preventDefault(); navigate('/login')">Go to Login</a>
          </div>
        </div>`;
    });
  }
}

// ─── Invite Join ─────────────────────────────────────
function renderJoinEvent(app, eventId, authed) {
  if (!authed) {
    app.innerHTML = `
      <div class="auth-page">
        <div class="auth-card animate-in" style="text-align:center">
          <div style="margin-bottom:16px"><span class="brand-icon-lg"></span></div>
          <h1>Join event</h1>
          <p>Sign in or create an account to join this OneRoll event.</p>
          <div style="display:grid;gap:10px">
            <a class="btn btn-primary" href="/signup" onclick="event.preventDefault(); sessionStorage.setItem('pendingJoinEvent','${eventId}'); navigate('/signup')">Create Account</a>
            <a class="btn btn-ghost" href="/login" onclick="event.preventDefault(); sessionStorage.setItem('pendingJoinEvent','${eventId}'); navigate('/login')">Sign In</a>
          </div>
        </div>
      </div>`;
    return;
  }

  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card animate-in" style="text-align:center">
        <div class="loading" style="justify-content:center"><div class="spinner"></div><span>Joining event...</span></div>
      </div>
    </div>`;

  joinEvent(eventId)
    .then(() => {
      showToast('Event joined', 'success');
      navigate(`/events/${eventId}`);
    })
    .catch((e) => {
      app.innerHTML = `
        <div class="auth-page">
          <div class="auth-card animate-in" style="text-align:center">
            <div style="margin-bottom:16px"><span class="brand-icon-lg"></span></div>
            <h1>Unable to join</h1>
            <p>${escapeHtml(e.message || 'The invite link is invalid or expired.')}</p>
            <a class="btn btn-primary" href="/events" onclick="event.preventDefault(); navigate('/events')">Back to Events</a>
          </div>
        </div>`;
    });
}

// ─── 404 ─────────────────────────────────────────────
function renderNotFound(app) {
  const isAuthed = !!state.user;
  if (isAuthed) {
    layout('/404', `
      <div class="empty-state" style="min-height:60vh;display:flex;flex-direction:column;justify-content:center">
        <div class="icon">🔍</div>
        <h3>Page not found</h3>
        <p>The page you're looking for doesn't exist.</p>
        <a class="btn btn-primary" href="/dashboard" onclick="event.preventDefault(); navigate('/dashboard')" style="display:inline-flex;margin:0 auto">Go to Dashboard</a>
      </div>`);
  } else {
    app.innerHTML = `
      <div style="min-height:100vh;display:grid;place-items:center;padding:20px;text-align:center">
        <div>
          <div style="font-size:72px;font-weight:900;color:var(--accent);margin-bottom:16px">404</div>
          <h1 style="margin-bottom:8px">Page not found</h1>
          <p style="color:var(--muted);margin-bottom:24px">The page you're looking for doesn't exist.</p>
          <a class="btn btn-primary" href="/" onclick="event.preventDefault(); navigate('/')">Go Home</a>
        </div>
      </div>`;
  }
}
