Page.render = () => {
  if (!currentUser) {
    setAuthTab('login');
    modal('authModal').show();
  }
  $('profName').value = currentUser?.name || '';
  $('profEmail').value = currentUser?.email || '';
  $('profPhone').value = currentUser?.phone || '';
  $('profAddress').value = currentUser?.address || '';
};

Page.init = () => {
  onSubmit('profileForm', async (form) => {
    if (!currentUser) return Page.render();
    const body = { name: $('profName').value, phone: $('profPhone').value, address: $('profAddress').value };
    currentUser = await api('/auth/me', { method: 'PUT', body });
    form.classList.remove('was-validated');
    updateAuthUI();
    showToast(t('saved'));
  });
};
