$(document).ready(function () {
    var App = {
        canvas: $('#canvas'),
        token: localStorage.getItem('token'),
        useruid: localStorage.getItem('useruid'),
        authenticate: function () {},
        initialize: function () {
            App.authenticate();
        },
    };

    App.initialize();

    $.Mustache.options.warnOnMissingTemplates = true;

    function hasher(location) {
        window.location.hash = location;
    }

    function clearPanel() {
        App.canvas.hide().fadeIn(200);
    }

    $.Mustache.load('auth/templates/auth.html').done(function () {
        Path.map('#/login/').to(function () {
            App.canvas.html('').append($.Mustache.render('login'));
        });

        Path.map('#/signup/').to(function () {
            App.canvas.html('').append($.Mustache.render('signup'));
        });

        Path.map('#/logout/').to(function () {
            App.canvas.html('').append($.Mustache.render('logout'));
            populateHome();
        });

        Path.map('#/forgot-password/').to(function () {
            App.canvas.html('').append($.Mustache.render('forgot-password'));
        });

        Path.rescue(function () {
            App.canvas.html('').append($.Mustache.render('404'));
        });

        Path.root('#/login/');

        Path.listen();
    });

    // === APP.JS === //
    // === REGISTER === //
    let isLogShown = false;

    $(document).on('submit', '#register-form', (event) => {
        event.preventDefault();

        const data = validateRegisterForm();

        if (!data) {
            return;
        }

        if (!isLogShown) {
            LogUserData(data);
            toggleLogContainer();

            isLogShown = true;
            $('#register-button').text('Register');

            return;
        }

        saveUserData(data);
        toggleLogContainer();

        const $form = $('#register-form');
        $form.trigger('reset');

        isLogShown = false;
        $('#register-button').text('Print Values');
    });

    // === LOGIN === //
    $(document).on('submit', '#login-form', (event) => {
        event.preventDefault();

        if (localStorage.getItem('currentUser') !== null) {
            alert('You cannot log in!');
            return;
        }

        const credentials = validateLoginForm();

        if (!credentials) {
            return;
        }

        const user = getUserByUsername(credentials.USERNAME);

        if (user && user.PASSWORD === credentials.PASSWORD) {
            localStorage.setItem('currentUser', credentials.USERNAME);
            hasher('#/logout/');
        } else {
            alert('Invalid User');
        }
    });

    // === FORGOT PASSWORD === //
    $(document).on('submit', '#forgot-form', (event) => {
        event.preventDefault();

        const user = getUserByEmail($('#forgot-email').val().trim());

        if (!user) {
            alert('Invalid Email');
            return;
        }

        const password = validatePassword($('#forgot-new-password').val());

        if (password === false) {
            return;
        }

        user.PASSWORD = password;
        saveUserData(user);
        hasher('#/login/');
    });

    // === HOME === //
    function populateHome() {
        const user = localStorage.getItem('currentUser');
        const data = user ? getUserByUsername(user) : null;

        if (!data) {
            return;
        }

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

    $(document).on('click', '#logout-button', (event) => {
        event.preventDefault();

        localStorage.removeItem('currentUser');
        hasher('#/login/');
    });

    $(document).on('submit', '#search-form', (event) => {
        event.preventDefault();

        const data = getUserByUsername($('#search-username').val().trim()) ?? null;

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

    // === VALIDATION.JS === //
    function validateLoginForm() {
        const username = validateUsername($('#login-username').val().trim());

        if (username === false) {
            return false;
        }

        const password = validatePassword($('#login-password').val());

        if (password === false) {
            return false;
        }

        return {
            USERNAME: username,
            PASSWORD: password,
        };
    }

    function validateRegisterForm() {
        const firstName = validateFirstName($('#register-first-name').val().trim());

        if (firstName === false) {
            return false;
        }

        const middleInitial = validateMiddleInitial($('#register-middle-initial').val().trim());

        if (middleInitial === false) {
            return false;
        }

        const lastName = validateLastName($('#register-last-name').val().trim());

        if (lastName === false) {
            return false;
        }

        const nickname = validateNickname($('#register-nickname').val().trim());

        if (nickname === false) {
            return false;
        }

        const birthDate = validateBirthDate($('#register-birth-date').val().trim());

        if (birthDate === false) {
            return false;
        }

        const contactNumber = validateContactNumber($('#register-contact-number').val().trim());

        if (contactNumber === false) {
            return false;
        }

        const address = validateAddress($('#register-address').val().trim());

        if (address === false) {
            return false;
        }

        const username = validateUsername($('#register-username').val().trim(), true);

        if (username === false) {
            return false;
        }

        const email = validateEmail($('#register-email').val().trim());

        if (email === false) {
            return false;
        }

        const password = validatePassword($('#register-password').val());

        if (password === false) {
            return false;
        }

        const fullName = firstName + ' ' + (middleInitial ? middleInitial + '. ' : '') + lastName;
        const age = getAge(birthDate);

        return {
            'FULL NAME': fullName,
            NICKNAME: nickname,
            'BIRTH DATE': birthDate,
            AGE: age,
            'CONTACT NUMBER': contactNumber,
            ADDRESS: address,
            USERNAME: username,
            EMAIL: email,
            PASSWORD: password,
        };
    }

    function validateFirstName(value) {
        if (value === '') {
            alert('Invalid First Name: Must not be empty!');
            return false;
        }

        if (value.length < 2 || value.length > 50) {
            alert('Invalid First Name: Must be between 2 and 50 characters!');
            return false;
        }

        if (!/^[A-Za-z -]+$/.test(value)) {
            alert('Invalid First Name: Must contain only letters, spaces, or hyphens!');
            return false;
        }

        return value;
    }

    function validateMiddleInitial(value) {
        if (value === '') {
            return '';
        }

        if (value.length !== 1) {
            alert('Invalid Middle Initial: Must be exactly 1 character!');
            return false;
        }

        if (!/^[A-Z]$/.test(value)) {
            alert('Invalid Middle Initial: Must be an uppercase letter!');
            return false;
        }

        return value;
    }

    function validateLastName(value) {
        if (value === '') {
            alert('Invalid Last Name: Must not be empty!');
            return false;
        }

        if (value.length < 2 || value.length > 50) {
            alert('Invalid Last Name: Must be between 2 and 50 characters!');
            return false;
        }

        if (!/^[A-Za-z -]+$/.test(value)) {
            alert('Invalid Last Name: Must contain only letters, spaces, or hyphens!');
            return false;
        }

        return value;
    }

    function validateNickname(value) {
        if (value === '') {
            alert('Invalid Nickname: Must not be empty!');
            return false;
        }

        if (value.length < 2 || value.length > 50) {
            alert('Invalid Nickname: Must be between 2 and 50 characters!');
            return false;
        }

        if (!/^[A-Za-z -]+$/.test(value)) {
            alert('Invalid Nickname: Must contain only letters, spaces, or hyphens!');
            return false;
        }

        return value;
    }

    // Birthdate not yet fully understood =)
    function validateBirthDate(value) {
        if (value === '') {
            alert('Invalid Birthdate: Must not be empty!');
            return false;
        }

        if (value.length !== 10) {
            alert('Invalid Birthdate: Must be exactly 10 characters in MM-DD-YYYY format!');
            return false;
        }

        if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) {
            alert('Invalid Birthdate: Must follow MM-DD-YYYY format!');
            return false;
        }

        const month = Number(value.charAt(0) + value.charAt(1));
        const day = Number(value.charAt(3) + value.charAt(4));
        const year = Number(value.charAt(6) + value.charAt(7) + value.charAt(8) + value.charAt(9));

        if (month < 1 || month > 12) {
            alert('Invalid Birthdate: Month must be between 01 and 12!');
            return false;
        }

        if (day < 1 || day > 31) {
            alert('Invalid Birthdate: Day must be between 01 and 31!');
            return false;
        }

        if (year < 1900) {
            alert('Invalid Birthdate: Year must be 1900 or later!');
            return false;
        }

        const today = new Date();

        if (year > today.getFullYear() || (year === today.getFullYear() && month > today.getMonth() + 1) || (year === today.getFullYear() && month === today.getMonth() + 1 && day > today.getDate())) {
            alert('Invalid Birthdate: Date cannot be in the future!');
            return false;
        }

        if ((month === 4 || month === 6 || month === 9 || month === 11) && day > 30) {
            alert('Invalid Birthdate: Selected month only has 30 days!');
            return false;
        }

        if (month === 2) {
            const isLeapYear = (year % 4 === 0 && year % 100 != 0) || year % 400 === 0;
            if (day > (isLeapYear ? 29 : 28)) {
                alert('Invalid Birthdate: February does not have that many days!');
                return false;
            }
        }

        return value;
    }

    function validateContactNumber(value) {
        if (value === '') {
            alert('Invalid Contact Number: Must not be empty!');
            return false;
        }

        if (value.length !== 11) {
            alert('Invalid Contact Number: Must be exactly 11 digits!');
            return false;
        }

        if (!/^09\d{9}$/.test(value)) {
            alert('Invalid Contact Number: Must start with 09 and contain numbers only!');
            return false;
        }

        return value;
    }

    function validateAddress(value) {
        if (value === '') {
            alert('Invalid Address: Must not be empty!');
            return false;
        }

        if (value.length < 5 || value.length > 150) {
            alert('Invalid Address: Must be between 5 and 150 characters!');
            return false;
        }

        if (!/^[A-Za-z0-9\s.,#'\/-]+$/.test(value)) {
            alert('Invalid Address: Must contain only letters, numbers, spaces, and valid punctuation!');
            return false;
        }

        return value;
    }

    function validateUsername(value, checkForDuplicate = false) {
        if (value === '') {
            alert('Invalid Username: Must not be empty!');
            return false;
        }

        if (value.length < 3 || value.length > 20) {
            alert('Invalid Username: Must be between 3 and 20 characters!');
            return false;
        }

        if (!/^[A-Za-z0-9_]+$/.test(value)) {
            alert('Invalid Username: Must contain only letters, numbers, or underscores!');
            return false;
        }

        if (checkForDuplicate && (value === 'currentUser' || getUserByUsername(value) !== null)) {
            alert('Invalid Username: This username is already registered!');
            return false;
        }

        return value;
    }

    function validateEmail(value) {
        if (value === '') {
            alert('Invalid Email: Must not be empty!');
            return false;
        }

        if (value.length < 5 || value.length > 150) {
            alert('Invalid Email: Must be between 5 and 150 characters!');
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            alert('Invalid Email: Must be a valid email address!');
            return false;
        }

        if (getUserByEmail(value)) {
            alert('Invalid Email: This email is already registered!');
            return false;
        }

        return value;
    }

    function validatePassword(value) {
        if (value === '') {
            alert('Invalid Password: Must not be empty!');
            return false;
        }

        if (value.length < 8 || value.length > 64) {
            alert('Invalid Password: Must be between 8 and 64 characters!');
            return false;
        }

        if (/\s/.test(value)) {
            alert('Invalid Password: Must not contain spaces!');
            return false;
        }

        if (!/[A-Z]/.test(value)) {
            alert('Invalid Password: Must contain at least one uppercase letter!');
            return false;
        }

        if (!/[a-z]/.test(value)) {
            alert('Invalid Password: Must contain at least one lowercase letter!');
            return false;
        }

        if (!/[0-9]/.test(value)) {
            alert('Invalid Password: Must contain at least one number!');
            return false;
        }

        if (!/[^A-Za-z0-9]/.test(value)) {
            alert('Invalid Password: Must contain at least one special character!');
            return false;
        }

        return value;
    }

    // USERS.JS //
    function LogUserData(data) {
        console.log('=== REGISTRATION VALUES ===');

        Object.entries(data).forEach(([key, value]) => {
            console.log(`${key}: ${value}`);

            const elementId = `register-${key.toLowerCase().replaceAll(' ', '-')}-value`;
            const $element = $(`#${elementId}`);

            if ($element.length) {
                $element.text(value);
            }
        });
    }

    function getUserByUsername(username) {
        const user = JSON.parse(localStorage.getItem(username)) ?? null;
        return user;
    }

    function getUserByEmail(value) {
        const normalizedValue = value.toLowerCase();

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);

            if (key === null || key === 'currentUser') {
                continue;
            }

            const user = getUserByUsername(key);

            if (user && typeof user.EMAIL === 'string' && user.EMAIL.toLowerCase() === normalizedValue) {
                return user;
            }
        }

        return null;
    }

    function saveUserData(data) {
        localStorage.setItem(`${data.USERNAME}`, JSON.stringify(data));
        console.log('=== USER SAVED ===');
        console.log(localStorage);
    }

    function deleteUserData(username) {
        const user = getUserByUsername(username);

        if (!user) {
            console.log('No user found!');
            return;
        }

        localStorage.removeItem(username);
        console.log('=== USER DELETED ===');
        console.log(localStorage);
    }

    // UTILS.JS //
    function toggleLogContainer() {
        const $logContainer = $('#log-container');
        $logContainer.prop('hidden', !$logContainer.prop('hidden'));
    }

    function getAge(date) {
        const birthDate = new Date(date);
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference = today.getMonth() - birthDate.getMonth();

        if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return age;
    }
});
