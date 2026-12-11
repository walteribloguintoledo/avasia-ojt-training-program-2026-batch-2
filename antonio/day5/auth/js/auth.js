$(document).ready(function () {
    var canvas = $("#canvas");
    var currentUser = null;
    var csrfToken = null;

    function renderLogin() {
        var data = { navigation: $.Mustache.render("navigation") };
        canvas.html($.Mustache.render("login", data));
    }

    function renderSignup() {
        var data = { navigation: $.Mustache.render("navigation") };
        canvas.html($.Mustache.render("signup", data));
    }

    function renderHome() {
        var user = currentUser;

        var data = {
            user: {
                fields: [
                    { id: "set-full-name", label: "Full name", name: "fullname", value: user.full_name, type: "text", column: "col-md-6" },
                    { id: "set-nickname", label: "Nickname", name: "nickname", value: user.nickname, type: "text", column: "col-md-6" },
                    { id: "set-address", label: "Address", name: "address", value: user.address, type: "text", column: "col-12" },
                    { id: "set-birthday", label: "Birthday", name: "birthday", value: user.birthday, type: "text", column: "col-md-6" },
                    { id: "set-contact", label: "Contact number", name: "contact", value: user.contact_no, type: "text", column: "col-md-6" },
                    { id: "set-username", label: "Username", name: "username", value: user.username, type: "text", column: "col-md-6" },
                    { id: "set-email", label: "Email", name: "email", value: user.email, type: "text", column: "col-md-6" },
                    { id: "set-new-password", label: "Password", name: "new_password", value: "", type: "text", column: "col-md-6" }
                ]
            }
        };

        canvas.html($.Mustache.render("home", data));
    }

    function goTo(hash) {
        window.location.hash = hash;
    }

    Path.map("#/login/").to(renderLogin);

    Path.map("#/signup/").to(renderSignup);

    Path.map("#/home/")
        .enter(function () {
            if (currentUser === null) {
                goTo("#/login/");
                return false;
            }
        })
        .to(renderHome);

    Path.rescue(function () {
        goTo("#/login/");
    });

    Path.root("#/login/");

    $.Mustache.load("template/auth.html").done(function () {
        Path.listen();
    });

    canvas.on("submit", "#signup-form", function (event) {
        event.preventDefault();

        var user = {
            username: $.trim($("input[name='username']").val()),
            full_name: $.trim($("input[name='fullname']").val()),
            nickname: $.trim($("input[name='nickname']").val()),
            address: $.trim($("input[name='address']").val()),
            birthday: $.trim($("input[name='birthday']").val()),
            contact_no: $.trim($("input[name='contact']").val()),
            email: $.trim($("input[name='email']").val()),
            password: $("input[name='password']").val()
        };

        if (user.username == "" || user.full_name == "" || user.nickname == "" ||
            user.address == "" || user.birthday == "" || user.contact_no == "" ||
            user.email == "" || user.password == "") {
            alert("Please fill out all fields.");
            return;
        }

        $.ajax({
            url: "../api/apps/create_user",
            type: "POST",
            data: user,
            dataType: "json",
            success: function () {
                alert("Account created. You can log in now.");
                $("#signup-form")[0].reset();
                goTo("#/login/");
            },
            error: function (xhr) {
                var message = "Could not create the account.";
                if (xhr.responseJSON && xhr.responseJSON.error) {
                    message = xhr.responseJSON.error;
                }
                alert(message);
            }
        });
    });

    canvas.on("submit", "#login-form", function (event) {
        event.preventDefault();

        var login = $.trim($("#login-identifier").val());
        var password = $("#login-password").val();

        if (login == "" || password == "") {
            alert("Please fill out all fields.");
            return;
        }

        $.ajax({
            url: "../api/apps/login",
            type: "POST",
            data: { login: login, password: password },
            dataType: "json",
            success: function (response) {
                currentUser = response.user;
                csrfToken = response.csrfToken;
                goTo("#/home/");
            },
            error: function (xhr) {
                var message = "Could not log in.";
                if (xhr.responseJSON && xhr.responseJSON.error) {
                    message = xhr.responseJSON.error;
                }
                alert(message);
            }
        });
    });

    canvas.on("click", "#edit-profile-button", function () {
        $("#profile-form input").prop("readonly", false);
        $("#set-new-password")
            .attr("placeholder", "Leave blank to keep your current password")
            .attr("autocomplete", "new-password");
        $("#edit-profile-button").addClass("d-none");
        $("#save-profile-button").removeClass("d-none");
        $("#cancel-profile-button").removeClass("d-none");
    });

    canvas.on("click", "#cancel-profile-button", function () {
        renderHome();
    });

    canvas.on("submit", "#profile-form", function (event) {
        event.preventDefault();

        var profile = {
            full_name: $.trim($("input[name='fullname']").val()),
            nickname: $.trim($("input[name='nickname']").val()),
            address: $.trim($("input[name='address']").val()),
            birthday: $.trim($("input[name='birthday']").val()),
            contact_no: $.trim($("input[name='contact']").val()),
            username: $.trim($("input[name='username']").val()),
            email: $.trim($("input[name='email']").val())
        };

        var newPassword = $("input[name='new_password']").val();
        if (newPassword !== "") {
            profile.password = newPassword;
        }

        $.ajax({
            url: "../api/apps/update_user/" + currentUser.id,
            type: "POST",
            data: profile,
            dataType: "json",
            headers: { "X-CSRF-Token": csrfToken },
            success: function (updatedUser) {
                alert("Profile updated successfully.");
                currentUser = updatedUser;
                renderHome();
            },
            error: function (xhr) {
                var message = "Could not update your profile.";
                if (xhr.responseJSON && xhr.responseJSON.error) {
                    message = xhr.responseJSON.error;
                }
                alert(message);
            }
        });
    });

    canvas.on("click", "#logout-button", function () {
        $.ajax({
            url: "../api/apps/logout",
            type: "POST",
            dataType: "json",
            success: function () {
                currentUser = null;
                csrfToken = null;
                goTo("#/login/");
            },
            error: function () {
                alert("Could not log out. Please try again.");
            }
        });
    });

    canvas.on("click", "#delete-account-button", function () {
        var sure = confirm("Are you sure you want to deactivate your account?");
        if (sure == false) {
            return;
        }

        $.ajax({
            url: "../api/apps/delete_user",
            type: "POST",
            dataType: "json",
            headers: { "X-CSRF-Token": csrfToken },
            success: function () {
                currentUser = null;
                csrfToken = null;
                alert("Your account has been deactivated.");
                goTo("#/login/");
            },
            error: function (xhr) {
                var message = "Could not deactivate your account.";
                if (xhr.responseJSON && xhr.responseJSON.error) {
                    message = xhr.responseJSON.error;
                }
                alert(message);
            }
        });
    });
});
