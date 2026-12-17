function openFooterModal(id){
  document.querySelectorAll('.fmodal-content').forEach(function(el){ el.style.display = 'none'; });
  var target = document.getElementById('fmc-' + id);
  if (target) target.style.display = 'block';
  document.getElementById('fmodalOverlay').classList.add('show');
  document.body.classList.add('fmodal-lock');
}
function closeFooterModal(){
  document.getElementById('fmodalOverlay').classList.remove('show');
  document.body.classList.remove('fmodal-lock');
}
document.getElementById('fmodalOverlay').addEventListener('click', function(e){
  if (e.target === this) closeFooterModal();
});
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape') closeFooterModal();
});
