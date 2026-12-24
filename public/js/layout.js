// Shared navbar, footer, modals and toast, injected into every page.
document.getElementById('siteHeader').outerHTML = `<nav class="navbar navbar-expand-lg sticky-top py-2">
    <div class="container">
      <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="index.html">
        <!-- Original Pawvermore SVG Logo -->
        <svg width="38" height="38" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Pawvermore Logo">
          <rect width="64" height="64" rx="18" fill="#FF7A59"/>
          <path d="M32 48C39.5 48 44 43 44 37.5C44 33 40.5 30 37.5 30C35.2 30 33.8 31.3 32 32.8C30.2 31.3 28.8 30 26.5 30C23.5 30 20 33 20 37.5C20 43 24.5 48 32 48Z" fill="#FFF"/>
          <ellipse cx="20" cy="24" rx="4.5" ry="6" transform="rotate(-20 20 24)" fill="#FFF"/>
          <ellipse cx="28" cy="18" rx="4.5" ry="6" transform="rotate(-5 28 18)" fill="#FFF"/>
          <ellipse cx="36" cy="18" rx="4.5" ry="6" transform="rotate(5 36 18)" fill="#FFF"/>
          <ellipse cx="44" cy="24" rx="4.5" ry="6" transform="rotate(20 44 24)" fill="#FFF"/>
          <path d="M32 42.5C32 42.5 27.5 39.6 27.5 36.8C27.5 35.4 28.6 34.4 29.9 34.4C30.8 34.4 31.5 34.9 32 35.6C32.5 34.9 33.2 34.4 34.1 34.4C35.4 34.4 36.5 35.4 36.5 36.8C36.5 39.6 32 42.5 32 42.5Z" fill="#FFBE0B"/>
        </svg>
        <span style="color: var(--pm-text); letter-spacing: -0.5px;">Paw<span style="color: var(--pm-primary);">vermore</span></span>
      </a>

      <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-lg-1">
          <li class="nav-item">
            <a class="nav-link fw-medium" href="index.html" data-i18n="nav_home">หน้าแรก</a>
          </li>
          <li class="nav-item">
            <a class="nav-link fw-medium" href="pets.html" data-i18n="nav_pets">ค้นหาสัตว์เลี้ยง</a>
          </li>
          <li class="nav-item">
            <a class="nav-link fw-medium" href="tracking.html" data-i18n="nav_tracking">ติดตามคำขอ</a>
          </li>
          <li class="nav-item">
            <a class="nav-link fw-medium" href="contact.html" data-i18n="nav_contact">ติดต่อเจ้าหน้าที่</a>
          </li>
          <li class="nav-item" id="navAdminItem" style="display:none;">
            <a class="nav-link fw-semibold text-primary" href="admin.html">
              <i class="bi bi-speedometer2 me-1"></i><span data-i18n="nav_admin">ระบบผู้ดูแล</span>
            </a>
          </li>
        </ul>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <!-- Language Switcher -->
          <div class="btn-group btn-group-sm" role="group" aria-label="Language Switch">
            <button type="button" class="btn btn-outline-dark active" id="langThBtn" data-action="lang" data-lang="th">TH</button>
            <button type="button" class="btn btn-outline-dark" id="langEnBtn" data-action="lang" data-lang="en">EN</button>
          </div>

          <!-- Auth Buttons -->
          <div id="authGuestArea" class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-primary rounded-pill px-3" data-bs-toggle="modal" data-bs-target="#authModal" data-action="auth-tab" data-tab="login" data-i18n="btn_login">เข้าสู่ระบบ</button>
            <button class="btn btn-sm btn-pm-primary" data-bs-toggle="modal" data-bs-target="#authModal" data-action="auth-tab" data-tab="register" data-i18n="btn_register">สมัครสมาชิก</button>
          </div>

          <div id="authUserArea" class="dropdown" style="display:none;">
            <button class="btn btn-sm btn-light border rounded-pill dropdown-toggle d-flex align-items-center gap-2 px-3" data-bs-toggle="dropdown">
              <i class="bi bi-person-circle text-primary fs-6"></i>
              <span id="navUserName" class="fw-medium"></span>
              <span id="navUserRoleBadge" class="badge bg-secondary-subtle text-dark rounded-pill"></span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0 rounded-4">
              <li><a class="dropdown-item" href="profile.html"><i class="bi bi-person me-2"></i><span data-i18n="menu_profile">โปรไฟล์ของฉัน</span></a></li>
              <li><a class="dropdown-item" href="tracking.html"><i class="bi bi-clipboard-check me-2"></i><span data-i18n="nav_tracking">ติดตามคำขอ</span></a></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item text-danger" href="#" data-action="logout"><i class="bi bi-box-arrow-right me-2"></i><span data-i18n="btn_logout">ออกจากระบบ</span></a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </nav>`;

