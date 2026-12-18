/* Les Elles de l'Oiseau Bleu · scripts de la page
   Écran d'entrée (2 s puis rideau), fondu du hero, en-tête, menu mobile,
   apparitions, aperçu des événements, visionneuse des espaces, formulaire. */
(function () {
  'use strict';
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* Écran d'entrée */
  var loader = document.getElementById('loader');
  function demarrerHero() { document.dispatchEvent(new CustomEvent('oiseau:rideau')); }
  if (!loader || calme) {
    if (loader) loader.remove();
    document.body.classList.remove('est-verrouille');
    demarrerHero();
  } else {
    setTimeout(function () {
      loader.classList.add('est-parti');
      document.body.classList.remove('est-verrouille');
      setTimeout(function () { loader.remove(); }, 950);
      demarrerHero();
    }, 2000);
  }

  /* Hero : trois photos en fondu */
  var slides = document.querySelectorAll('.hero__slide');
  var points = document.querySelectorAll('.hero__points span');
  var courant = 0;
  document.addEventListener('oiseau:rideau', function () {
    if (calme || slides.length < 2) return;
    setInterval(function () {
      slides[courant].classList.remove('est-active');
      points[courant] && points[courant].classList.remove('est-actif');
      courant = (courant + 1) % slides.length;
      slides[courant].classList.add('est-active');
      points[courant] && points[courant].classList.add('est-actif');
    }, 5500);
  }, { once: true });

  /* En-tête collé et lien courant */
  var entete = document.getElementById('entete');
  function surDefilement() { entete.classList.toggle('est-colle', window.scrollY > 40); }
  surDefilement();
  window.addEventListener('scroll', surDefilement, { passive: true });

  var liens = Array.prototype.slice.call(document.querySelectorAll('.menu a'));
  if ('IntersectionObserver' in window) {
    var obsMenu = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        liens.forEach(function (a) { a.classList.toggle('est-courant', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obsMenu.observe(s); });
  }

  /* Menu mobile */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  function fermerMenu() {
    menu.classList.remove('est-ouvert');
    entete.classList.remove('menu-ouvert');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', function () {
    var ouvert = menu.classList.toggle('est-ouvert');
    entete.classList.toggle('menu-ouvert', ouvert);
    burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  });
  liens.forEach(function (a) { a.addEventListener('click', fermerMenu); });

  /* Apparitions au défilement */
  var reveles = document.querySelectorAll('.revele');
  if (calme || !('IntersectionObserver' in window)) {
    reveles.forEach(function (el) { el.classList.add('est-visible'); });
  } else {
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('est-visible'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveles.forEach(function (el, i) {
      el.style.transitionDelay = (i % 5) * 70 + 'ms';
      obs.observe(el);
    });
  }

  /* Événements : la photo de gauche suit la ligne survolée */
  var apercu = document.getElementById('apercu-evenement');
  document.querySelectorAll('.programme li').forEach(function (li) {
    li.addEventListener('mouseenter', function () {
      var src = li.getAttribute('data-photo');
      if (!apercu || apercu.getAttribute('src') === src) return;
      apercu.style.opacity = '0';
      setTimeout(function () { apercu.src = src; apercu.style.opacity = '1'; }, 180);
    });
  });

  /* Visionneuse des espaces : la photo entière, jamais recadrée */
  var boutons = Array.prototype.slice.call(document.querySelectorAll('[data-visionneuse]'));
  var vis = document.getElementById('visionneuse');
  var visImg = document.getElementById('visionneuse-img');
  var visLeg = document.getElementById('visionneuse-legende');
  var index = 0;
  function montrer(i) {
    index = (i + boutons.length) % boutons.length;
    visImg.src = boutons[index].getAttribute('data-visionneuse');
    visImg.alt = boutons[index].getAttribute('data-legende');
    visLeg.textContent = boutons[index].getAttribute('data-legende');
  }
  function ouvrir(i) { montrer(i); vis.hidden = false; document.body.style.overflow = 'hidden'; vis.querySelector('.visionneuse__fermer').focus(); }
  function fermer() { vis.hidden = true; document.body.style.overflow = ''; boutons[index].focus(); }
  boutons.forEach(function (b, i) { b.addEventListener('click', function () { ouvrir(i); }); });
  vis.querySelector('.visionneuse__fermer').addEventListener('click', fermer);
  vis.querySelector('.visionneuse__nav--prec').addEventListener('click', function () { montrer(index - 1); });
  vis.querySelector('.visionneuse__nav--suiv').addEventListener('click', function () { montrer(index + 1); });
  vis.addEventListener('click', function (e) { if (e.target === vis) fermer(); });
  document.addEventListener('keydown', function (e) {
    if (vis.hidden) return;
    if (e.key === 'Escape') fermer();
    if (e.key === 'ArrowLeft') montrer(index - 1);
    if (e.key === 'ArrowRight') montrer(index + 1);
  });

  /* Formulaire de questions : maquette, rien n'est envoyé */
  var form = document.getElementById('formulaire');
  var retour = document.getElementById('formulaire-retour');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      retour.textContent = 'Merci de remplir les quatre champs.';
      form.reportValidity();
      return;
    }
    retour.textContent = 'Merci, votre message est bien parti. Nous vous répondons au plus vite.';
    form.reset();
  });
})();
