document.addEventListener('DOMContentLoaded', () => {
 const form = document.getElementById('contactForm');
 const statusEl = document.getElementById('form-status');
 document.getElementById('year-contact').textContent = new Date().getFullYear();
 form.addEventListener('submit', (e) => {
   e.preventDefault();
 
   statusEl.textContent = '';
   statusEl.className = 'form-status';
   document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
   let valid = true;

   const name = form.name.value.trim();
   if (name === '') {
     valid = false;
     document.getElementById('error-name').textContent = 'Le nom est requis.';
   }

   const email = form.email.value.trim();
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (email === '') {
     valid = false;
     document.getElementById('error-email').textContent = "L'email est requis.";
   } else if (!emailRegex.test(email)) {
     valid = false;
     document.getElementById('error-email').textContent = "Format d'email invalide.";
   }

   const message = form.message.value.trim();
   if (message === '') {
     valid = false;
     document.getElementById('error-message').textContent = 'Le message est requis.';
   }
   if (!valid) {
     statusEl.textContent = 'Veuillez corriger les erreurs ci-dessus.';
     statusEl.classList.add('error');
     return;
   }

   statusEl.textContent = 'Merci ! Votre message a été envoyé avec succès.';
   statusEl.classList.add('success');
   form.reset();
 });
});