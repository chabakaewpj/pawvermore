// Shared by every page: API client, authentication, language, pet cards and modals.
const $ = (id) => document.getElementById(id);
const store = {
  get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
  set(area, key, value) { try { window[area].setItem(key, value); } catch { /* storage blocked */ } },
  remove(area, key) { try { window[area].removeItem(key); } catch { /* storage blocked */ } },
};

let currentLang = store.get('localStorage', 'pawvermore_lang') === 'en' ? 'en' : 'th';
let authToken = store.get('sessionStorage', 'pawvermore_token');
let currentUser = null;
const page = document.body.dataset.page;
const Page = {}; // each pages/*.js file sets Page.render (and optionally Page.init)

const t = (key) => i18n[currentLang][key] || key;
const isStaff = () => currentUser && (currentUser.role === 'admin' || currentUser.role === 'staff');

// Escape every database value before putting it into innerHTML (prevents XSS).
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const day = (iso) => new Date(iso).toLocaleDateString(currentLang === 'th' ? 'th-TH' : 'en-GB');
const dateTime = (iso) => new Date(iso).toLocaleString(currentLang === 'th' ? 'th-TH' : 'en-GB');

// ================= API CLIENT =================
async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error(t('err_network'));
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && authToken) setSession(null, null); // expired token
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

// Run an async action and show any API error to the user.
async function guard(action) {
  try {
    await action();
  } catch (err) {
    showToast(err.message);
  }
}

function showToast(message) {
  $('toastMsg').textContent = message;
  bootstrap.Toast.getOrCreateInstance($('liveToast')).show();
}

const modal = (id) => bootstrap.Modal.getOrCreateInstance($(id));

// ================= FORM VALIDATION (DOM) =================
const PHONE = /^[0-9+\- ]{9,20}$/;

function validateForm(form) {
  form.querySelectorAll('input:not([type=password]):not([type=hidden]), textarea').forEach((el) => {
    el.value = el.value.trim();
  });
  form.querySelectorAll('[data-phone]').forEach((el) => {
    el.setCustomValidity(el.value && !PHONE.test(el.value) ? t('err_phone') : '');
  });
  const ok = form.checkValidity();
  form.classList.add('was-validated');
  if (!ok) {
    const bad = form.querySelector(':invalid');
    showToast(bad.validity.customError ? bad.validationMessage : t('err_required'));
    bad.focus();
  }
  return ok;
}

// Attach validate + submit handling, and block double submits.
function onSubmit(formId, handler) {
  const form = $(formId);
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.dataset.busy || !validateForm(form)) return;
    form.dataset.busy = '1';
    await guard(() => handler(form));
    delete form.dataset.busy;
  });
}

function resetForm(form) {
  form.reset();
  form.classList.remove('was-validated');
}

// ================= SESSION =================
function setSession(token, user) {
  authToken = token;
  currentUser = user;
  if (token) store.set('sessionStorage', 'pawvermore_token', token);
  else store.remove('sessionStorage', 'pawvermore_token');
  updateAuthUI();
}

function updateAuthUI() {
  // Bootstrap's d-flex uses !important, so toggle classes instead of style.display.
  $('authGuestArea').classList.toggle('d-flex', !currentUser);
  $('authGuestArea').classList.toggle('d-none', !!currentUser);
  $('authUserArea').style.display = currentUser ? 'block' : 'none';
  $('navAdminItem').style.display = isStaff() ? 'block' : 'none';
  if (currentUser) {
    $('navUserName').textContent = currentUser.name;
    $('navUserRoleBadge').textContent = currentUser.role;
  }
}

function setAuthTab(tab) {
  $('authTabLogin').classList.toggle('active', tab === 'login');
  $('authTabRegister').classList.toggle('active', tab === 'register');
  $('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  $('registerForm').style.display = tab === 'register' ? 'block' : 'none';
}

async function afterLogin({ token, user }, message) {
  setSession(token, user);
  modal('authModal').hide();
  showToast(message);
  await Page.render?.();
}

// ================= LANGUAGE =================
function applyLanguage() {
  document.documentElement.lang = currentLang;
  $('langThBtn').classList.toggle('active', currentLang === 'th');
  $('langEnBtn').classList.toggle('active', currentLang === 'en');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
}

// ================= PETS (cards + detail modal) =================
function statusBadgeClass(status) {
  if (status === 'Available' || status === 'Approved') return 'bg-success text-white';
  if (status === 'Pending') return 'bg-warning text-dark';
  return 'bg-secondary text-white';
}
const statusText = (status) => t(`status_${status.toLowerCase()}`);
const genderText = (gender) => t(gender === 'Male' ? 'gender_male' : 'gender_female');
const placeholderImage = (name) => `https://placehold.co/400x300/ff7a59/ffffff?text=${encodeURIComponent(name)}`;

// Broken images fall back to a placeholder (no inline onerror, so the CSP stays strict).
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img.tagName === 'IMG' && img.dataset.fallback) {
    img.src = placeholderImage(img.dataset.fallback);
    delete img.dataset.fallback;
  }
}, true);

