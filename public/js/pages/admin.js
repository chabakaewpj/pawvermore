let data = { pets: [], apps: [], users: [], followups: [], messages: [], logs: [] };

const deleteButton = (action, id) =>
  `<button class="btn btn-sm btn-outline-danger rounded-pill" data-action="${action}" data-id="${id}" title="${t('remove')}" aria-label="${t('remove')}"><i class="bi bi-trash"></i></button>`;
const editButton = (action, id) =>
  `<button class="btn btn-sm btn-outline-primary rounded-pill me-1" data-action="${action}" data-id="${id}" title="${t('edit')}" aria-label="${t('edit')}"><i class="bi bi-pencil"></i></button>`;
const emptyRow = (cols) => `<tr><td colspan="${cols}" class="text-center text-muted py-3">${t('no_data')}</td></tr>`;

function drawStats() {
  const count = (status) => data.pets.filter((p) => p.status === status).length;
  const stats = [
    { label: t('stat_total'), val: data.pets.length, color: 'primary', icon: 'bi-hearts' },
    { label: t('status_available'), val: count('Available'), color: 'success', icon: 'bi-check-circle-fill' },
    { label: t('stat_pending'), val: data.apps.filter((a) => a.status === 'Pending').length, color: 'warning', icon: 'bi-hourglass-split' },
    { label: t('stat_success'), val: count('Adopted'), color: 'info', icon: 'bi-house-heart-fill' },
    { label: t('stat_all_members'), val: data.users.length, color: 'danger', icon: 'bi-people-fill' },
  ];
  $('adminStatsRow').innerHTML = stats.map((s) => `
    <div class="col-6 col-md-4 col-lg">
      <div class="stat-card border-start border-4 border-${s.color} h-100 d-flex align-items-center justify-content-between">
        <div>
          <div class="small text-muted fw-medium">${s.label}</div>
          <div class="h3 fw-bold mb-0 mt-1">${s.val}</div>
        </div>
        <i class="bi ${s.icon} fs-2 text-${s.color} opacity-75"></i>
      </div>
    </div>`).join('');
}

function drawTables() {
  const isAdmin = currentUser.role === 'admin';

  $('adminPetsBody').innerHTML = data.pets.map((p) => `
    <tr>
      <td><img src="${esc(p.image)}" data-fallback="${esc(p.name)}" class="rounded-3" style="width:48px;height:48px;object-fit:cover;" alt="" /></td>
      <td class="fw-semibold">${esc(p.name)}</td>
      <td>${p.type} / <span class="text-muted small">${esc(p.breed)}</span></td>
      <td>${esc(p.age)} ${t('year')} / ${genderText(p.gender)}</td>
      <td class="small">${esc(p.health)}<br/><span class="text-success">${esc(p.vaccine)}</span></td>
      <td><span class="badge rounded-pill ${statusBadgeClass(p.status)}">${statusText(p.status)}</span></td>
      <td class="text-end text-nowrap">${editButton('pet-edit', p.id)}${deleteButton('pet-delete', p.id)}</td>
    </tr>`).join('') || emptyRow(7);

  $('adminAppsBody').innerHTML = data.apps.map((a) => `
    <tr>
      <td class="fw-semibold">${esc(a.userName)}</td>
      <td>${esc(a.petName)}</td>
      <td class="small">${esc(a.reason)}<br/><span class="text-muted">${esc(a.housing)}</span></td>
      <td>${day(a.createdAt)}</td>
      <td><span class="badge rounded-pill ${statusBadgeClass(a.status)}">${statusText(a.status)}</span></td>
      <td class="text-end text-nowrap">
        ${a.status === 'Pending' ? `
          <button class="btn btn-sm btn-success rounded-pill me-1" data-action="app-status" data-id="${a.id}" data-status="Approved">${t('approve')}</button>
          <button class="btn btn-sm btn-danger rounded-pill me-1" data-action="app-status" data-id="${a.id}" data-status="Rejected">${t('reject')}</button>`
    : `<span class="text-muted small me-2">${t('done')}</span>`}
        ${isAdmin ? deleteButton('app-delete', a.id) : ''}
      </td>
    </tr>`).join('') || emptyRow(6);

  $('adminUsersBody').innerHTML = data.users.map((u) => {
    const locked = !isAdmin || u.id === currentUser.id;
    return `
    <tr>
      <td class="fw-semibold">${esc(u.name)}</td>
      <td>${esc(u.email)}</td>
      <td>${esc(u.phone || '-')}</td>
      <td><span class="badge bg-dark rounded-pill">${u.role}</span></td>
      <td class="text-nowrap">
        <select class="form-select form-select-sm rounded-pill w-auto d-inline-block me-1" data-user="${u.id}" ${locked ? 'disabled' : ''}>
          ${['customer', 'staff', 'admin'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
        ${locked ? '' : deleteButton('user-delete', u.id)}
      </td>
    </tr>`;
  }).join('');

  const adopted = data.pets.filter((p) => p.status === 'Adopted');
  $('followupPet').innerHTML = adopted.length
    ? adopted.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')
    : `<option value="">${t('no_adopted')}</option>`;

  $('adminFollowupsList').innerHTML = data.followups.map((f) => `
    <li class="list-group-item d-flex justify-content-between align-items-center gap-2">
      <div class="flex-grow-1"><strong>${esc(f.petName)}</strong>: ${esc(f.note)}</div>
      <span class="badge bg-light text-dark">${day(f.createdAt)}</span>
      <span class="text-nowrap">${editButton('followup-edit', f.id)}${deleteButton('followup-delete', f.id)}</span>
    </li>`).join('') || `<li class="list-group-item text-muted">${t('no_data')}</li>`;

  $('adminMessagesBody').innerHTML = data.messages.map((m) => `
    <tr>
      <td class="fw-semibold">${esc(m.name)}<br/><span class="small text-muted">${esc(m.email)}</span></td>
      <td>${esc(m.subject)}</td>
      <td class="small">${esc(m.message)}</td>
      <td>${day(m.createdAt)}</td>
      <td class="text-end">${deleteButton('message-delete', m.id)}</td>
    </tr>`).join('') || emptyRow(5);

  $('adminLogsList').innerHTML = data.logs.map((l) => `
    <li class="list-group-item d-flex justify-content-between align-items-center small gap-2">
      <span><i class="bi bi-dot text-primary fs-5 align-middle"></i>${esc(l.action)}</span>
      <span class="text-muted text-nowrap">${dateTime(l.createdAt)}</span>
    </li>`).join('');
}

