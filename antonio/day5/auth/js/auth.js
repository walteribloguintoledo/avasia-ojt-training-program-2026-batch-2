$(document).ready(function () {
    var $canvas = $("#canvas");
    var currentUser = null;

    $.ajaxSetup({ cache: false });

    $.Mustache.load("template/auth.html").done(function () {
        showPage();
    });

    function showPage() {
        var page = window.location.hash === "#/signup/" ? "signup" : "login";
        var data = {
            navigation: $.Mustache.render("navigation")
        };

        $canvas.html($.Mustache.render(page, data));
    }

    function showMessage(element, message, success) {
        $(element).html($.Mustache.render("feedback", {
            message: message,
            success: success,
            error: !success
        }));
    }

    function showHome(user, feedback) {
        currentUser = user;

        $canvas.html($.Mustache.render("home", {
            profileFeedback: feedback || "",
            fullName: user.full_name || "",
            nickname: user.nickname || "",
            address: user.address || "",
            birthday: user.birthday || "",
            contactNumber: user.contact_no || "",
            username: user.username || "",
            email: user.email || ""
        }));
    }

    $(window).on("hashchange", showPage);

    $canvas.on("submit", "#signup-form", function (event) {
        event.preventDefault();

        var form = {};
        $.each($(this).serializeArray(), function (_, field) {
            form[field.name] = field.name === "password" ? field.value : $.trim(field.value);
        });

        var user = {
            username: form.username,
            full_name: form.fullname,
            nickname: form.nickname,
            address: form.address,
            birthday: form.birthday,
            contact_no: form.contact,
            email: form.email,
            password: form.password
        };

        for (var field in user) {
            if (!user[field]) {
                showMessage("#signup-feedback", "Please fill out all fields.", false);
                return;
            }
        }

        $.ajax({
            url: "../api/apps/create_user",
            type: "POST",
            data: user,
            dataType: "json"
        }).done(function () {
            showMessage("#signup-feedback", "Account created. You can log in now.", true);
            $("#signup-form")[0].reset();
        }).fail(function (xhr) {
            var message = xhr.responseJSON && xhr.responseJSON.error
                ? xhr.responseJSON.error
                : "Could not create the account.";
            showMessage("#signup-feedback", message, false);
        });
    });

    $canvas.on("submit", "#login-form", function (event) {
        event.preventDefault();

        var login = $.trim($("#login-identifier").val());
        var password = $("#login-password").val();

        if (!login || !password) {
            showMessage("#login-feedback", "Please fill out all fields.", false);
            return;
        }

        $.ajax({
            url: "../api/apps/login",
            type: "POST",
            data: {
                login: login,
                password: password
            },
            dataType: "json"
        }).done(function (response) {
            showHome(response.user);
        }).fail(function (xhr) {
            var message = xhr.responseJSON && xhr.responseJSON.error
                ? xhr.responseJSON.error
                : "Could not log in.";
            showMessage("#login-feedback", message, false);
        });
    });

    $canvas.on("click", "#edit-profile-button", function () {
        $("#profile-form input").prop("readonly", false);
        $(this).addClass("d-none");
        $("#save-profile-button, #cancel-profile-button").removeClass("d-none");
    });

    $canvas.on("click", "#cancel-profile-button", function () {
        showHome(currentUser);
    });

    $canvas.on("submit", "#profile-form", function (event) {
        event.preventDefault();

        var form = {};
        $.each($(this).serializeArray(), function (_, field) {
            form[field.name] = $.trim(field.value);
        });

        var profile = {
            full_name: form.fullname,
            nickname: form.nickname,
            address: form.address,
            birthday: form.birthday,
            contact_no: form.contact,
            username: form.username,
            email: form.email
        };

        $.ajax({
            url: "../api/apps/update_user/" + currentUser.id,
            type: "POST",
            data: profile,
            dataType: "json"
        }).done(function (updatedUser) {
            var message = $.Mustache.render("feedback", {
                message: "Profile updated successfully.",
                success: true,
                error: false
            });
            showHome(updatedUser, message);
        }).fail(function (xhr) {
            var message = xhr.responseJSON && xhr.responseJSON.error
                ? xhr.responseJSON.error
                : "Could not update your profile.";
            showMessage("#profile-feedback", message, false);
        });
    });

    $canvas.on("click", "#logout-button", function () {
        $.ajax({
            url: "../api/apps/logout",
            type: "POST",
            dataType: "json"
        }).done(function () {
            window.location.hash = "#/login/";
            showPage();
        }).fail(function () {
            showMessage("#logout-feedback", "Could not log out. Please try again.", false);
        });
    });
});
