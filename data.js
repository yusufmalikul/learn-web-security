// Kurikulum. type: read | setup | lab | real | review
const P = 'https://portswigger.net/web-security/';
const L = (t, u) => ({ t, u: P + u, type: 'lab' });
const R = (t, u) => ({ t, u: u.startsWith('http') ? u : P + u, type: 'read' });
const REAL = (t) => ({ t, type: 'real' });
const D = (label, items) => ({ label, items });
const OFF = D('Hari 7', []);
OFF.off = true;

export const POINTS = { read: 3, setup: 5, lab: 10, real: 25, review: 15, day: 5, week: 50 };

export const WEEKS = [
  {
    n: 1, title: 'Access control', sub: '13 lab',
    days: [
      D('Hari 1', [
        R('Baca: Access control', 'access-control'),
        L('Unprotected admin functionality', 'access-control/lab-unprotected-admin-functionality'),
        L('Unprotected admin functionality with unpredictable URL', 'access-control/lab-unprotected-admin-functionality-with-unpredictable-url'),
        L('User role controlled by request parameter', 'access-control/lab-user-role-controlled-by-request-parameter'),
      ]),
      D('Hari 2', [
        L('User role can be modified in user profile', 'access-control/lab-user-role-can-be-modified-in-user-profile'),
        L('User ID controlled by request parameter', 'access-control/lab-user-id-controlled-by-request-parameter'),
        L('User ID controlled by request parameter, with unpredictable user IDs', 'access-control/lab-user-id-controlled-by-request-parameter-with-unpredictable-user-ids'),
      ]),
      D('Hari 3', [
        L('User ID controlled by request parameter with data leakage in redirect', 'access-control/lab-user-id-controlled-by-request-parameter-with-data-leakage-in-redirect'),
        L('User ID controlled by request parameter with password disclosure', 'access-control/lab-user-id-controlled-by-request-parameter-with-password-disclosure'),
        L('Insecure direct object references', 'access-control/lab-insecure-direct-object-references'),
      ]),
      D('Hari 4', [
        L('URL-based access control can be circumvented', 'access-control/lab-url-based-access-control-can-be-circumvented'),
        L('Method-based access control can be circumvented', 'access-control/lab-method-based-access-control-can-be-circumvented'),
      ]),
      D('Hari 5', [
        L('Multi-step process with no access control on one step', 'access-control/lab-multi-step-process-with-no-access-control-on-one-step'),
        L('Referer-based access control', 'access-control/lab-referer-based-access-control'),
        { t: 'Ulang 2 lab yang paling susah', type: 'review' },
      ]),
      D('Hari 6', [REAL('Target nyata, 2 jam, satu program. Cari yang scope-nya lebar dan VDP dulu.')]),
      OFF,
    ],
  },
  {
    n: 2, title: 'Auth & logic', sub: 'Brute-force, 2FA, reset',
    note: 'Intruder Community di-throttle. Install Turbo Intruder dari BApp Store di hari 1, itu satu-satunya exception aturan nomor 2.',
    links: [
      { t: 'Wordlist: usernames', u: P + 'authentication/auth-lab-usernames' },
      { t: 'Wordlist: passwords', u: P + 'authentication/auth-lab-passwords' },
    ],
    days: [
      D('Hari 1', [
        { t: 'Install Turbo Intruder dari BApp Store', type: 'setup' },
        R('Baca: Password-based authentication', 'authentication/password-based'),
        L('Username enumeration via different responses', 'authentication/password-based/lab-username-enumeration-via-different-responses'),
      ]),
      D('Hari 2', [
        L('Username enumeration via subtly different responses', 'authentication/password-based/lab-username-enumeration-via-subtly-different-responses'),
        L('Username enumeration via response timing', 'authentication/password-based/lab-username-enumeration-via-response-timing'),
      ]),
      D('Hari 3', [
        L('Broken brute-force protection, IP block', 'authentication/password-based/lab-broken-bruteforce-protection-ip-block'),
        L('Username enumeration via account lock', 'authentication/password-based/lab-username-enumeration-via-account-lock'),
      ]),
      D('Hari 4', [
        R('Baca: Multi-factor authentication', 'authentication/multi-factor'),
        L('2FA simple bypass', 'authentication/multi-factor/lab-2fa-simple-bypass'),
        L('2FA broken logic', 'authentication/multi-factor/lab-2fa-broken-logic'),
      ]),
      D('Hari 5', [
        L('Password reset broken logic', 'authentication/other-mechanisms/lab-password-reset-broken-logic'),
        L('Password reset poisoning via middleware', 'authentication/other-mechanisms/lab-password-reset-poisoning-via-middleware'),
      ]),
      D('Hari 6', [
        L('Password brute-force via password change', 'authentication/other-mechanisms/lab-password-brute-force-via-password-change'),
        REAL('Target nyata'),
      ]),
      OFF,
    ],
  },
  {
    n: 3, title: 'SQL injection', sub: 'UNION, blind, error-based',
    days: [
      D('Hari 1', [
        L('SQLi: retrieval of hidden data', 'sql-injection/lab-retrieve-hidden-data'),
        L('SQLi: login bypass', 'sql-injection/lab-login-bypass'),
      ]),
      D('Hari 2', [
        L('UNION: determine number of columns', 'sql-injection/union-attacks/lab-determine-number-of-columns'),
        L('UNION: find column containing text', 'sql-injection/union-attacks/lab-find-column-containing-text'),
      ]),
      D('Hari 3', [
        L('UNION: retrieve data from other tables', 'sql-injection/union-attacks/lab-retrieve-data-from-other-tables'),
        L('UNION: multiple values in single column', 'sql-injection/union-attacks/lab-retrieve-multiple-values-in-single-column'),
      ]),
      D('Hari 4', [
        L('Blind SQLi with conditional responses', 'sql-injection/blind/lab-conditional-responses'),
        L('Blind SQLi with conditional errors', 'sql-injection/blind/lab-conditional-errors'),
      ]),
      D('Hari 5', [
        L('Blind SQLi with time delays', 'sql-injection/blind/lab-time-delays'),
        L('Visible error-based SQLi', 'sql-injection/blind/lab-sql-injection-visible-error-based'),
      ]),
      D('Hari 6', [REAL('Target nyata')]),
      OFF,
    ],
  },
  {
    n: 4, title: 'SSRF, upload, traversal', sub: 'Server-side',
    days: [
      D('Hari 1', [
        L('Basic SSRF against the local server', 'ssrf/lab-basic-ssrf-against-localhost'),
        L('Basic SSRF against another back-end system', 'ssrf/lab-basic-ssrf-against-backend-system'),
      ]),
      D('Hari 2', [
        L('SSRF with blacklist-based input filter', 'ssrf/lab-ssrf-with-blacklist-filter'),
        L('SSRF with filter bypass via open redirection', 'ssrf/lab-ssrf-filter-bypass-via-open-redirection'),
      ]),
      D('Hari 3', [
        L('RCE via web shell upload', 'file-upload/lab-file-upload-remote-code-execution-via-web-shell-upload'),
        L('Web shell upload via Content-Type bypass', 'file-upload/lab-file-upload-web-shell-upload-via-content-type-restriction-bypass'),
      ]),
      D('Hari 4', [
        L('Web shell upload via path traversal', 'file-upload/lab-file-upload-web-shell-upload-via-path-traversal'),
        L('Web shell upload via extension blacklist bypass', 'file-upload/lab-file-upload-web-shell-upload-via-extension-blacklist-bypass'),
      ]),
      D('Hari 5', [
        L('File path traversal, simple case', 'file-path-traversal/lab-simple'),
        L('Traversal: absolute path bypass', 'file-path-traversal/lab-absolute-path-bypass'),
        L('Traversal: superfluous URL-decode', 'file-path-traversal/lab-superfluous-url-decode'),
      ]),
      D('Hari 6', [REAL('Target nyata')]),
      OFF,
    ],
  },
  {
    n: 5, title: 'XSS', sub: 'Cross-site scripting',
    days: [
      D('Hari 1', [
        L('Stored XSS, HTML context', 'cross-site-scripting/stored/lab-html-context-nothing-encoded'),
        L('Reflected XSS, HTML context', 'cross-site-scripting/reflected/lab-html-context-nothing-encoded'),
      ]),
      D('Hari 2', [
        L('Attribute, angle brackets encoded', 'cross-site-scripting/contexts/lab-attribute-angle-brackets-html-encoded'),
        L('Anchor href, double quotes encoded', 'cross-site-scripting/contexts/lab-href-attribute-double-quotes-html-encoded'),
      ]),
      D('Hari 3', [
        L('JS string, angle brackets encoded', 'cross-site-scripting/contexts/lab-javascript-string-angle-brackets-html-encoded'),
        L('JS string, single quote and backslash escaped', 'cross-site-scripting/contexts/lab-javascript-string-single-quote-backslash-escaped'),
      ]),
      D('Hari 4', [
        L('Template literal', 'cross-site-scripting/contexts/lab-javascript-template-literal-angle-brackets-single-double-quotes-backslash-backticks-escaped'),
        L('Canonical link tag', 'cross-site-scripting/contexts/lab-canonical-link-tag'),
      ]),
      D('Hari 5', [
        L('Most tags and attributes blocked', 'cross-site-scripting/contexts/lab-html-context-with-most-tags-and-attributes-blocked'),
        L('Some SVG markup allowed', 'cross-site-scripting/contexts/lab-some-svg-markup-allowed'),
      ]),
      D('Hari 6', [REAL('Target nyata')]),
      OFF,
    ],
  },
  {
    n: 6, title: 'API + konsolidasi', sub: 'Lulus atau cuma pernah lihat',
    days: [
      D('Hari 1', [L('Exploiting an API endpoint using documentation', 'api-testing/lab-exploiting-api-endpoint-using-documentation')]),
      D('Hari 2', [L('Finding and exploiting an unused API endpoint', 'api-testing/lab-exploiting-unused-api-endpoint')]),
      D('Hari 3', [L('Mass assignment', 'api-testing/lab-exploiting-mass-assignment-vulnerability')]),
      Object.assign(D('Hari 4', [{ t: 'Ulang semua lab yang dulu kamu buka solusinya, tanpa solusi (bagian 1)', type: 'review' }]), { reviewList: true }),
      Object.assign(D('Hari 5', [{ t: 'Ulang semua lab yang dulu kamu buka solusinya, tanpa solusi (bagian 2)', type: 'review' }]), { reviewList: true }),
      D('Hari 6', [REAL('Target nyata, submit report pertama kalau ada temuan.')]),
      OFF,
    ],
  },
];

// Beri id stabil: w{minggu}d{hari}i{urut}
for (const w of WEEKS) {
  w.days.forEach((d, di) => {
    d.items.forEach((it, ii) => {
      it.id = `w${w.n}d${di + 1}i${ii + 1}`;
      it.points = POINTS[it.type];
    });
  });
}
export const ITEMS = new Map(WEEKS.flatMap((w) => w.days.flatMap((d) => d.items)).map((i) => [i.id, i]));

export const LEVELS = [
  { name: 'Script Kiddie', min: 0 },
  { name: 'Curious Hacker', min: 100 },
  { name: 'Bug Hunter', min: 300 },
  { name: 'Pentester', min: 600 },
  { name: 'Red Teamer', min: 1000 },
  { name: 'Elite', min: 1400 },
];