document.getElementById('siteFooter').outerHTML = `<footer class="bg-white border-top mt-5 pt-5 pb-4" style="box-shadow: 0 -4px 24px rgba(31, 36, 56, 0.03);">
    <div class="container">
      <div class="row g-4 pb-4 border-bottom">
        <!-- Brand & Description -->
        <div class="col-lg-4 col-md-6">
          <a class="d-inline-flex align-items-center gap-2 fw-bold text-decoration-none mb-3" href="index.html">
            <svg width="36" height="36" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Pawvermore Logo">
              <rect width="64" height="64" rx="18" fill="#FF7A59"/>
              <path d="M32 48C39.5 48 44 43 44 37.5C44 33 40.5 30 37.5 30C35.2 30 33.8 31.3 32 32.8C30.2 31.3 28.8 30 26.5 30C23.5 30 20 33 20 37.5C20 43 24.5 48 32 48Z" fill="#FFF"/>
              <ellipse cx="20" cy="24" rx="4.5" ry="6" transform="rotate(-20 20 24)" fill="#FFF"/>
              <ellipse cx="28" cy="18" rx="4.5" ry="6" transform="rotate(-5 28 18)" fill="#FFF"/>
              <ellipse cx="36" cy="18" rx="4.5" ry="6" transform="rotate(5 36 18)" fill="#FFF"/>
              <ellipse cx="44" cy="24" rx="4.5" ry="6" transform="rotate(20 44 24)" fill="#FFF"/>
              <path d="M32 42.5C32 42.5 27.5 39.6 27.5 36.8C27.5 35.4 28.6 34.4 29.9 34.4C30.8 34.4 31.5 34.9 32 35.6C32.5 34.9 33.2 34.4 34.1 34.4C35.4 34.4 36.5 35.4 36.5 36.8C36.5 39.6 32 42.5 32 42.5Z" fill="#FFBE0B"/>
            </svg>
            <span class="fs-4" style="color: var(--pm-text); letter-spacing: -0.5px;">Paw<span style="color: var(--pm-primary);">vermore</span></span>
          </a>
          <p class="text-muted small mb-3" style="max-width: 320px;" data-i18n="footer_desc">
            แพลตฟอร์มรับเลี้ยงสุนัขและแมวที่มุ่งมั่นมอบบ้านใหม่ที่อบอุ่นและปลอดภัย พร้อมข้อมูลสุขภาพและประวัติวัคซีนครบถ้วน
          </p>
          <div class="d-flex gap-2">
            <a href="#" class="btn btn-sm btn-light border rounded-circle d-inline-flex align-items-center justify-content-center" style="width:36px;height:36px;" aria-label="Facebook"><i class="bi bi-facebook text-primary"></i></a>
            <a href="#" class="btn btn-sm btn-light border rounded-circle d-inline-flex align-items-center justify-content-center" style="width:36px;height:36px;" aria-label="Instagram"><i class="bi bi-instagram text-danger"></i></a>
            <a href="#" class="btn btn-sm btn-light border rounded-circle d-inline-flex align-items-center justify-content-center" style="width:36px;height:36px;" aria-label="Line"><i class="bi bi-chat-dots-fill text-success"></i></a>
            <a href="#" class="btn btn-sm btn-light border rounded-circle d-inline-flex align-items-center justify-content-center" style="width:36px;height:36px;" aria-label="YouTube"><i class="bi bi-youtube text-danger"></i></a>
          </div>
        </div>

        <!-- Quick Navigation Links -->
        <div class="col-lg-2 col-md-6 col-6">
          <h6 class="fw-bold mb-3" style="color: var(--pm-text);" data-i18n="footer_links_title">เมนูหลัก</h6>
          <ul class="list-unstyled small d-flex flex-column gap-2 mb-0">
            <li><a href="index.html" class="text-muted text-decoration-none" data-i18n="nav_home">หน้าแรก</a></li>
            <li><a href="pets.html" class="text-muted text-decoration-none" data-i18n="nav_pets">ค้นหาสัตว์เลี้ยง</a></li>
            <li><a href="tracking.html" class="text-muted text-decoration-none" data-i18n="nav_tracking">ติดตามคำขอ</a></li>
            <li><a href="contact.html" class="text-muted text-decoration-none" data-i18n="nav_contact">ติดต่อเจ้าหน้าที่</a></li>
          </ul>
        </div>

        <!-- Adoption Info -->
        <div class="col-lg-3 col-md-6 col-6">
          <h6 class="fw-bold mb-3" style="color: var(--pm-text);" data-i18n="footer_hours_title">เวลาทำการศูนย์</h6>
          <ul class="list-unstyled small text-muted d-flex flex-column gap-2 mb-0">
            <li><i class="bi bi-clock me-2 text-warning"></i><span data-i18n="footer_hours_daily">เปิดบริการทุกวัน: 09:00 - 18:00</span></li>
            <li><i class="bi bi-shield-check me-2 text-success"></i><span data-i18n="footer_verified">ตรวจสุขภาพและฉีดวัคซีนครบถ้วน</span></li>
            <li><i class="bi bi-heart me-2 text-danger"></i><span data-i18n="footer_care">ดูแลและติดตามผลหลังรับเลี้ยง</span></li>
          </ul>
        </div>

        <!-- Contact Information -->
        <div class="col-lg-3 col-md-6">
          <h6 class="fw-bold mb-3" style="color: var(--pm-text);" data-i18n="footer_contact_title">ติดต่อเรา</h6>
          <ul class="list-unstyled small text-muted d-flex flex-column gap-2 mb-0">
            <li><i class="bi bi-geo-alt-fill text-danger me-2"></i>99/1 ถนนสุขุมวิท กรุงเทพมหานคร 10110</li>
            <li><i class="bi bi-telephone-fill text-success me-2"></i>02-123-4567</li>
            <li><i class="bi bi-envelope-fill text-primary me-2"></i>hello@pawvermore.org</li>
          </ul>
        </div>
      </div>

      <!-- Copyright Bar -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 pt-3 small text-muted">
        <div>© 2026 <strong style="color: var(--pm-text);">Pawvermore</strong>. <span data-i18n="footer_rights">สงวนลิขสิทธิ์ทั้งหมด</span></div>
        <div class="d-flex gap-3">
          <a href="contact.html" class="text-muted text-decoration-none" data-i18n="footer_privacy">นโยบายความเป็นส่วนตัว</a>
          <a href="contact.html" class="text-muted text-decoration-none" data-i18n="footer_terms">ข้อกำหนดการใช้งาน</a>
        </div>
      </div>
    </div>
  </footer>`;

