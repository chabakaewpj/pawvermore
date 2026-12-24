Page.render = () => {
  if (!currentUser) return;
  $('contactName').value ||= currentUser.name;
  $('contactEmail').value ||= currentUser.email;
};

Page.init = () => {
  onSubmit('contactForm', async (form) => {
    const body = {
      name: $('contactName').value,
      email: $('contactEmail').value,
      subject: $('contactSubject').value,
      message: $('contactMessage').value,
    };
    await api('/messages', { method: 'POST', body });
    resetForm(form);
    showToast(t('message_sent'));
  });
};
