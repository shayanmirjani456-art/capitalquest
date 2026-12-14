/* 13-local-accounts-register-logi.js — extracted from the single-file build by tools/split.py */
/* ------------------------------------------------------------------
   Local accounts: register / login / session — 100% offline.
   Passwords are never stored in clear text: salted SHA-256 (pure JS,
   so it also works on file:// where SubtleCrypto may be unavailable).
------------------------------------------------------------------- */
(function (global) {
  'use strict';

  var ACCOUNTS_KEY = 'capitals-pro:accounts';
  var SESSION_KEY = 'capitals-pro:session';
  var PREFS_KEY = 'capitals-pro:gate-prefs';   // theme + lang shown on the login screen

  /* ------------------------------ SHA-256 ------------------------------ */

  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8(str) {
    var out = [], i, c;
    str = unescape(encodeURIComponent(str));
    for (i = 0; i < str.length; i++) { c = str.charCodeAt(i); out.push(c & 255); }
    return out;
  }

  function sha256(str) {
    var msg = utf8(str);
    var l = msg.length * 8;
    msg.push(0x80);
    while ((msg.length % 64) !== 56) msg.push(0);
    for (var b = 7; b >= 0; b--) msg.push(b >= 4 ? 0 : (l >>> (b * 8)) & 255);

    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    for (var off = 0; off < msg.length; off += 64) {
      var i;
      for (i = 0; i < 16; i++) {
        w[i] = (msg[off + i * 4] << 24) | (msg[off + i * 4 + 1] << 16) | (msg[off + i * 4 + 2] << 8) | msg[off + i * 4 + 3];
      }
      for (i = 16; i < 64; i++) {
        var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & bb) ^ (a & c) ^ (bb & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var hex = '';
    for (var j = 0; j < 8; j++) hex += ('00000000' + (H[j] >>> 0).toString(16)).slice(-8);
    return hex;
  }
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function randomHex(n) {
    var out = '';
    try {
      var arr = new Uint8Array(n);
      global.crypto.getRandomValues(arr);
      for (var i = 0; i < n; i++) out += ('0' + arr[i].toString(16)).slice(-2);
      return out;
    } catch (e) {
      for (var j = 0; j < n; j++) out += ('0' + Math.floor(Math.random() * 256).toString(16)).slice(-2);
      return out;
    }
  }

  function hashPassword(pw, salt) {
    // 2 000 stretched rounds – cheap enough on any device, expensive enough for casual brute force
    var h = sha256(salt + ':' + pw);
    for (var i = 0; i < 2000; i++) h = sha256(h + salt);
    return h;
  }

  /* ------------------------------ storage ------------------------------ */

  function readJSON(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) || fallback) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { global.localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function accounts() { return readJSON(ACCOUNTS_KEY, []); }
  function saveAccounts(list) { writeJSON(ACCOUNTS_KEY, list); }

  var AVATAR_COLORS = ['indigo', 'violet', 'emerald', 'amber', 'rose', 'sky', 'lime', 'fuchsia'];

  var USERNAME_RE = /^(?=.{3,40}$)[a-zA-Z0-9_\u0600-\u06FF]+(?:[ \u200c][a-zA-Z0-9_\u0600-\u06FF]+)*$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function loginKey(value) {
    /* Persian keyboard variants and accidental repeated spaces should not stop a
       player from signing in with the full name shown in their profile. */
    return String(value || '').trim().toLowerCase()
      .replace(/[\u200c\u200e\u200f]/g, ' ')
      .replace(/[\u064a\u0649]/g, '\u06cc').replace(/\u0643/g, '\u06a9')
      .replace(/\s+/g, ' ');
  }

  function findByLogin(login) {
    var q = loginKey(login), list = accounts(), i;
    if (!q) return null;
    /* A real username or e-mail remains unambiguous and always wins. */
    for (i = 0; i < list.length; i++) {
      if (loginKey(list[i].usernameLower || list[i].username) === q ||
          String(list[i].email || '').trim().toLowerCase() === q) return list[i];
    }
    /* Display names are allowed only when exactly one local account owns it. */
    var matches = list.filter(function (u) { return loginKey(u.displayName || u.username) === q; });
    return matches.length === 1 ? matches[0] : null;
  }

  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id, username: u.username, email: u.email, displayName: u.displayName || u.username,
      avatar: u.avatar || 'indigo', photo: u.photo || '', preset: (u.preset == null ? -1 : u.preset),
      bio: u.bio || '', createdAt: u.createdAt, lastLogin: u.lastLogin,
      google: !!u.googleSub, hasPassword: !!u.hash
    };
  }

  /* ------------------------------ API ------------------------------ */

  function validateRegistration(username, email, password) {
    if (!username) return 'auth.err.usernameRequired';
    if (!email) return 'auth.err.emailRequired';
    if (!password) return 'auth.err.passwordRequired';
    if (!USERNAME_RE.test(username)) return 'auth.err.username';
    if (!EMAIL_RE.test(email)) return 'auth.err.email';
    if (password.length < 6) return 'auth.err.password';
    var list = accounts();
    for (var i = 0; i < list.length; i++) {
      if (loginKey(list[i].usernameLower || list[i].username) === loginKey(username)) return 'auth.err.exists';
      if ((list[i].email || '').toLowerCase() === email.toLowerCase()) return 'auth.err.emailExists';
    }
    return null;
  }

  function register(username, email, password) {
    /* Store a tidy full name but retain the originally chosen spelling/case. */
    username = String(username || '').trim().replace(/\s+/g, ' ');
    email = String(email || '').trim();
    var err = validateRegistration(username, email, password), defaultPhoto = global.CQ_DEFAULT_PROFILE_PHOTO || '';
    if (err) return { ok: false, error: err };
    var list = accounts();
    var salt = randomHex(16);
    var user = {
      id: 'u_' + Date.now().toString(36) + '_' + randomHex(4),
      username: username,
      usernameLower: loginKey(username),
      email: email,
      salt: salt,
      hash: hashPassword(password, salt),
      displayName: username,
      avatar: AVATAR_COLORS[list.length % AVATAR_COLORS.length],
      preset: defaultPhoto ? -1 : parseInt(sha256(username.toLowerCase()).slice(0, 4), 16) % 10,
      photo: defaultPhoto,
      bio: '',
      createdAt: Date.now(),
      lastLogin: Date.now()
    };
    list.push(user);
    saveAccounts(list);
    setSession(user.id);
    return { ok: true, user: publicUser(user), firstAccount: list.length === 1 };
  }

  function login(loginId, password) {
    if (!loginId) return { ok: false, error: 'auth.err.loginIdRequired' };
    if (!password) return { ok: false, error: 'auth.err.passwordRequired' };
    var u = findByLogin(loginId);
    if (!u) return { ok: false, error: 'auth.err.noUser' };
    if (!u.hash) return { ok: false, error: 'auth.err.googleOnly' };
    if (hashPassword(password, u.salt) !== u.hash) return { ok: false, error: 'auth.err.badPw' };
    u.lastLogin = Date.now();
    var list = accounts().map(function (x) { return x.id === u.id ? u : x; });
    saveAccounts(list);
    setSession(u.id);
    return { ok: true, user: publicUser(u) };
  }

  /* ---- Google Sign-In (ID token from Google Identity Services) ----
     Creates or signs into a local account keyed by the Google subject id.
     Only name + email are taken from Google. The profile picture is
     deliberately NOT imported/changed: the account keeps its portrait. */
  function decodeJwtPayload(token) {
    try {
      var part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var json = decodeURIComponent(Array.prototype.map.call(atob(part), function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(json);
    } catch (e) { return null; }
  }

  function slugUsername(base, list) {
    var u = String(base || 'explorer').toLowerCase().replace(/[^a-z0-9_\u0600-\u06FF]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 16) || 'explorer';
    if (u.length < 3) u = (u + '_user').slice(0, 20);
    var cand = u, n = 1;
    var taken = function (x) { return list.some(function (a) { return a.usernameLower === x; }); };
    while (taken(cand)) { n++; cand = (u.slice(0, 16) + n); }
    return cand;
  }

  function loginWithGoogle(credential, allowCreate) {
    var c = decodeJwtPayload(credential);
    if (!c || !c.sub || !c.email) return { ok: false, error: 'auth.err.googleToken' };
    if (c.email_verified === false) return { ok: false, error: 'auth.err.googleToken' };
    var list = accounts(), u = null, i;
    for (i = 0; i < list.length; i++) if (list[i].googleSub === c.sub) { u = list[i]; break; }
    if (!u) {
      // link by e-mail if a local account already uses this address
      for (i = 0; i < list.length; i++) if ((list[i].email || '').toLowerCase() === String(c.email).toLowerCase()) { u = list[i]; u.googleSub = c.sub; break; }
    }
    var created = false;
    /* The Login page authenticates existing accounts only. A new Google identity
       must use the Registration page deliberately, just like a new e-mail account. */
    if (!u && allowCreate !== true) return { ok: false, error: 'auth.err.googleRegisterFirst' };
    if (!u) {
      var uname = slugUsername(c.given_name || c.name || String(c.email).split('@')[0], list);
      u = {
        id: 'u_' + Date.now().toString(36) + '_' + randomHex(4),
        username: uname, usernameLower: uname.toLowerCase(),
        email: c.email,
        salt: randomHex(16), hash: '',                         // no password: Google-only account
        googleSub: c.sub,
        displayName: String(c.name || uname).slice(0, 40),
        avatar: AVATAR_COLORS[list.length % AVATAR_COLORS.length],
        preset: global.CQ_DEFAULT_PROFILE_PHOTO ? -1 : parseInt(sha256(uname.toLowerCase()).slice(0, 4), 16) % 10,
        photo: global.CQ_DEFAULT_PROFILE_PHOTO || '', bio: '',
        createdAt: Date.now(), lastLogin: Date.now()
      };
      list.push(u); created = true;
    }
    u.lastLogin = Date.now();
    saveAccounts(list.map(function (x) { return x.id === u.id ? u : x; }));
    setSession(u.id);
    return { ok: true, user: publicUser(u), created: created };
  }

  function resetPassword(username, email, newPassword) {
    if (!username) return { ok: false, error: 'auth.err.loginIdRequired' };
    if (!email) return { ok: false, error: 'auth.err.emailRequired' };
    if (!newPassword) return { ok: false, error: 'auth.err.passwordRequired' };
    if (newPassword.length < 6) return { ok: false, error: 'auth.err.password' };
    var u = findByLogin(username);
    if (!u || (u.email || '').toLowerCase() !== String(email).trim().toLowerCase()) return { ok: false, error: 'auth.err.noMatch' };
    if (!u.hash) return { ok: false, error: 'auth.err.googleOnly' };
    u.salt = randomHex(16);
    u.hash = hashPassword(newPassword, u.salt);
    saveAccounts(accounts().map(function (x) { return x.id === u.id ? u : x; }));
    return { ok: true };
  }

  function changePassword(uid, current, next) {
    var u = byId(uid);
    if (!u) return { ok: false, error: 'auth.err.noUser' };
    if (u.hash && !current) return { ok: false, error: 'auth.err.currentPasswordRequired' };
    if (!next) return { ok: false, error: 'auth.err.passwordRequired' };
    if (next.length < 6) return { ok: false, error: 'auth.err.password' };
    if (u.hash && hashPassword(current || '', u.salt) !== u.hash) return { ok: false, error: 'auth.err.badPw' };
    u.salt = randomHex(16);
    u.hash = hashPassword(next, u.salt);
    saveAccounts(accounts().map(function (x) { return x.id === u.id ? u : x; }));
    return { ok: true };
  }

  function updateProfile(uid, patch) {
    var list = accounts();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === uid) {
        if (patch.displayName != null) list[i].displayName = String(patch.displayName).trim().slice(0, 40) || list[i].username;
        if (patch.bio != null) list[i].bio = String(patch.bio).trim().slice(0, 160);
        if (patch.avatar && AVATAR_COLORS.indexOf(patch.avatar) >= 0) list[i].avatar = patch.avatar;
        if (patch.photo !== undefined) list[i].photo = patch.photo ? String(patch.photo).slice(0, 120000) : '';
        if (patch.preset !== undefined) list[i].preset = patch.preset;
        saveAccounts(list);
        return publicUser(list[i]);
      }
    }
    return null;
  }

  function deleteAccount(uid) {
    saveAccounts(accounts().filter(function (x) { return x.id !== uid; }));
    try { global.localStorage.removeItem('capitals-pro:v1:u:' + uid); } catch (e) {}
    if (currentId() === uid) clearSession();
  }

  function byId(uid) {
    var list = accounts();
    for (var i = 0; i < list.length; i++) if (list[i].id === uid) return list[i];
    return null;
  }

  function setSession(uid) { writeJSON(SESSION_KEY, { uid: uid, at: Date.now() }); }
  function clearSession() { try { global.localStorage.removeItem(SESSION_KEY); } catch (e) {} }
  function currentId() { var s = readJSON(SESSION_KEY, null); return s && s.uid ? s.uid : null; }
  function current() { var id = currentId(); return id ? publicUser(byId(id)) : null; }

  function list() { return accounts().map(publicUser); }

  function gatePrefs() { return readJSON(PREFS_KEY, { lang: 'en', theme: 'light', languageChosen: false }); }
  function setGatePrefs(p) {
    var old = gatePrefs(); p = p || {};
    writeJSON(PREFS_KEY, {
      lang: p.lang === 'en' || p.lang === 'fa' ? p.lang : (old.lang === 'fa' ? 'fa' : 'en'),
      theme: p.theme || old.theme || 'light',
      languageChosen: p.languageChosen === undefined ? !!old.languageChosen : !!p.languageChosen
    });
  }

  global.Auth = {
    register: register, login: login, loginWithGoogle: loginWithGoogle, logout: clearSession, resetPassword: resetPassword,
    changePassword: changePassword, updateProfile: updateProfile, deleteAccount: deleteAccount,
    current: current, currentId: currentId, list: list, byId: function (id) { return publicUser(byId(id)); },
    gatePrefs: gatePrefs, setGatePrefs: setGatePrefs,
    AVATAR_COLORS: AVATAR_COLORS, sha256: sha256
  };
})(window);
