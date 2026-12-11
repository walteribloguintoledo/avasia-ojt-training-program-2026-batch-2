function initializeLoginRouting(hasher) {
    const $signupButton = $('#login-signup-button');
    if ($signupButton.length) {
        $signupButton.on('click', () => {
            hasher('#/signup/');
        });
    }

    const $resetLink = $('#login-reset-link');
    if ($resetLink.length) {
        $resetLink.on('click', (event) => {
            event.preventDefault();
            hasher('#/reset/');
        });
    }

    const $signupLink = $('#login-signup-link');
    if ($signupLink.length) {
        $signupLink.on('click', (event) => {
            event.preventDefault();
            hasher('#/signup/');
        });
    }
}

function initializeSignupRouting(hasher) {
    const $loginButton = $('#signup-login-button');
    if ($loginButton.length) {
        $loginButton.on('click', () => {
            hasher('#/login/');
        });
    }

    const $loginLink = $('#signup-login-link');
    if ($loginLink.length) {
        $loginLink.on('click', (event) => {
            event.preventDefault();
            hasher('#/login/');
        });
    }
}

function initializeResetRouting(hasher) {
    const $loginButton = $('#reset-login-button');
    if ($loginButton.length) {
        $loginButton.on('click', () => {
            hasher('#/login/');
        });
    }

    const $signupButton = $('#reset-signup-button');
    if ($signupButton.length) {
        $signupButton.on('click', () => {
            hasher('#/signup/');
        });
    }

    const $loginLink = $('#reset-login-link');
    if ($loginLink.length) {
        $loginLink.on('click', (event) => {
            event.preventDefault();
            hasher('#/login/');
        });
    }
}

function initializeHomeRouting(hasher) {
    const $logoutButton = $('#home-logout-button');
    if ($logoutButton.length) {
        $logoutButton.on('click', () => {
            const token = localStorage.getItem('token');

            const completeLogout = () => {
                localStorage.removeItem('token');
                hasher('#/login/');
            };

            if (!token) {
                completeLogout();
                return;
            }

            $.ajax({
                url: '/design/api/auth/logout:' + encodeURIComponent(token),
                method: 'POST',
            }).always(() => {
                completeLogout();
            });
        });
    }
}
