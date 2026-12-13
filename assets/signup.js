// The "tell me when it opens" modal: our own form, sent to MailerLite and checked by Google reCAPTCHA.
// Neither is contacted until the modal is opened. Without this script the buttons stay email links.
(() => {
  if (!window.HTMLDialogElement || !window.fetch) return;

  // one MailerLite form per language, each adding to its own group
  const forms = { en: '206750823162578058', fr: '206751925956248778' };
  const sitekey = '6Lf1KHQUAAAAAFNKEX1hdSWCS3mRMv4FlFaNslaD'; // MailerLite's reCAPTCHA key
  const root = document.documentElement;
  const lang = root.lang === 'fr' ? 'fr' : 'en';
  const words = {
    en: {
      title: 'Hear when enklask opens',
      intro: 'One email when enklask opens, then news of new features. Unsubscribe any time.',
      consent: 'I agree to receive these emails.',
      noConsent: 'Tick the box to agree to our emails.',
      email: 'Your email',
      send: 'Tell me when it opens',
      sending: 'Sending…',
      close: 'Close',
      note: 'Google reCAPTCHA protects this form from spam and may set cookies.',
      privacy: 'Privacy notice',
      badEmail: 'Enter a valid email address.',
      noCaptcha: 'Tick the “I’m not a robot” box.',
      failed: 'That did not work. Try again, or write to hello@enklask.work.',
      done: 'You’re on the list. We’ll email you when enklask opens.',
    },
    fr: {
      title: 'Soyez prévenu de l’ouverture',
      intro: 'Un e-mail à l’ouverture d’enklask, puis les nouveautés. Désinscription à tout moment.',
      consent: 'J’accepte de recevoir ces e-mails.',
      noConsent: 'Cochez la case pour accepter nos e-mails.',
      email: 'Votre adresse e-mail',
      send: 'Prévenez-moi à l’ouverture',
      sending: 'Envoi…',
      close: 'Fermer',
      note: 'Google reCAPTCHA protège ce formulaire contre le spam et peut déposer des cookies.',
      privacy: 'Politique de confidentialité',
      badEmail: 'Saisissez une adresse e-mail valide.',
      noCaptcha: 'Cochez la case « Je ne suis pas un robot ».',
      failed: 'L’envoi a échoué. Réessayez, ou écrivez à hello@enklask.work.',
      done: 'C’est noté. Nous vous écrirons à l’ouverture d’enklask.',
    },
  }[lang];

  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.hidden = true;

  // opened with show(), not showModal(): reCAPTCHA's picture challenge must be able to sit above it
  const dialog = document.createElement('dialog');
  dialog.className = 'signup';
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'signup-title');
  dialog.innerHTML = `
    <button type="button" class="close" aria-label="${words.close}">×</button>
    <h2 id="signup-title">${words.title}</h2>
    <p>${words.intro}</p>
    <form action="https://assets.mailerlite.com/jsonp/2865910/forms/${forms[lang]}/subscribe" method="post" novalidate>
      <label for="signup-email">${words.email}</label>
      <input id="signup-email" type="email" name="fields[email]" autocomplete="email" required>
      <label class="consent"><input type="checkbox" name="gdpr[]" value="Email" required> ${words.consent}</label>
      <input type="hidden" name="ml-submit" value="1">
      <input type="hidden" name="anticsrf" value="true">
      <div class="captcha"></div>
      <button type="submit">${words.send}</button>
    </form>
    <p class="status" role="status"></p>
    <p class="note">${words.note} <a href="privacy.html">${words.privacy}</a></p>`;
  document.body.append(scrim, dialog);

  const form = dialog.querySelector('form');
  const email = form.querySelector('[type="email"]');
  const consent = form.querySelector('[type="checkbox"]');
  const submit = form.querySelector('[type="submit"]');
  const status = dialog.querySelector('.status');
  const holder = dialog.querySelector('.captcha');
  let opener = null;
  let widget = null;
  let requested = false;

  const say = (text, error) => {
    status.textContent = text;
    status.classList.toggle('error', Boolean(error));
  };

  const loadCaptcha = () => {
    if (requested) return;
    requested = true;
    window.enklaskCaptcha = () => {
      widget = grecaptcha.render(holder, { sitekey, size: innerWidth < 380 ? 'compact' : 'normal' });
    };
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?onload=enklaskCaptcha&render=explicit&hl=${lang}`;
    script.onerror = () => {
      requested = false; // try again next time the modal is opened
      script.remove();
      say(words.failed, true);
    };
    document.head.append(script);
  };

  // the page behind the modal cannot be clicked, tabbed to or scrolled
  const behind = (blocked) => {
    for (const el of document.querySelectorAll('header, main, .langs, .pager, .float-cta')) el.inert = blocked;
    root.classList.toggle('signing-up', blocked);
  };

  const open = (from) => {
    opener = from;
    scrim.hidden = false;
    behind(true);
    dialog.show();
    loadCaptcha();
    (form.hidden ? dialog.querySelector('.close') : email).focus();
  };

  const close = () => {
    dialog.close();
    scrim.hidden = true;
    behind(false);
    opener?.focus({ preventScroll: true });
  };

  for (const link of document.querySelectorAll('a[data-signup]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (e) => {
      e.preventDefault();
      open(link);
    });
  }
  dialog.querySelector('.close').addEventListener('click', close);
  scrim.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && dialog.open) close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!email.value || !email.validity.valid) {
      say(words.badEmail, true);
      email.focus();
      return;
    }
    if (!consent.checked) {
      say(words.noConsent, true);
      consent.focus();
      return;
    }
    if (widget === null) return say(words.failed, true);
    if (!grecaptcha.getResponse(widget)) return say(words.noCaptcha, true);

    submit.disabled = true;
    say(words.sending);
    try {
      // FormData includes the g-recaptcha-response field that the widget adds to the form
      const reply = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
      const result = await reply.json();
      if (!result.success) throw new Error('refused');
      form.hidden = true;
      say(words.done);
      dialog.querySelector('.close').focus();
    } catch {
      grecaptcha.reset(widget); // a token works only once
      say(words.failed, true);
    } finally {
      submit.disabled = false;
    }
  });
})();
