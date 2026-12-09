# token_refresh

A Roundcube plugin that stops the first login attempt failing with
**"Invalid request! No data was saved."**

## The problem

Roundcube's login form carries a request token (CSRF protection) held in a
temporary session. That session expires after `session_lifetime` minutes
(10 by default). If the login page has been open for longer than that — for
example a tab left on the "session expired" page — the first login attempt is
rejected, and the second one works because the error page has a fresh token.

## What the plugin does

It adds a small script to the login page. When the form is submitted and the
page is older than half of `session_lifetime`, the script first requests the
login page again from the same origin, copies the fresh token into the form,
and then submits. If the refresh fails for any reason the form is submitted
unchanged.

The token check itself is untouched: a forged cross-site login is still
rejected, because another site cannot read the response that holds the token.

## Installation

Tested with Roundcube 1.6.

    cd /path/to/roundcube/plugins
    git clone https://github.com/zycdut/roundcube-token-refresh.git token_refresh

The directory must be called `token_refresh`. Then add it to
`config/config.inc.php`:

    $config['plugins'][] = 'token_refresh';

There is nothing to configure.

## Licence

GPL-3.0-or-later, the same as Roundcube.
