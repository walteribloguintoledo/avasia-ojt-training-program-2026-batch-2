$(function () {
    // === REGISTER === //
    const $registerButton = $('#register-button');
    let isLogShown = false;

    $registerButton.on('click', (event) => {
        event.preventDefault();

        const data = validateRegisterForm();

        if (!data) {
            return;
        }

        if (!isLogShown) {
            LogUserData(data);
            toggleLogContainer();

            isLogShown = true;
            $registerButton.text('Register');

            return;
        }

        saveUserData(data);
        toggleLogContainer();

        const $form = $('#register-form');
        $form.trigger('reset');

        isLogShown = false;
        $registerButton.text('Print Values');
    });

    // === LOGIN === //
    const $loginButton = $('#login-button');

    $loginButton.on('click', (event) => {
        event.preventDefault();

        if (localStorage.getItem('currentUser') !== null) {
            alert('You cannot log in!');
            return;
        }

        const credentials = validateLoginForm();

        if (!credentials) {
            return;
        }

        const user = JSON.parse(localStorage.getItem(credentials.USERNAME));

        if (user && user.PASSWORD === credentials.PASSWORD) {
            localStorage.setItem('currentUser', credentials.USERNAME);
            window.location.href = './home.html';
        } else {
            alert('Invalid User');
        }
    });

    // === HOME === //
    if ($('#home-full-name').length) {
        const user = localStorage.getItem('currentUser');
        const data = user ? getUserData(user) : null;

        $('#home-greet').text(`Welcome ${data.USERNAME}`);
        $('#home-full-name').text(data['FULL NAME']);
        $('#home-email').text(data.EMAIL);
        $('#home-username').text(data.USERNAME);
        $('#home-contact').text(data['CONTACT NUMBER']);
        $('#home-nickname').text(data.NICKNAME);
        $('#home-address').text(data.ADDRESS);
        $('#home-birth-date').text(data['BIRTH DATE']);
        $('#home-age').text(data.AGE);
    }

    const $logoutButton = $('#logout-button');

    $logoutButton.on('click', (event) => {
        event.preventDefault();

        localStorage.removeItem('currentUser');
        window.location.href = './login.html';
    });

    const $searchButton = $('#search-button');

    $searchButton.on('click', (event) => {
        event.preventDefault();

        const data = getUserData($('#search-username').val().trim()) ?? null;

        if (data === null) {
            alert('No user found!');

            $('#search-full-name-value').text('EMPTY');
            $('#search-email-value').text('EMPTY');
            $('#search-username-value').text('EMPTY');
            $('#search-contact-number-value').text('EMPTY');
            $('#search-nickname-value').text('EMPTY');
            $('#search-address-value').text('EMPTY');
            $('#search-birth-date-value').text('EMPTY');
            $('#search-age-value').text('EMPTY');
            $('#search-password-value').text('EMPTY');

            return;
        }

        $('#search-full-name-value').text(data['FULL NAME']);
        $('#search-email-value').text(data.EMAIL);
        $('#search-username-value').text(data.USERNAME);
        $('#search-contact-number-value').text(data['CONTACT NUMBER']);
        $('#search-nickname-value').text(data.NICKNAME);
        $('#search-address-value').text(data.ADDRESS);
        $('#search-birth-date-value').text(data['BIRTH DATE']);
        $('#search-age-value').text(data.AGE);
        $('#search-password-value').text(data.PASSWORD);
    });
});
