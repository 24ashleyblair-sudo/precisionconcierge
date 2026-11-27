// Precision Concierge - site interactions
(function () {
  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      toggle.textContent = open ? '✕' : '☰';
    });
  }

  // FAQ accordion (one open at a time, keyboard accessible)
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        o.querySelector('.faq-a').style.maxHeight = null;
        o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        var a = item.querySelector('.faq-a');
        a.style.maxHeight = a.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Scroll reveal
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Hide broken images so the gold-framed placeholder shows instead
  document.querySelectorAll('.frame img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.display = 'none'; });
  });

  // Pre-select service type from URL (?service=unpacking etc.)
  var params = new URLSearchParams(location.search);
  var svc = params.get('service');
  var sel = document.getElementById('service');
  if (svc && sel) {
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value === svc) sel.value = svc; });
  }

  // Remember where the visitor came from (Facebook, Instagram, Google...)
  // so the lead shows the right source in the Precision Concierge Hub.
  try {
    var utm = params.get('utm_source');
    if (utm) sessionStorage.setItem('pc_src', utm);
    else if (!sessionStorage.getItem('pc_src') && document.referrer) {
      var ref = new URL(document.referrer).hostname;
      if (ref && ref.indexOf('precisionconciergeservice.com') === -1) sessionStorage.setItem('pc_src', ref);
    }
  } catch (err) {}

  // Quote form
  // HOW IT WORKS: FORM_ENDPOINT is the Google Apps Script web app that saves
  // each request to Jerome's "Website Leads" Google Sheet and emails him.
  // The Precision Concierge Hub imports new rows from that Sheet.
  // If FORM_ENDPOINT is blank or the send fails, the visitor's email app opens
  // with everything pre-filled so no lead is lost.
  var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzLAndr_LuVCGGHpHMTNhVnrZkSFwQ5FphxFelOgqzBIPbgy0V6STEP_je18-KhLlk/exec'; // Apps Script web app (Jerome's Website Leads Sheet)
  var TO_EMAIL = 'info@precisionconciergeservice.com';
  var form = document.getElementById('quote-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var extras = data.getAll('specialty').join(', ') || 'None listed';
      var success = document.querySelector('.form-success');
      var btn = form.querySelector('button[type="submit"]');
      var src = '';
      try { src = sessionStorage.getItem('pc_src') || ''; } catch (err) {}

      function mailFallback() {
        var body = [
          'Name: ' + data.get('name'),
          'Email: ' + data.get('email'),
          'Phone: ' + data.get('phone'),
          'Service: ' + data.get('service'),
          'Moving from (city): ' + (data.get('from_city') || ''),
          'Moving to (city): ' + (data.get('to_city') || ''),
          'Home / office size: ' + (data.get('size') || ''),
          'Target move date: ' + (data.get('date') || ''),
          'Specialty items: ' + extras,
          '',
          'Details:',
          data.get('details') || ''
        ].join('\n');
        window.location.href = 'mailto:' + TO_EMAIL +
          '?subject=' + encodeURIComponent('Consultation Request - ' + data.get('name')) +
          '&body=' + encodeURIComponent(body);
        success.style.display = 'block';
      }

      if (!FORM_ENDPOINT) { mailFallback(); return; }

      var payload = new URLSearchParams();
      ['name', 'phone', 'email', 'service', 'date', 'from_city', 'to_city', 'size', 'details', 'company_website']
        .forEach(function (k) { payload.append(k, data.get(k) || ''); });
      payload.append('specialty', data.getAll('specialty').join(', '));
      payload.append('source', src);

      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: payload })
        .then(function () {
          form.reset();
          var msg = success.querySelector('p');
          if (msg) msg.textContent = 'Your request has been received. We will reach out shortly. For anything urgent, call (561) 713-5710.';
          success.style.display = 'block';
        })
        .catch(function () { mailFallback(); })
        .then(function () { if (btn) { btn.disabled = false; btn.textContent = 'Submit Inquiry'; } });
    });
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
