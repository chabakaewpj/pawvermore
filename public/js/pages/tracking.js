let myApps = [];

Page.render = async () => {
  $('trackingGuestAlert').classList.toggle('d-none', !!currentUser);
  $('trackingGuestAlert').classList.toggle('d-flex', !currentUser);
  $('trackingContent').style.display = currentUser ? 'block' : 'none';
  if (!currentUser) return;

  myApps = await api('/applications/mine');
  $('myApplicationsBody').innerHTML = myApps.length
    ? myApps.map((a) => `
      <tr>
        <td class="fw-semibold">${esc(a.petName)}</td>
        <td>${day(a.createdAt)}</td>
        <td class="small text-muted">${esc(a.reason)}</td>
        <td><span class="badge rounded-pill ${statusBadgeClass(a.status)}">${statusText(a.status)}</span></td>
        <td class="text-end text-nowrap">${a.status === 'Pending' ? `
          <button class="btn btn-sm btn-outline-primary rounded-pill me-1" data-action="app-edit" data-id="${a.id}">${t('edit')}</button>
          <button class="btn btn-sm btn-outline-danger rounded-pill" data-action="app-cancel" data-id="${a.id}">${t('cancel_request')}</button>` : ''}
        </td>
      </tr>`).join('')
    : `<tr><td colspan="5" class="text-center text-muted py-3">${t('no_apps')}</td></tr>`;

  const approved = myApps.filter((a) => a.status === 'Approved');
  $('myHistoryRow').innerHTML = approved.length
    ? approved.map((a) => `
      <div class="col-md-4">
        <div class="border rounded-4 p-3 d-flex align-items-center gap-3">
          <img src="${esc(a.petImage)}" data-fallback="${esc(a.petName)}" class="rounded-3" style="width:64px;height:64px;object-fit:cover;" alt="" />
          <div>
            <div class="fw-bold">${esc(a.petName)}</div>
            <div class="small text-muted">${day(a.createdAt)}</div>
          </div>
        </div>
      </div>`).join('')
    : `<div class="col-12 text-muted small">${t('no_history')}</div>`;
};

Object.assign(actions, {
  'app-edit': (el) => {
    const app = myApps.find((a) => a.id === el.dataset.id);
    resetForm($('appEditForm'));
    $('editAppId').value = app.id;
    $('editHousing').value = app.housing;
    $('editReason').value = app.reason;
    modal('appEditModal').show();
  },
  'app-cancel': async (el) => {
    if (!confirm(t('confirm_delete'))) return;
    await api(`/applications/${el.dataset.id}`, { method: 'DELETE' });
    showToast(t('deleted'));
    await Page.render();
  },
});

Page.init = () => {
  onSubmit('appEditForm', async () => {
    await api(`/applications/${$('editAppId').value}`, { method: 'PUT', body: { housing: $('editHousing').value, reason: $('editReason').value } });
    modal('appEditModal').hide();
    showToast(t('saved'));
    await Page.render();
  });
};
