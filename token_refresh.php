<?php

/**
 * Token Refresh
 *
 * Stops "Invalid request! No data was saved." on the login page.
 *
 * The login form carries a request token that lives in a temporary session.
 * That session expires after session_lifetime minutes (10 by default), so a
 * login page that has been open for longer fails on the first attempt. This
 * plugin adds a script to the login page which, when the page is older than
 * half the session lifetime, fetches a fresh token just before the form is
 * submitted.
 *
 * @license GNU GPLv3+
 */
class token_refresh extends rcube_plugin
{
    public $task = 'login|logout';
    public $noajax = true;

    public function init()
    {
        $this->add_hook('render_page', [$this, 'render_page']);
    }

    public function render_page($args)
    {
        if ($args['template'] == 'login') {
            $rcmail = rcmail::get_instance();
            $lifetime = max(1, (int) $rcmail->config->get('session_lifetime', 10)) * 60;

            // seconds after which the token is refreshed before submitting
            $rcmail->output->set_env('token_refresh_after', (int) floor($lifetime / 2));
            $this->include_script('token_refresh.js');
        }

        return $args;
    }
}
