# enklask preview page

The "coming soon" page for enklask, served by GitHub Pages from the root of `main`: https://enklask.work/

Plain HTML and CSS plus one small script for the slide-ins (`assets/reveal.js`), no build step, and no tracking on page load. Edit and push; after changing the CSS or script, raise the `?v=` number in both pages so browsers fetch the new file. Each section fills the screen and scrolling snaps from one to the next (CSS scroll snap); `assets/pager.js` adds the back and next buttons and the eased glide. Animations are off for visitors who ask for reduced motion.

English is `en/index.html`, French `fr/index.html`; `index.html` only forwards to one of them by browser language. They share the styles and scripts: change the words or layout in both pages.

The "tell me when it opens" buttons open a modal (`assets/signup.js`) that adds people to MailerLite, in the page's language. Google reCAPTCHA is loaded only when the modal is opened. Each language can use its own MailerLite form (the `forms` IDs in that file). The privacy notice is `en/privacy.html` and `fr/privacy.html`.

Screenshots are real captures of the app with made-up data, made by the `enklask_marketing` folder next to this one (French ones in `assets/fr/`).

Contact: hello@enklask.work

Space Grotesk is used under the SIL Open Font License 1.1.
