/* 08-site-configuration-google-si.js — extracted from the single-file build by tools/split.py */
/* ---- site configuration (Google Sign-In client id) ---- */
/* CapitalQuest — site configuration
   ------------------------------------------------------------------
   Google Sign-In:
   1. Host this app on a real https:// domain (Google does not allow file://).
   2. Google Cloud Console → APIs & Services → Credentials → Create OAuth client ID
      (Web application). Add your domain to "Authorized JavaScript origins".
   3. Paste the client ID below. Leave it empty to keep the Google button
      showing a friendly "not configured" message.
   Only the user's name + e-mail are used. The profile picture is never
   imported from Google — accounts keep their explorer portrait.        */
window.CW_CONFIG = {
  googleClientId: '520146869887-lffolmm89urjlk0gsbpi47rqqrcratnf.apps.googleusercontent.com'
};