let petCache = [];

async function loadPets() {
  petCache = await api('/pets');
  return petCache;
}

function createPetCardHTML(pet) {
  return `
    <div class="col-12 col-sm-6 col-lg-3">
      <div class="pet-card d-flex flex-column">
        <div class="pet-img-wrap">
          <img src="${esc(pet.image)}" data-fallback="${esc(pet.name)}" alt="${esc(pet.name)}" />
          <span class="status-badge ${statusBadgeClass(pet.status)}">${statusText(pet.status)}</span>
        </div>
        <div class="p-3 d-flex flex-column flex-grow-1">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <h5 class="fw-bold mb-0">${esc(pet.name)}</h5>
            <span class="badge bg-light text-dark border rounded-pill">${pet.type === 'Dog' ? '🐶' : '🐱'}</span>
          </div>
          <div class="text-muted small mb-2">${esc(pet.breed)}</div>
          <div class="d-flex gap-2 small text-muted mb-3">
            <span><i class="bi bi-calendar3 me-1"></i>${esc(pet.age)} ${t('year')}</span>
            <span><i class="bi bi-gender-ambiguous me-1"></i>${genderText(pet.gender)}</span>
          </div>
          <button class="btn btn-sm btn-outline-primary rounded-pill mt-auto w-100" data-action="pet-detail" data-id="${esc(pet.id)}">
            ${t('view_details')}
          </button>
        </div>
      </div>
    </div>`;
}

async function openPetDetail(id) {
  const pet = await api(`/pets/${id}`);
  const img = $('detailImg');
  img.dataset.fallback = pet.name;
  img.src = pet.image;
  $('detailName').textContent = pet.name;
  $('detailBreed').textContent = pet.breed;
  $('detailType').textContent = t(pet.type === 'Dog' ? 'type_dog' : 'type_cat');
  $('detailAge').textContent = `${pet.age} ${t('year')}`;
  $('detailGender').textContent = genderText(pet.gender);
  $('detailStatus').textContent = statusText(pet.status);
  $('detailStatus').className = `badge rounded-pill ${statusBadgeClass(pet.status)}`;
  $('detailDesc').textContent = pet.desc;
  $('detailHealth').textContent = pet.health;
  $('detailVaccine').textContent = pet.vaccine;
  $('adoptPetId').value = pet.id;
  resetForm($('adoptForm'));
  $('adoptPetId').value = pet.id;
  $('adoptFormFields').style.display = pet.status === 'Available' ? 'block' : 'none';
  $('adoptUnavailableMsg').style.display = pet.status === 'Available' ? 'none' : 'block';
  modal('petDetailModal').show();
}

// ================= GLOBAL EVENTS =================
const actions = {
  lang: (el) => {
    currentLang = el.dataset.lang;
    store.set('localStorage', 'pawvermore_lang', currentLang);
    applyLanguage();
    return Page.render?.();
  },
  'auth-tab': (el) => setAuthTab(el.dataset.tab),
  logout: () => {
    setSession(null, null);
    location.href = 'index.html';
  },
  'pet-detail': (el) => openPetDetail(el.dataset.id),
};

// Event delegation: one listener handles every element with data-action.
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || !actions[el.dataset.action]) return;
  if (el.tagName === 'A') event.preventDefault();
  guard(async () => actions[el.dataset.action](el));
});

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelector(`#mainNav a[href="${page === 'home' ? 'index' : page}.html"]`)?.classList.add('active');
  $('regPhone').dataset.phone = '1';
  if ($('profPhone')) $('profPhone').dataset.phone = '1';

  onSubmit('loginForm', async (form) => {
    const data = await api('/auth/login', { method: 'POST', body: { email: $('loginEmail').value, password: $('loginPassword').value } });
    resetForm(form);
    await afterLogin(data, t('welcome') + data.user.name);
    if (isStaff() && page !== 'admin') location.href = 'admin.html';
  });

  onSubmit('registerForm', async (form) => {
    const body = { name: $('regName').value, email: $('regEmail').value, phone: $('regPhone').value, password: $('regPassword').value };
    const data = await api('/auth/register', { method: 'POST', body });
    resetForm(form);
    await afterLogin(data, t('registered'));
  });

  onSubmit('adoptForm', async (form) => {
    if (!currentUser) {
      modal('petDetailModal').hide();
      setAuthTab('login');
      modal('authModal').show();
      showToast(t('login_first'));
      return;
    }
    const body = { petId: $('adoptPetId').value, housing: $('adoptHousing').value, reason: $('adoptReason').value };
    await api('/applications', { method: 'POST', body });
    resetForm(form);
    modal('petDetailModal').hide();
    showToast(t('applied'));
    await Page.render?.();
  });

  applyLanguage();
  await guard(async () => {
    if (authToken) currentUser = await api('/auth/me');
  });
  updateAuthUI();
  await guard(async () => {
    Page.init?.();
    await Page.render?.();
  });
});
