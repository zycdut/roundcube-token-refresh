/**
 * Token Refresh: fetch a fresh request token before submitting a stale
 * login form. See token_refresh.php.
 *
 * @license GNU GPLv3+
 */
(function () {
    'use strict';

    var loaded = Date.now();
    var busy = false;

    function findForm() {
        var token = document.querySelector('form input[name="_token"]');
        return token && token.form && token.form.querySelector('input[name="_pass"]') ? token.form : null;
    }

    function submit(form) {
        // The prototype method: a field named "submit" would shadow form.submit
        HTMLFormElement.prototype.submit.call(form);
    }

    function refresh(form) {
        // Same-origin GET of the login page: starts a new temporary session
        // (new session cookie) and returns a form holding its token.
        return fetch('./?_task=login', { credentials: 'same-origin', cache: 'no-store' })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('HTTP ' + response.status);
                }
                return response.text();
            })
            .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                var fresh = doc.querySelector('form input[name="_token"]');

                if (fresh && fresh.value) {
                    form.querySelector('input[name="_token"]').value = fresh.value;
                    if (window.rcmail && rcmail.env) {
                        rcmail.env.request_token = fresh.value;
                    }
                    loaded = Date.now();
                }
            });
    }

    function init() {
        var form = findForm();
        var after = window.rcmail && rcmail.env ? parseInt(rcmail.env.token_refresh_after, 10) : 0;

        if (!form || !window.fetch || !window.DOMParser) {
            return;
        }
        if (!after || after < 1) {
            after = 300;
        }

        form.addEventListener('submit', function (event) {
            if (busy) {
                event.preventDefault();
                return;
            }
            if (event.defaultPrevented || Date.now() - loaded < after * 1000) {
                return;
            }

            event.preventDefault();
            busy = true;

            // Whatever happens, submit: at worst the user sees the old error.
            refresh(form).catch(function () {}).then(function () {
                submit(form);
            });
        });

        // Page restored from the back/forward cache: allow another submit
        window.addEventListener('pageshow', function (event) {
            if (event.persisted) {
                busy = false;
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
