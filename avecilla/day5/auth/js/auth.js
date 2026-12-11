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

            clearPanel();
            initializeLoginRouting(hasher);

            const $loginForm = $('#login-form');
            if ($loginForm.length) {
                $loginForm.on('submit', (event) => {
                    event.preventDefault();

                    const user = validateLoginForm();
                    if (!user) {
                        return;
                    }

                    $.ajax({
                        url: '/day5/api/auth/login',
                        method: 'POST',
                        contentType: 'application/json',
                        data: JSON.stringify(user),
                        success: (response) => {
                            if (!response || !response.ok || !response.token) {
                                alert(response?.message || 'Login failed.');
                                return;
                            }

                            localStorage.setItem('token', response.token);
                            if (response.user?.uid) {
                                localStorage.setItem('useruid', response.user.uid);
                            }

                            alert(response.message || 'Logged in successfully.');
                            hasher('#/home/');
                        },
                        error: (xhr) => {
                            alert(xhr.responseJSON?.message || 'Login request failed.');
                        },
                    });
                });
            }
        });

        Path.map('#/signup/').to(function () {
            App.canvas.html('').append($.Mustache.render('signup'));

            clearPanel();
            initializeSignupRouting(hasher);
            initializeInputFormatting();

            const $signupForm = $('#signup-form');
            if ($signupForm.length) {
                $signupForm.on('submit', (event) => {
                    event.preventDefault();

                    const user = validateSignupForm();
                    if (!user) {
                        return;
                    }

                    $.ajax({
                        url: '/day5/api/auth/signup',
                        method: 'POST',
                        data: user,
                        dataType: 'json',

                        success: function (response) {
                            if (response.ok) {
                                alert(response.message);

                                hasher('#/login/');
                                return;
                            }

                            alert(response.message || 'Registration failed.');
                        },

                        error: function (xhr) {
                            const response = xhr.responseJSON;
                            alert(response?.message || 'Something went wrong. Please try again.');
                        },
                    });
                });
            }
        });

        Path.map('#/home/').to(function () {
            const token = localStorage.getItem('token');

            if (!token) {
                alert('You are not logged in.');
                hasher('#/login/');
                return;
            }

            $.getJSON('/day5/api/home/:' + encodeURIComponent(token))
                .done(function (response) {
                    if (!response || !response.ok || !response.user) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('useruid');
                        alert(response?.message || 'Session expired. Please log in again.');
                        hasher('#/login/');
                        return;
                    }

                    const formattedBirthDate = formatBirthDate(response.user.birth_date);
                    const computedAge = formattedBirthDate ? getAge(formattedBirthDate) : (response.user.age ?? '');
                    const authenticatedUser = {
                        ...response.user,
                        birth_date: formattedBirthDate,
                        age: computedAge,
                        contact_number: formatContactNumberInput(response.user.contact_number),
                    };
                    const userUid = authenticatedUser.uid || localStorage.getItem('useruid');

                    if (authenticatedUser.uid) {
                        localStorage.setItem('useruid', authenticatedUser.uid);
                    }

                    App.canvas.html('').append($.Mustache.render('home', authenticatedUser));

                    clearPanel();
                    initializeHomeRouting(hasher);
                    initializeInputFormatting();

                    let savedDataValues = null;

                    const $editDataButton = $('#home-edit-data-button');
                    if ($editDataButton.length) {
                        $editDataButton.on('click', () => {
                            const $dataInputs = $('#home-data-form').find('input').not('#home-age');
                            if (!$dataInputs.length) {
                                return;
                            }

                            if (!$dataInputs.first().prop('disabled')) {
                                const currentToken = localStorage.getItem('token');
                                if (!currentToken) {
                                    alert('Session missing. Please log in again.');
                                    hasher('#/login/');
                                    return;
                                }

                                if (!userUid) {
                                    alert('Missing user ID.');
                                    return;
                                }

                                const birthDateValue = $('#home-birth-date').val().trim();
                                const updatedDataPayload = {
                                    fullName: $('#home-full-name').val().trim(),
                                    nickname: $('#home-nickname').val().trim(),
                                    birthDate: birthDateValue,
                                    age: getAge(birthDateValue),
                                    contactNumber: $('#home-contact-number').val().trim(),
                                    address: $('#home-address').val().trim(),
                                };

                                $.ajax({
                                    url: '/day5/api/user/update/' + userUid + ':' + encodeURIComponent(currentToken),
                                    method: 'POST',
                                    contentType: 'application/json',
                                    data: JSON.stringify(updatedDataPayload),
                                    success: (result) => {
                                        if (!result || result.ok === false) {
                                            alert(result?.message || 'Failed to update personal details.');
                                            return;
                                        }

                                        $('#home-age').val(updatedDataPayload.age);
                                        savedDataValues = null;

                                        alert(result.message || 'Personal details updated.');
                                        toggleDataForm(false);
                                    },
                                    error: (xhr) => {
                                        if (xhr.status === 401 || xhr.status === 403) {
                                            localStorage.removeItem('token');
                                            localStorage.removeItem('useruid');
                                            alert('Session expired. Please log in again.');
                                            hasher('#/login/');
                                            return;
                                        }

                                        alert(xhr.responseJSON?.message || 'Error updating personal details.');
                                    },
                                });
                                return;
                            }

                            savedDataValues = {};
                            $dataInputs.each((_, element) => {
                                const $input = $(element);
                                savedDataValues[$input.attr('id')] = $input.val();
                            });

                            toggleDataForm(true);
                        });
                    }

                    const $cancelDataButton = $('#home-cancel-data-button');
                    if ($cancelDataButton.length) {
                        $cancelDataButton.on('click', () => {
                            toggleDataForm(false, savedDataValues);
                            alert('Changes cancelled.');
                        });
                    }
                })
                .fail(function (xhr) {
                    console.error('Home request failed:', xhr.responseJSON);

                    if (xhr.status === 401 || xhr.status === 403) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('useruid');
                        alert('Session expired. Please log in again.');
                        hasher('#/login/');
                        return;
                    }

                    alert(xhr.responseJSON?.message || 'Failed to load home data.');
                });
        });

        Path.map('#/reset/').to(function () {
            App.canvas.html('').append($.Mustache.render('reset'));

            clearPanel();
            initializeResetRouting(hasher);

            const $resetForm = $('#reset-form');
            if ($resetForm.length) {
                $resetForm.on('submit', (event) => {
                    event.preventDefault();

                    const user = validateResetForm();
                    if (!user) {
                        return;
                    }

                    $.ajax({
                        url: '/day5/api/auth/reset',
                        method: 'POST',
                        contentType: 'application/json',
                        data: JSON.stringify(user),
                        success: (response) => {
                            if (!response || response.ok === false) {
                                alert(response?.message || 'Password reset failed.');
                                return;
                            }

                            alert(response.message || 'Password reset successfully.');
                            hasher('#/login/');
                        },
                        error: (xhr) => {
                            alert(xhr.responseJSON?.message || 'Password reset request failed.');
                        },
                    });
                });
            }
        });

        Path.rescue(function () {
            App.canvas.html('').append($.Mustache.render('404'));

            clearPanel();
        });

        Path.root('#/login/');

        Path.listen();
    });
});
