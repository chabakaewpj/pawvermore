Page.render = async () => {
  const [pets, { members }] = await Promise.all([loadPets(), api('/stats')]);
  const count = (status) => pets.filter((p) => p.status === status).length;
  const stats = [
    { label: t('stat_total'), val: pets.length, icon: 'bi-hearts text-danger' },
    { label: t('status_available'), val: count('Available'), icon: 'bi-check-circle-fill text-success' },
    { label: t('stat_adopted_home'), val: count('Adopted'), icon: 'bi-house-heart-fill text-primary' },
    { label: t('stat_members'), val: members, icon: 'bi-people-fill text-warning' },
  ];
  $('homeStatsRow').innerHTML = stats.map((s) => `
    <div class="col-6 col-md-3">
      <div class="stat-card d-flex align-items-center gap-3">
        <i class="bi ${s.icon} fs-2"></i>
        <div>
          <div class="h4 fw-bold mb-0">${s.val}</div>
          <div class="small text-muted">${s.label}</div>
        </div>
      </div>
    </div>`).join('');

  $('featuredPetsGrid').innerHTML = pets.filter((p) => p.status === 'Available').slice(0, 4).map(createPetCardHTML).join('');
};
