/* ─────────────────────────────────────────────────────────────
   Survey Manager – Google sign-in for the website
   Shows Google's account chooser (the accounts on this phone / browser).
   The chosen account is confirmed by the Apps Script, which gives this
   phone a pass for CONFIG.LOGIN_DAYS. Several accounts can be signed in;
   the forms then let you pick which email to use.
   Switched on by SM_GOOGLE_CLIENT_ID in config.js.
   ───────────────────────────────────────────────────────────── */
(function () {
  var CID = window.SM_GOOGLE_CLIENT_ID || '';
  var KEY = 'sm_accounts', CUR = 'sm_current_email';

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function valid() { return read().filter(function (a) { return a && a.token && a.exp > Date.now() + 60000; }); }

  var gis = null;
  function loadGis() {
    return gis || (gis = new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = ok; s.onerror = function () { gis = null; fail(new Error('Could not load Google sign-in — check the internet')); };
      document.head.appendChild(s);
    }));
  }

  // the server call used for signing in (the normal run() waits for sign-in, so it can't be used here)
  function signInOnServer(credential) {
    return fetch(window.SM_API_URL, {
      method: 'POST', redirect: 'follow', credentials: 'omit', cache: 'no-store',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: 'signIn', arg: credential })
    }).then(function (r) { return r.text(); }).then(function (t) {
      var j; try { j = JSON.parse(t); } catch (e) { throw new Error('The server did not answer — check config.js and that the script is deployed for Anyone'); }
      if (!j.ok) throw new Error(j.error || 'Sign-in failed');
      return j.result;
    });
  }

  var CSS = '#smLogin{position:fixed;inset:0;z-index:9999;background:rgba(242,243,240,.97);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#smLogin .card{background:#fff;border:1px solid #dfe5df;border-radius:16px;max-width:380px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.08)}' +
    '#smLogin img{width:64px;height:64px;border-radius:14px}' +
    '#smLogin h2{margin:12px 0 4px;color:#1b5e3a;font-size:1.3rem}' +
    '#smLogin p{margin:0 0 18px;color:#5b6b60;font-size:.92rem;line-height:1.4}' +
    '#smLogin .gbtn{display:flex;justify-content:center;min-height:44px}' +
    '#smLogin .msg{margin-top:14px;font-size:.86rem;min-height:1.2em;color:#5b6b60}' +
    '#smLogin .msg.err{color:#8e2a1f}' +
    '#smLogin .small{margin-top:16px;font-size:.78rem;color:#7b8a80}' +
    '#smLogin .cancel{margin-top:12px;background:none;border:0;color:#1b5e3a;font:inherit;font-size:.9rem;cursor:pointer;text-decoration:underline}';

  var waiting = null;          // {ok, fail} of the sign-in that is open now
  function showLogin(cancelable, title) {
    if (waiting) return waiting.promise;
    var w = {}; w.promise = new Promise(function (ok, fail) { w.ok = ok; w.fail = fail; }); waiting = w;
    if (!document.getElementById('smLoginCss')) {
      var st = document.createElement('style'); st.id = 'smLoginCss'; st.textContent = CSS; document.head.appendChild(st);
    }
    var box = document.createElement('div'); box.id = 'smLogin';
    box.innerHTML = '<div class="card"><img src="icon-192.png" alt="">' +
      '<h2>' + (title || 'Survey Manager') + '</h2>' +
      '<p>Sign in with your Google account to open the survey forms. Choose the account you use for field work.</p>' +
      '<div class="gbtn" id="smGbtn"></div><div class="msg" id="smMsg">Loading Google sign-in…</div>' +
      (cancelable ? '<button class="cancel" type="button" id="smCancel">Cancel</button>' : '') +
      '<div class="small">Any Google account can be used. Its email is saved with each form you submit.</div></div>';
    document.body.appendChild(box);
    var msg = function (t, err) { var m = document.getElementById('smMsg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); };
    var close = function () { box.remove(); waiting = null; };
    if (cancelable) document.getElementById('smCancel').onclick = function () { close(); try { google.accounts.id.cancel(); } catch (e) {} w.fail(new Error('cancelled')); };

    loadGis().then(function () {
      google.accounts.id.initialize({
        client_id: CID, auto_select: false, cancel_on_tap_outside: false, use_fedcm_for_prompt: true, context: 'signin',
        callback: function (resp) {
          msg('Signing in…');
          signInOnServer(resp.credential).then(function (acc) {
            var list = valid().filter(function (a) { return a.email !== acc.email; });
            list.unshift(acc); write(list);
            try { localStorage.setItem(CUR, acc.email); } catch (e) {}
            close(); w.ok(acc);
            document.dispatchEvent(new CustomEvent('sm-accounts'));
          }).catch(function (e) { msg(e.message, true); });
        }
      });
      google.accounts.id.renderButton(document.getElementById('smGbtn'),
        { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', width: 280 });
      msg('');
      try { google.accounts.id.prompt(); } catch (e) {}   // also offers the phone's accounts in Google's own pop-up
    }).catch(function (e) { msg(e.message, true); });
    return w.promise;
  }

  window.SM_AUTH = {
    enabled: !!CID,
    accounts: valid,
    tokens: function () { return valid().map(function (a) { return a.token; }); },
    current: function () {
      var list = valid(), c = ''; try { c = localStorage.getItem(CUR) || ''; } catch (e) {}
      return (list.find(function (a) { return a.email === c; }) || list[0] || null);
    },
    setCurrent: function (email) { try { localStorage.setItem(CUR, email); } catch (e) {} },
    /** resolves when at least one account is signed in (shows the chooser if none) */
    ensure: function () { return !CID || valid().length ? Promise.resolve(this.current()) : showLogin(false); },
    /** sign in one more account (e.g. "use another email" in a form) */
    add: function () { return showLogin(true, 'Add a Google account'); },
    signOut: function (email) {
      write(email ? valid().filter(function (a) { return a.email !== email; }) : []);
      try { google.accounts.id.disableAutoSelect(); } catch (e) {}
      document.dispatchEvent(new CustomEvent('sm-accounts'));
    },
    /** the server refused our pass (e.g. the secret changed) → sign in again */
    expired: function () { write([]); return showLogin(false); }
  };
})();
