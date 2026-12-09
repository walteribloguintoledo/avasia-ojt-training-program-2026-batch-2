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

    $.Mustache.load('templates/auth.html').done(function () {
        Path.map('#/login/').to(function () {
            App.canvas.html('').append($.Mustache.render('login'));

            $('#login-form').on('submit', (event) => {
                event.preventDefault();

                const credentials = validateLoginForm();

                if (!credentials) {
                    return;
                }

                $.ajax({
                    url: '/day4/api/auth/login.php',
                    method: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify({
                        username: credentials.username,
                        password: credentials.password,
                    }),
                })
                    .done((response) => {
                        if (!response.ok) {
                            alert(response.message);
                            return;
                        }

                        alert(response.message);
                        hasher('#/logout/');
                    })
                    .fail((jqXHR) => {
                        const message = jqXHR.responseJSON?.message;
                        alert(message);
                    });
            });
        });

        Path.map('#/signup/').to(function () {
            App.canvas.html('').append($.Mustache.render('signup'));

            let isLogShown = false;

            $('#register-form').on('submit', (event) => {
                event.preventDefault();

                const data = validateRegisterForm();

                if (!data) {
                    return;
                }

                if (!isLogShown) {
                    toggleLogContainer();

                    isLogShown = true;
                    $('#register-button').text('Register');

                    return;
                }

                $.ajax({
                    url: '/day4/api/auth/register.php',
                    method: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify({
                        fullName: data.fullName,
                        nickname: data.nickname,
                        birthDate: data.birthDate,
                        age: data.age,
                        mobileNumber: data.mobileNumber,
                        address: data.address,
                        username: data.username,
                        email: data.email,
                        password: data.password,
                    }),
                })
                    .done((response) => {
                        if (!response.ok) {
                            alert(response.message);
                            return;
                        }

                        alert(response.message);
                        toggleLogContainer();

                        const $form = $('#register-form');
                        $form.trigger('reset');

                        isLogShown = false;
                        $('#register-button').text('Print Values');
                    })
                    .fail((jqXHR) => {
                        const message = jqXHR.responseJSON?.message;
                        alert(message);
                    });
            });
        });

        Path.map('#/logout/').to(function () {
            $.getJSON('/day4/api/session/get-session.php')
                .done((response) => {
                    if (!response || !response.ok || !response.authenticated || !response.user) {
                        alert(response.message);
                        hasher('#/login/');

                        return;
                    }

                    const currentUser = response.user;

                    App.canvas.html('').append($.Mustache.render('logout'));

                    function displayUserDetails() {
                        $('#home-greet').text(`Welcome ${currentUser.username}`);
                        $('#home-full-name').text(currentUser.fullName);
                        $('#home-email').text(currentUser.email);
                        $('#home-username').text(currentUser.username);
                        $('#home-contact').text(currentUser.mobileNumber);
                        $('#home-nickname').text(currentUser.nickname);
                        $('#home-address').text(currentUser.address);
                        $('#home-birth-date').text(formatBirthDate(currentUser.birthDate));
                        $('#home-age').text(currentUser.age ?? getAge(currentUser.birthDate));
                    }

                    displayUserDetails();

                    const $editOverlay = $('#profile-edit-overlay');
                    const $editForm = $('#profile-edit-form');

                    $('#edit-button').on('click', () => {
                        $('#edit-full-name').val(currentUser.fullName);
                        $('#edit-nickname').val(currentUser.nickname);
                        $('#edit-birth-date').val(formatBirthDate(currentUser.birthDate));
                        $('#edit-contact-number').val(currentUser.mobileNumber);
                        $('#edit-address').val(currentUser.address);

                        $editOverlay.addClass('d-flex').prop('hidden', false);
                        $('#edit-full-name').trigger('focus');
                    });

                    $('#cancel-profile-edit').on('click', () => {
                        $editOverlay.removeClass('d-flex').prop('hidden', true);
                    });

                    $editForm.on('submit', (event) => {
                        event.preventDefault();

                        if (!$editForm[0].checkValidity()) {
                            $editForm[0].reportValidity();
                            return;
                        }

                        const fullName = $('#edit-full-name').val().trim();
                        const nickname = validateNickname($('#edit-nickname').val().trim());
                        if (!nickname) {
                            return;
                        }

                        const birthDate = validateBirthDate($('#edit-birth-date').val().trim());
                        if (!birthDate) {
                            return;
                        }

                        const age = getAge(birthDate);

                        const mobileNumber = validateContactNumber($('#edit-contact-number').val().trim());
                        if (!mobileNumber) {
                            return;
                        }

                        const address = validateAddress($('#edit-address').val().trim());
                        if (!address) {
                            return;
                        }

                        const $saveButton = $('#save-profile-button');
                        $saveButton.prop('disabled', true);

                        $.ajax({
                            url: '/day4/api/user/update-user.php',
                            method: 'POST',
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify({
                                fullName,
                                nickname,
                                birthDate,
                                age,
                                mobileNumber,
                                address,
                            }),
                        })
                            .done((updateResponse) => {
                                if (!updateResponse.ok) {
                                    alert(updateResponse.message || 'Unable to update your profile.');
                                    return;
                                }

                                Object.assign(currentUser, updateResponse.user);
                                displayUserDetails();
                                $editOverlay.removeClass('d-flex').prop('hidden', true);
                                alert(updateResponse.message);
                            })
                            .fail((jqXHR) => {
                                alert(jqXHR.responseJSON?.message || 'Unable to update your profile. Please try again.');
                            })
                            .always(() => {
                                $saveButton.prop('disabled', false);
                            });
                    });

                    $('#logout-button').on('click', (event) => {
                        event.preventDefault();

                        $.ajax({
                            url: '/day4/api/auth/logout.php',
                            method: 'POST',
                            dataType: 'json',
                        }).always(() => {
                            hasher('#/login/');
                        });
                    });
                })
                .fail(() => {
                    hasher('#/login/');
                });
        });

        Path.map('#/forgot-password/').to(function () {
            App.canvas.html('').append($.Mustache.render('forgot-password'));

            $('#forgot-form').on('submit', (event) => {
                event.preventDefault();

                const email = validateEmail($('#forgot-email').val().trim());
                if (!email) {
                    return;
                }

                const password = validatePassword($('#forgot-new-password').val());
                if (password === false) {
                    return;
                }

                $.ajax({
                    url: '/day4/api/auth/forgot-password.php',
                    method: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify({
                        email,
                        password,
                    }),
                })
                    .done((response) => {
                        if (!response.ok) {
                            alert(response.message || 'Unable to reset password.');
                            return;
                        }

                        alert(response.message || 'Password updated.');
                        hasher('#/login/');
                    })
                    .fail((jqXHR) => {
                        alert(jqXHR.responseJSON?.message || 'Unable to reset password.');
                    });
            });
        });

        Path.rescue(function () {
            App.canvas.html('').append($.Mustache.render('404'));
        });

        Path.root('#/login/');

        Path.listen();
    });
});
