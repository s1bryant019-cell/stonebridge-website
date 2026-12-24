(function () {
  var VERSION = '20260924headerfix3';

  function pageName() {
    var path = (window.location.pathname || '').split('/').pop().toLowerCase();
    return path || 'index.html';
  }

  function activeKey() {
    var page = pageName();
    if (page === 'about.html') return 'about';
    if (page === 'new-clients.html' || page === 'new-clients') return 'new-clients';
    if (page === 'team.html' || page === 'team-founder.html' || page === 'team-jasmine-wilson.html') return 'team';
    if ([
      'services.html','psychotherapy.html','individual-therapy.html','adult-therapy.html','adolescent-therapy.html','couples-therapy.html',
      'family-therapy.html','parent-support.html','group-therapy.html','assessment.html'
    ].indexOf(page) !== -1) return 'services';
    if (page === 'fees-insurance.html') return 'fees';
    if (page === 'contact.html') return 'new-clients';
    if (page === 'forensic.html') return 'forensic';
    if (page === 'for-clinicians.html' || page === 'assessment-report-support.html' || page === 'external-clinical-supervision.html' || page === 'individual-clinical-consultation.html' || page === 'academic-scholarly-review.html' || page === 'professional-education-speaking.html') return 'professionals';
    if (page === 'careers.html' || page === 'careers') return 'careers';
    if (page === 'portal.html') return 'portal';
    return '';
  }

  function navLink(href, label, key, active) {
    var current = key && key === active;
    return '<a href="' + href + '"' + (current ? ' class="active" aria-current="page"' : '') + '>' + label + '</a>';
  }

  function canonicalHeader() {
    var active = activeKey();
    return [
      '<header class="site-header compact-site-header sb-global-header">',
      '  <div class="container nav">',
      '    <a class="brand-link" href="index.html" aria-label="Stonebridge Psychological Group home">',
      '      <img class="sb-header-logo" src="stonebridge-header-logo.png?v=' + VERSION + '" alt="Stonebridge Psychological Group" width="310" height="62" fetchpriority="high" decoding="async">',
      '    </a>',
      '    <button class="mobile-toggle" type="button" aria-label="Open main menu" aria-expanded="false">Menu</button>',
      '    <div class="menu-wrap">',
      '      <nav class="menu" aria-label="Primary navigation">',
      navLink('index.html','Home','home',active),
      navLink('about.html','About','about',active),
      navLink('team.html','Team','team',active),
      navLink('services.html','Services','services',active),
      navLink('new-clients.html','New Clients','new-clients',active),
      navLink('fees-insurance.html','Fees &amp; Insurance','fees',active),
      navLink('for-clinicians.html','Professional Services','professionals',active),
      navLink('forensic.html','Forensic Services','forensic',active),
      navLink('careers.html','Careers','careers',active),
      navLink('portal.html','Portal','portal',active),
      '      </nav>',
      '      <div class="header-cta"><a class="btn btn-primary" href="https://www.therapyportal.com/p/stonebridge60634/appointments/availability/" rel="noreferrer">Request an Appointment</a></div>',
      '    </div>',
      '  </div>',
      '</header>'
    ].join('');
  }

  function removeDuplicateConsultationNav(header) {
    if (!header) return;
    header.querySelectorAll('.menu > a[href^="contact.html"]').forEach(function (link) {
      link.remove();
    });
  }

  function suppressContactHeaderCTA(header) {
    if (pageName() !== 'contact.html' || !header) return;
    header.querySelectorAll('.header-cta, .home-header-cta').forEach(function (cta) {
      cta.remove();
    });
  }

  // Availability is confirmed through consultation for these three modalities.
  // Keep this separate from header layout, navigation, and clinician ordering.
  function isAvailabilityInquiryPage(page) {
    return ['couples-therapy.html', 'family-therapy.html', 'parent-support.html'].indexOf(page) !== -1;
  }

  // The two patient-acquisition pages use consultation-led access.
  function isConsultationLandingPage(page) {
    return ['trauma-therapy-illinois.html', 'trauma-therapy-illinois', 'adolescent-therapy-illinois.html', 'adolescent-therapy-illinois'].indexOf(page) !== -1 ||
      Boolean(document.body && document.body.matches('.paid-search-page.paid-search-trauma, .paid-search-page.paid-search-adolescent'));
  }

  function configureHeaderAccess(header) {
    if (!header) return;
    var page = pageName();
    if (isConsultationLandingPage(page)) return; // Retain the attributed consultation link in the page markup.
    // Founder and professional pages use their own context-appropriate paths.
    var contextualOnly = [
      'contact.html', 'assessment.html', 'forensic.html',
      'careers.html', 'privacy-information.html'
    ];
    if (contextualOnly.indexOf(page) !== -1) {
      header.querySelectorAll('.header-cta, .home-header-cta').forEach(function (node) { node.remove(); });
      return;
    }
    var group = page === 'group-therapy.html';
    var founder = page === 'team-founder.html';
    var reportSupport = page === 'assessment-report-support.html';
    var externalSupervision = page === 'external-clinical-supervision.html';
    var individualConsultation = page === 'individual-clinical-consultation.html';
    var scholarlyReview = page === 'academic-scholarly-review.html';
    var educationSpeaking = page === 'professional-education-speaking.html';
    var professional = page === 'for-clinicians.html' || reportSupport || externalSupervision || individualConsultation || scholarlyReview || educationSpeaking;
    var availabilityInquiry = isAvailabilityInquiryPage(page);
    header.querySelectorAll('.header-cta a, .home-header-cta a').forEach(function (link) {
      link.textContent = educationSpeaking ? 'Request a Presentation or Workshop' : scholarlyReview ? 'Request Scholarly Review' : individualConsultation ? 'Request Clinical Consultation' : externalSupervision ? 'Inquire About External Supervision' : professional ? 'Professional Services Inquiry' : founder ? 'Explore Care at Stonebridge' : group ? 'Request a Group Consultation' : availabilityInquiry ? 'Inquire About Availability' : 'Request an Appointment';
      link.href = educationSpeaking ? 'mailto:info@stonebridgepsychgroup.com?subject=Professional%20Education%20and%20Speaking%20Inquiry' : scholarlyReview ? 'mailto:info@stonebridgepsychgroup.com?subject=Academic%20and%20Scholarly%20Review%20Inquiry' : individualConsultation ? 'mailto:info@stonebridgepsychgroup.com?subject=Individual%20Clinical%20Consultation%20Inquiry' : externalSupervision ? 'mailto:info@stonebridgepsychgroup.com?subject=External%20Clinical%20Supervision%20Inquiry' : reportSupport ? 'mailto:info@stonebridgepsychgroup.com?subject=Assessment%20Report%20Support%20Inquiry' : professional ? 'mailto:info@stonebridgepsychgroup.com?subject=Professional%20Services%20Inquiry' : founder ? 'team.html#clinicians' : group ? 'contact.html?service=teen-group#inquiry-form' : availabilityInquiry ? 'contact.html#inquiry-form' : 'https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
      if (!group && !founder && !professional && !availabilityInquiry) link.setAttribute('rel', 'noreferrer');
      else link.removeAttribute('rel');
      link.removeAttribute('data-new-client-link');
      link.removeAttribute('data-conversion-event');
    });
  }

  function ensurePrimaryNav(header) {
    if (!header) return;
    var menu=header.querySelector('.menu');
    if (!menu) return;

    // The existing page headers already contain the services dropdown and
    // mobile-menu behavior. Keep those nodes; only organize the main links.
    var mainLinks=[
      ['index.html','Home'],
      ['about.html','About'],
      ['team.html','Team'],
      ['services.html','Services'],
      ['new-clients.html','New Clients'],
      ['fees-insurance.html','Fees & Insurance'],
      ['for-clinicians.html','Professional Services'],
      ['forensic.html','Forensic Services'],
      ['careers.html','Careers'],
      ['portal.html','Portal']
    ];
    mainLinks.forEach(function(item){
      var href=item[0],label=item[1];
      var node=Array.from(menu.children).find(function(child){
        if(child.matches('a[href="'+href+'"]')) return true;
        return href==='services.html' && child.matches('.services-nav-dropdown');
      });
      if(!node){
        node=document.createElement('a');
        node.href=href;
        node.textContent=label;
      }
      var link = node.matches('a') ? node : node.querySelector('.services-nav-main > a');
      if (link) {
        var keys={'index.html':'home','about.html':'about','team.html':'team','services.html':'services','new-clients.html':'new-clients','fees-insurance.html':'fees','for-clinicians.html':'professionals','forensic.html':'forensic','careers.html':'careers','portal.html':'portal'};
        var current=keys[href]===activeKey();
        link.textContent=label;
        link.classList.toggle('active',current);
        if(current) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
      menu.appendChild(node);
    });
  }

  function normalizeHeader() {
    var existing = document.querySelector('.site-header, .home-site-header');
    if (!existing) return;
    if (existing.classList.contains('sb-global-header')) {
      removeDuplicateConsultationNav(existing);
      ensurePrimaryNav(existing);
      configureHeaderAccess(existing);
      return;
    }
    var wrapper = document.createElement('div');
    wrapper.innerHTML = canonicalHeader();
    var replacement = wrapper.firstElementChild;
    removeDuplicateConsultationNav(replacement);
    ensurePrimaryNav(replacement);
    configureHeaderAccess(replacement);
    existing.replaceWith(replacement);
  }

  function ensureStylesheet(id, href) {
    var link = document.getElementById(id);
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    } else if (href) {
      link.href = href;
    }
    return link;
  }

  function forceImage(img, src, alt) {
    if (!img) return;
    var picture = img.closest('picture');
    if (picture) {
      picture.querySelectorAll('source').forEach(function (source) { source.remove(); });
    }
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.setAttribute('src', src);
    if (typeof alt === 'string') img.setAttribute('alt', alt);
  }

  function normalizeFounderImages() {
    var headshotSrc = 'dr-stephen-bryant-headshot.png?v=' + VERSION;
    var environmentalSrc = 'founder-environmental.png?v=' + VERSION;

    document.querySelectorAll(
      '.portrait-frame img, img[src*="practitioner-headshot-sbryant"], img[src*="founder-headshot"]'
    ).forEach(function (img) {
      forceImage(img, headshotSrc, 'Dr. Stephen W. Bryant, PsyD, LCPC, CCTP-I');
    });

    document.querySelectorAll('.home-founder-media img').forEach(function (img) {
      forceImage(img, environmentalSrc, 'Dr. Stephen W. Bryant seated in an office');
    });
  }

  function setHeroImage(selector, src, alt) {
    if (document.body && document.body.hasAttribute('data-static-hero-system')) return;
    var img = document.querySelector(selector + ' img');
    if (!img) return;
    forceImage(img, src + '?v=' + VERSION, alt);
  }

  function setCardImage(href, src) {
    var card = document.querySelector('.home-service-card[href="' + href + '"]');
    if (!card) return;
    forceImage(card.querySelector('img'), src + '?v=' + VERSION, '');
  }

  function refineHomepage() {
    var copy = document.querySelector('.home-hero-copy');
    var lede = document.querySelector('.home-hero-lede');
    var cta = copy ? copy.querySelector('.home-primary-btn') : null;
    var ctaWrap = cta ? cta.parentElement : null;
    if (copy && lede && ctaWrap) {
      ctaWrap.classList.add('home-hero-cta-wrap');
      copy.insertBefore(ctaWrap, lede);
    }

  }

  function refineGroupTherapy() {
    setHeroImage(
      '.group-hero-media',
      'teen-cooperative-group-participant-1600.webp',
      'Adolescent wearing headphones at a desk with cooperative gameplay visible on a monitor'
    );

    var lobbyPhoto = document.querySelector('#groups-forming .lobby-showcase-photo img');
    if (lobbyPhoto) {
      forceImage(
        lobbyPhoto,
        'teen-cooperative-group-desk-1600.webp?v=' + VERSION,
        'Cooperative farming gameplay displayed on a desk during The Lobby group activity'
      );
    }

    var hero = document.querySelector('.group-hero');
    var lobby = document.getElementById('groups-forming');
    if (hero && lobby) {
      var next = hero.nextElementSibling;
      var anchor = next && (next.classList.contains('hero-utility-strip') || next.classList.contains('sb-utility-strip')) ? next : hero;
      // The static Group Therapy template already places the feature after its utility strip.
      if (anchor.nextElementSibling !== lobby) anchor.insertAdjacentElement('afterend', lobby);
    }
  }

  function refineParentSupport() {
    setHeroImage(
      '.parent-hero-media',
      'hero-contact-desk-1600.webp',
      'Quiet workspace prepared for an online consultation'
    );

    var process = document.querySelector('.parent-process');
    if (process) {
      process.innerHTML = [
        '<div class="parent-process-heading">',
        '  <h2>What to expect</h2>',
        '</div>',
        '<div class="parent-process-summary">',
        '  <p>Early work focuses on understanding the concern within the family’s relationships, development, stressors, and strengths. From there, support may include communication planning, behavioral structure, emotional-regulation strategies, and adjustments as the family’s needs change.</p>',
        '</div>'
      ].join('');
    }
  }

  function refineCouplesTherapy() {
    setHeroImage('.couples-hero-media', 'home-bridge-v11.jpg', '');
  }

  function refineFamilyTherapy() {
    setHeroImage('.family-hero-media', 'team-nature-hero.jpg', '');

    var principles = document.querySelector('.family-principles');
    if (principles) {
      principles.innerHTML = [
        '<article class="family-principle">',
        '  <div class="family-principle-label">Pattern</div>',
        '  <div class="family-principle-copy">',
        '    <h3>See the family pattern.</h3>',
        '    <p>Map recurring interactions, make room for each person’s perspective, and clarify the roles and boundaries that shape the family system. The work holds support, privacy, development, safety, and individual accountability together rather than treating one person as the entire problem.</p>',
        '  </div>',
        '</article>',
        '<article class="family-principle">',
        '  <div class="family-principle-label">Response</div>',
        '  <div class="family-principle-copy">',
        '    <h3>Practice a different response.</h3>',
        '    <p>Translate insight into clearer communication, more predictable limits, greater accountability, and repair when familiar patterns return. The aim is not perfect agreement, but a family that can respond with more intention when stress, conflict, or old roles reappear.</p>',
        '  </div>',
        '</article>'
      ].join('');
    }
  }

  function refineIndividualTherapy() {
    setHeroImage(
      '.individual-hero-media',
      'hero-portal-workspace-1600.webp',
      'Quiet workspace prepared for a telehealth psychotherapy session'
    );

    var overview = document.querySelector('.individual-overview-grid');
    if (overview) {
      overview.classList.add('individual-overview-grid--telehealth');
      overview.innerHTML = [
        '<article>',
        '  <h2>Illinois telehealth</h2>',
        '  <p>Secure online sessions for adults and adolescents who are located in Illinois.</p>',
        '</article>'
      ].join('');
    }

    document.querySelectorAll('.individual-section').forEach(function (section) {
      var label = section.querySelector('.individual-label');
      if (label && label.textContent.trim() === 'A treatment frame shaped around the person') {
        section.remove();
      }
    });
  }

  function refineServices() {
    setHeroImage('.services-hero-media', 'about-arch-v11.jpg', '');
  }

  function refineContact() {
    var intro = document.querySelector('.contact-intro');
    if (intro) {
      intro.classList.add('contact-intro--condensed');
      intro.innerHTML = [
        '<h2>A clear first step.</h2>',
        '<p>Share enough for Stonebridge to understand what you are looking for and how to reach you. If care moves forward, detailed clinical information can be handled through the appropriate secure process. Submitting this form does not schedule an appointment.</p>'
      ].join('');
    }

    var informationUse = document.querySelector('.contact-information-use');
    if (informationUse) {
      informationUse.innerHTML = [
        '<strong>Keep clinical details brief. Please do not submit records or detailed clinical history through this form.</strong>',
        '<p><a href="privacy-information.html">Privacy &amp; Information Use</a></p>'
      ].join('');
    }

    var briefReasonHelp = document.getElementById('brief-reason-help');
    if (briefReasonHelp) briefReasonHelp.textContent = 'A few sentences is enough.';

    var beforeSend = document.querySelector('.contact-before-send-copy');
    if (beforeSend) {
      beforeSend.innerHTML = '<p>Stonebridge typically reviews consultation requests within 1–2 business days.</p>';
    }

    var submitNote = document.querySelector('.contact-submit-note');
    if (submitNote) submitNote.remove();

    var dob = document.getElementById('date-of-birth');
    if (dob) {
      dob.required = false;
      dob.removeAttribute('required');
      var dobField = dob.closest('.contact-field');
      if (dobField) dobField.remove();
    }
  }

  function refineFounder() {
    // Founder profile is authored directly in team-founder.html.
    // Keep runtime behavior from rewriting the compact summary or detailed method sections.
  }

  function refineProfessionals() {
    // The hub's static HTML is authoritative, including its service anchors and inquiry links.
    if (document.body && document.body.hasAttribute('data-professional-hub')) return;
    var overview = document.querySelector('.clinicians-overview-grid');
    if (overview) {
      overview.classList.add('refined-professional-nav');
      overview.innerHTML = [
        '<a href="#peer-groups">Peer Groups</a>',
        '<a href="#consultation-supervision">Consultation &amp; Supervision</a>',
        '<a href="#writing-review">Writing &amp; Review</a>',
        '<a href="#professional-education">Training &amp; Education</a>'
      ].join('');
    }
    // Preserve the authored Professional Boundaries content.
    // Do not remove qualifying language or rewrite the Consultation / Supervision / Documents & review distinctions.
  }

  function applyTargetedRefinements() {
    var page = pageName();
    if (page === 'index.html') refineHomepage();
    else if (page === 'group-therapy.html') refineGroupTherapy();
    else if (page === 'parent-support.html') refineParentSupport();
    else if (page === 'couples-therapy.html') refineCouplesTherapy();
    else if (page === 'family-therapy.html') refineFamilyTherapy();
    else if (page === 'individual-therapy.html') refineIndividualTherapy();
    else if (page === 'services.html') refineServices();
    else if (page === 'contact.html') refineContact();
    else if (page === 'team-founder.html') refineFounder();
    else if (page === 'for-clinicians.html') refineProfessionals();
  }

  function scheduleTargetedRefinements() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applyTargetedRefinements, { once: true });
    } else {
      applyTargetedRefinements();
    }
  }

  function loadCore(onReady) {
    var existing = document.getElementById('stonebridge-script-core');
    if (existing) {
      if (typeof onReady === 'function') onReady();
      return;
    }
    var script = document.createElement('script');
    script.id = 'stonebridge-script-core';
    script.src = document.body && document.body.classList.contains('fees-page')
      ? 'script-core.js?v=20261210fees101' : document.body && document.body.hasAttribute('data-professional-hub')
      ? 'script-core.js?v=20261208navphase2-hubphase3' : 'script-core.js?v=20261208navphase2';
    script.async = false;
    if (typeof onReady === 'function') {
      script.addEventListener('load', onReady, { once: true });
      script.addEventListener('error', onReady, { once: true });
    }
    document.body.appendChild(script);
  }

  // Keep the mobile shortcut only when a real in-page appointment action
  // is not currently visible. Do not inspect the hidden header/menu CTAs.
  function syncMobileConsultationCTAVisibility(cta) {
    if (!cta) return;

    var appointmentUrl = cta.href;
    var mobile = window.matchMedia('(max-width: 760px)');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var main = document.querySelector('main');
    var footer = document.querySelector('footer');
    var candidates = [];
    var observer = null;
    var revealTimer = null;
    var framePending = false;

    // Keep position, color, sizing and safe-area spacing in the existing CSS.
    // Only the transient visibility properties are controlled here.
    cta.style.transition = reducedMotion.matches ? 'none' : 'opacity 180ms ease, transform 180ms ease';

    function setVisible(visible) {
      cta.style.visibility = visible ? 'visible' : 'hidden';
      cta.style.opacity = visible ? '1' : '0';
      cta.style.pointerEvents = visible ? 'auto' : 'none';
      cta.style.transform = visible ? 'none' : 'translateY(10px)';
      if (visible) {
        cta.removeAttribute('aria-hidden');
        cta.removeAttribute('tabindex');
        cta.removeAttribute('inert');
      } else {
        cta.setAttribute('aria-hidden', 'true');
        cta.setAttribute('tabindex', '-1');
        cta.setAttribute('inert', '');
        if (document.activeElement === cta) cta.blur();
      }
    }

    function findCandidates() {
      var updated = main ? Array.prototype.filter.call(main.querySelectorAll('a[href]'), function (link) {
        // Exact existing booking destination. Include the named-clinician rail
        // buttons but never the header, mobile menu or sticky link itself.
        if (link === cta || link.closest('header, nav, footer, .sb-mobile-consultation-cta')) return false;
        return link.href === appointmentUrl;
      }) : [];

      if (observer) {
        candidates.forEach(function (link) {
          if (updated.indexOf(link) === -1) observer.unobserve(link);
        });
        updated.forEach(function (link) {
          if (candidates.indexOf(link) === -1) observer.observe(link);
        });
      }
      candidates = updated;
    }

    function isActuallyVisible(link) {
      if (!link.isConnected) return false;
      for (var node = link; node && node.nodeType === 1; node = node.parentElement) {
        if (node.hidden || node.inert || node.getAttribute('aria-hidden') === 'true') return false;
        var style = window.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' ||
            style.visibility === 'collapse' || Number(style.opacity) < 0.05) return false;
      }

      var rect = link.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;

      // Respect mobile browser chrome and the on-screen sticky site header.
      var visual = window.visualViewport;
      var top = visual ? Math.max(0, visual.offsetTop) : 0;
      var bottom = visual ? Math.min(window.innerHeight, visual.offsetTop + visual.height) : window.innerHeight;
      var header = document.querySelector('.sb8-header, .site-header');
      if (header) {
        var headerStyle = window.getComputedStyle(header);
        var headerRect = header.getBoundingClientRect();
        if ((headerStyle.position === 'sticky' || headerStyle.position === 'fixed') &&
            headerRect.top <= top + 1) top = Math.max(top, headerRect.bottom);
      }

      var visibleHeight = Math.min(bottom, rect.bottom) - Math.max(top, rect.top);
      var visibleWidth = Math.min(window.innerWidth, rect.right) - Math.max(0, rect.left);
      // A tiny clipped edge should not count as an available tap target.
      return visibleHeight >= Math.min(8, rect.height * 0.2) &&
             visibleWidth >= Math.min(16, rect.width * 0.2);
    }

    function shouldReveal() {
      if (!mobile.matches) return false;
      var scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollTop <= 48) return false; // No sticky CTA before the visitor starts reading.
      // The footer is a separate navigation destination. Hide the floating
      // appointment control as soon as it would touch that content.
      if (footer && footer.isConnected) {
        var footerRect = footer.getBoundingClientRect();
        var stickyRect = cta.getBoundingClientRect();
        if (footerRect.bottom > 0 && footerRect.top <= stickyRect.top + 16) return false;
      }
      findCandidates();
      return !candidates.some(isActuallyVisible);
    }

    function refresh() {
      var show = shouldReveal();
      if (!show) {
        if (revealTimer !== null) {
          window.clearTimeout(revealTimer);
          revealTimer = null;
        }
        setVisible(false); // Hide immediately whenever an in-page CTA appears.
        return;
      }
      if (cta.style.visibility === 'visible' || revealTimer !== null) return;
      // Small show-only delay prevents flicker at the edge of a CTA.
      revealTimer = window.setTimeout(function () {
        revealTimer = null;
        if (shouldReveal()) setVisible(true);
      }, 110);
    }

    function scheduleRefresh() {
      if (framePending) return;
      framePending = true;
      window.requestAnimationFrame(function () {
        framePending = false;
        refresh();
      });
    }

    setVisible(false);
    if ('IntersectionObserver' in window) {
      observer = new window.IntersectionObserver(scheduleRefresh, {
        threshold: [0, 0.05, 0.2, 0.5, 1]
      });
    }
    findCandidates();
    refresh();

    window.addEventListener('scroll', scheduleRefresh, { passive: true });
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleRefresh, { passive: true });
      window.visualViewport.addEventListener('scroll', scheduleRefresh, { passive: true });
    }
    if (mobile.addEventListener) mobile.addEventListener('change', scheduleRefresh);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', function () {
      cta.style.transition = reducedMotion.matches ? 'none' : 'opacity 180ms ease, transform 180ms ease';
    });

    // If another site script inserts a CTA, treat it exactly like existing ones.
    if (main && 'MutationObserver' in window) {
      var mutations = new window.MutationObserver(scheduleRefresh);
      mutations.observe(main, { childList: true, subtree: true });
    }
  }

  function ensureMobileConsultationCTA() {
    var page = pageName();
    var eligible = [
      'index.html', 'home-current.html', 'about.html', 'team.html', 'team-founder.html', 'team-jasmine-wilson.html',
      'services.html', 'individual-therapy.html', 'couples-therapy.html',
      'family-therapy.html', 'parent-support.html', 'fees-insurance.html',
      'new-clients.html', 'new-clients', 'psychotherapy.html',
      'bcbs-therapy-illinois.html', 'bcbs-therapy-illinois',
      'adolescent-therapy-illinois.html', 'adolescent-therapy-illinois',
      'trauma-therapy-illinois.html', 'trauma-therapy-illinois'
    ];
    if (eligible.indexOf(page) === -1 || document.querySelector('.sb-mobile-consultation-cta')) return;
    var cta = document.createElement('a');
    cta.className = 'sb-mobile-consultation-cta';
    cta.href = 'https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
    var consultationLanding = isConsultationLandingPage(page);
    var consultationLink = consultationLanding && document.querySelector('.paid-hero a[data-landing-consultation]');
    if (consultationLink) cta.href = consultationLink.href;
    else if (consultationLanding) cta.href = 'contact.html#inquiry-form';
    if (page === 'team-founder.html') cta.href = 'team.html#clinicians';
    var availabilityInquiry = isAvailabilityInquiryPage(page);
    if (availabilityInquiry) cta.href = 'contact.html#inquiry-form';
    if (page !== 'team-founder.html' && !availabilityInquiry && !consultationLanding) cta.rel = 'noreferrer';
    cta.textContent = consultationLanding ? 'Request a free consultation' : page === 'team-founder.html' ? 'Explore Care at Stonebridge' : availabilityInquiry ? 'Inquire About Availability' : 'Request an Appointment';
    cta.setAttribute('aria-label', cta.textContent);
    // Never forward advertising identifiers or healthcare information to TherapyPortal.
    document.body.appendChild(cta);
    document.body.classList.add('sb-has-mobile-consultation-cta');
    syncMobileConsultationCTAVisibility(cta);
  }

  function init() {
    if (document.body.hasAttribute('data-sb8-approved')) {
      ensureMobileConsultationCTA();
      loadCore();
      return;
    }
    ensureStylesheet('stonebridge-brand-sync', 'stonebridge-brand-sync.css?v=20261208navphase2');
    ensureStylesheet('stonebridge-hotfix', 'stonebridge-hotfix.css?v=20261016hero-phase-fix1');
    normalizeHeader();
    normalizeFounderImages();
    ensureMobileConsultationCTA();
    loadCore(scheduleTargetedRefinements);
  }

  if (document.body) init();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