Page.render = async () => {
  // The server enforces access too; this only hides the screen from non-staff.
  const section = $('view-admin');
  section.style.display = isStaff() ? '' : 'none';
  if (!isStaff()) {
    showToast(t('staff_only'));
    if (!currentUser) {
      setAuthTab('login');
      modal('authModal').show();
    }
    return;
  }
  const [pets, apps, users, followups, messages, logs] = await Promise.all(
    ['/pets', '/applications', '/users', '/followups', '/messages', '/logs'].map((path) => api(path))
  );
  data = { pets, apps, users, followups, messages, logs };
  drawStats();
  drawTables();
};

const PET_FIELDS = {
  name: 'formPetName', type: 'formPetType', gender: 'formPetGender', breed: 'formPetBreed', age: 'formPetAge',
  status: 'formPetStatus', health: 'formPetHealth', vaccine: 'formPetVaccine', image: 'formPetImage', desc: 'formPetDesc',
};

function openPetForm(pet) {
  resetForm($('petCrudForm'));
  $('editPetId').value = pet?.id || '';
  $('petFormTitle').textContent = t(pet ? 'edit_pet_title' : 'add_pet_title');
  if (pet) Object.entries(PET_FIELDS).forEach(([key, id]) => { $(id).value = pet[key]; });
  modal('petFormModal').show();
}

// DELETE helper shared by all admin tables.
const remover = (resource) => async (el) => {
  if (!confirm(t('confirm_delete'))) return;
  await api(`/${resource}/${el.dataset.id}`, { method: 'DELETE' });
  showToast(t('deleted'));
  await Page.render();
};

Object.assign(actions, {
  'admin-tab': (el) => {
    document.querySelectorAll('#adminTabs .nav-link').forEach((b) => b.classList.toggle('active', b === el));
    document.querySelectorAll('.admin-tab-pane').forEach((p) => { p.style.display = p.id === `admin-tab-${el.dataset.tab}` ? 'block' : 'none'; });
  },
  'pet-edit': async (el) => openPetForm(await api(`/pets/${el.dataset.id}`)),
  'pet-delete': remover('pets'),
  'app-delete': remover('applications'),
  'user-delete': remover('users'),
  'followup-delete': remover('followups'),
  'message-delete': remover('messages'),
  'app-status': async (el) => {
    await api(`/applications/${el.dataset.id}`, { method: 'PUT', body: { status: el.dataset.status } });
    showToast(t('saved'));
    await Page.render();
  },
  'followup-edit': async (el) => {
    const current = data.followups.find((f) => f.id === el.dataset.id);
    const note = prompt(t('prompt_followup'), current.note)?.trim();
    if (!note) return;
    await api(`/followups/${current.id}`, { method: 'PUT', body: { note } });
    showToast(t('saved'));
    await Page.render();
  },
});

Page.init = () => {
  $('addPetBtn').addEventListener('click', () => openPetForm());

  $('adminUsersBody').addEventListener('change', async (event) => {
    const select = event.target.closest('[data-user]');
    if (!select) return;
    await guard(async () => {
      await api(`/users/${select.dataset.user}`, { method: 'PUT', body: { role: select.value } });
      showToast(t('saved'));
    });
    await guard(Page.render);
  });

  onSubmit('petCrudForm', async () => {
    const body = Object.fromEntries(Object.entries(PET_FIELDS).map(([key, id]) => [key, $(id).value]));
    body.age = Number(body.age);
    const id = $('editPetId').value;
    await api(id ? `/pets/${id}` : '/pets', { method: id ? 'PUT' : 'POST', body });
    modal('petFormModal').hide();
    showToast(t('saved'));
    await Page.render();
  });

  onSubmit('followupForm', async (form) => {
    await api('/followups', { method: 'POST', body: { petId: $('followupPet').value, note: $('followupNote').value } });
    resetForm(form);
    showToast(t('saved'));
    await Page.render();
  });
};
