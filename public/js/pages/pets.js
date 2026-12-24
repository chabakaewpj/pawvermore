function drawPets() {
  const q = $('filterSearch').value.trim().toLowerCase();
  const type = $('filterType').value;
  const gender = $('filterGender').value;
  const age = $('filterAge').value;
  const status = $('filterStatus').value;

  const filtered = petCache.filter((p) =>
    (!q || p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q)) &&
    (type === 'all' || p.type === type) &&
    (gender === 'all' || p.gender === gender) &&
    (status === 'all' || p.status === status) &&
    (age === 'all' ||
      (age === 'young' && p.age < 1) ||
      (age === 'adult' && p.age >= 1 && p.age <= 3) ||
      (age === 'senior' && p.age > 3)));

  $('petsCountBadge').textContent = `${filtered.length} ${t('items')}`;
  $('petsGrid').innerHTML = filtered.length
    ? filtered.map(createPetCardHTML).join('')
    : `<div class="col-12 text-center py-5 text-muted"><i class="bi bi-emoji-frown fs-1 d-block mb-2"></i>${t('no_match')}</div>`;
}

Page.init = () => {
  $('filterSearch').addEventListener('input', drawPets);
  ['filterType', 'filterGender', 'filterAge', 'filterStatus'].forEach((id) => $(id).addEventListener('change', drawPets));
};

Page.render = async () => {
  await loadPets();
  drawPets();
};