document.body.insertAdjacentHTML('beforeend', `<!-- Pet Detail & Adoption Modal -->
  <div class="modal fade" id="petDetailModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <div class="modal-content border-0 rounded-4 overflow-hidden">
        <div class="modal-body p-0">
          <div class="row g-0">
            <div class="col-md-6 bg-light">
              <img id="detailImg" src="" class="w-100 h-100" style="min-height: 280px; object-fit: cover;" alt="Pet" />
            </div>
            <div class="col-md-6 p-4 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h3 class="fw-bold mb-0" id="detailName"></h3>
                  <span class="text-muted small" id="detailBreed"></span>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <span class="badge bg-info-subtle text-dark rounded-pill" id="detailType"></span>
                <span class="badge bg-warning-subtle text-dark rounded-pill" id="detailAge"></span>
                <span class="badge bg-secondary-subtle text-dark rounded-pill" id="detailGender"></span>
                <span class="badge rounded-pill" id="detailStatus"></span>
              </div>
              <p class="text-muted small mb-3" id="detailDesc"></p>
              <div class="bg-light rounded-3 p-2 mb-3 small">
                <div><strong><i class="bi bi-heart-pulse text-danger me-1"></i><span data-i18n="label_health">สุขภาพ</span>:</strong> <span id="detailHealth"></span></div>
                <div><strong><i class="bi bi-shield-check text-success me-1"></i><span data-i18n="label_vaccine">วัคซีน</span>:</strong> <span id="detailVaccine"></span></div>
              </div>

              <!-- Adoption Application Form -->
              <form id="adoptForm" novalidate class="mt-auto">
                <input type="hidden" id="adoptPetId" />
                <div id="adoptFormFields">
                  <div class="mb-2">
                    <input type="text" id="adoptHousing" maxlength="200" data-i18n-ph="ph_housing" class="form-control form-control-sm rounded-3" placeholder="ลักษณะที่อยู่อาศัย (เช่น บ้านเดี่ยว, คอนโด)" required />
                  </div>
                  <div class="mb-2">
                    <textarea id="adoptReason" maxlength="1000" data-i18n-ph="ph_reason" class="form-control form-control-sm rounded-3" rows="2" placeholder="เหตุผลที่ต้องการรับเลี้ยง..." required></textarea>
                  </div>
                  <button type="submit" class="btn btn-pm-primary w-100">
                    <i class="bi bi-heart-fill me-1"></i><span data-i18n="btn_submit_adopt">ยื่นคำขอรับเลี้ยง</span>
                  </button>
                </div>
                <div id="adoptUnavailableMsg" data-i18n="unavailable_msg" class="alert alert-secondary py-2 small mb-0 text-center" style="display:none;">
                  น้องตัวนี้มีผู้ขอรับเลี้ยงแล้วหรือถูกรับเลี้ยงไปแล้ว
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Auth Modal -->
  <div class="modal fade" id="authModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 rounded-4 p-3">
        <div class="modal-header border-0 pb-0">
          <ul class="nav nav-pills w-100 justify-content-center gap-2">
            <li class="nav-item"><button class="nav-link active" id="authTabLogin" data-action="auth-tab" data-tab="login" data-i18n="btn_login">เข้าสู่ระบบ</button></li>
            <li class="nav-item"><button class="nav-link" id="authTabRegister" data-action="auth-tab" data-tab="register" data-i18n="btn_register">สมัครสมาชิก</button></li>
          </ul>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <form id="loginForm" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-medium" data-i18n="label_email">อีเมล</label>
              <input type="email" id="loginEmail" class="form-control rounded-3" required />
            </div>
            <div class="mb-3">
              <label class="form-label small fw-medium" data-i18n="label_password">รหัสผ่าน</label>
              <input type="password" id="loginPassword" class="form-control rounded-3" required />
            </div>
            <button type="submit" class="btn btn-pm-primary w-100" data-i18n="btn_login">เข้าสู่ระบบ</button>
          </form>

          <form id="registerForm" novalidate style="display:none;">
            <div class="mb-2">
              <label class="form-label small fw-medium" data-i18n="label_fullname">ชื่อ-นามสกุล</label>
              <input type="text" id="regName" class="form-control rounded-3" required />
            </div>
            <div class="mb-2">
              <label class="form-label small fw-medium" data-i18n="label_email">อีเมล</label>
              <input type="email" id="regEmail" class="form-control rounded-3" required />
            </div>
            <div class="mb-2">
              <label class="form-label small fw-medium" data-i18n="label_phone">เบอร์โทรศัพท์</label>
              <input type="text" id="regPhone" class="form-control rounded-3" required />
            </div>
            <div class="mb-3">
              <label class="form-label small fw-medium" data-i18n="label_password">รหัสผ่าน</label>
              <input type="password" id="regPassword" class="form-control rounded-3" required minlength="6" />
            </div>
            <button type="submit" class="btn btn-pm-secondary w-100" data-i18n="btn_register">สมัครสมาชิก</button>
          </form>
        </div>
      </div>
    </div>
  </div>

  <!-- Toast Notification -->
  <div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div id="liveToast" class="toast align-items-center text-bg-dark border-0 rounded-4" role="alert">
      <div class="d-flex">
        <div class="toast-body" id="toastMsg"></div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  </div>`);
