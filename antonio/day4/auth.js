$(document).ready(function () {
    var App = {
        canvas: $("#canvas"),
        currentUser: null,
        logoutMessage: "",

        initialize: function () {
            App.bindEvents();
            $.Mustache.options.warnOnMissingTemplates = true;
            $.ajaxSetup({ cache: false });

            $.Mustache.load("auth.html").done(function () {
                App.registerRoutes();
                $.getJSON("Database/session.php").done(function (response) {
                    App.currentUser = response.loggedIn ? response.user : null;
                }).always(function () {
                    Path.root(App.currentUser ? "#/home/" : "#/login/");
                    Path.listen();
                });
            }).fail(function () {
                App.canvas.html('<div class="alert alert-danger" role="alert">Could not load the page templates. Start this folder from your Apache virtual host and reload.</div>');
            });
        },

        bindEvents: function () {
            App.canvas.on("submit", "#signup-form", App.handleSignup);
            App.canvas.on("submit", "#login-form", App.handleLogin);
            App.canvas.on("submit", "#profile-form", App.handleProfileSave);
            App.canvas.on("click", "#edit-profile-button", App.handleEditProfile);
            App.canvas.on("click", "#cancel-profile-button", App.handleCancelEdit);
            App.canvas.on("click", "#delete-account-button", App.handleDeleteAccount);
            App.canvas.on("click", "#logout-button", App.handleLogout);
        },

        registerRoutes: function () {
            Path.map("#/home/").to(function () {
                if (App.currentUser) App.renderPage("home");
                else App.navigate("#/login/");
            });
            Path.map("#/signup/").to(function () { App.renderPage("signup"); });
            Path.map("#/login/").to(function () { App.renderPage("login"); });
            Path.map("#/logout/").to(function () { App.renderPage("logout"); });
            Path.map("#/404/").to(function () { App.renderPage("404"); });
            Path.rescue(function () { App.navigate("#/404/"); });
        },

        navigate: function (location) {
            if (window.location.hash === location) Path.dispatch(location);
            else window.location.hash = location;
        },

        renderPage: function (page, data) {
            var viewData = data || {};
            viewData.navigation = $.Mustache.render("navigation");

            if (page === "home" && App.currentUser) {
                viewData.fullName = App.currentUser.fullName || "";
                viewData.nickname = App.currentUser.nickname || "";
                viewData.address = App.currentUser.address || "";
                viewData.birthday = App.currentUser.birthday || "";
                viewData.contactNumber = App.currentUser.contactNumber || "";
                viewData.username = App.currentUser.username || "";
                viewData.email = App.currentUser.email || "";
            }
            if (page === "logout") {
                viewData.logoutMessage = App.logoutMessage || "You have signed out of your account.";
                App.logoutMessage = "";
            }

            if (page === "home" && App.currentUser) $("title").text("Home | Avasia Account Portal");
            else if (page === "signup") $("title").text("Sign Up | Avasia Account Portal");
            else if (page === "logout") $("title").text("Logged Out | Avasia Account Portal");
            else if (page === "404") $("title").text("Page Not Found | Avasia Account Portal");
            else $("title").text("Login | Avasia Account Portal");

            App.canvas.html($.Mustache.render(page, viewData));
            if (page === "home" && App.currentUser) {
                App.canvas.find("#set-full-name").val(App.currentUser.fullName || "");
                App.canvas.find("#set-nickname").val(App.currentUser.nickname || "");
                App.canvas.find("#set-address").val(App.currentUser.address || "");
                App.canvas.find("#set-birthday").val(App.currentUser.birthday || "");
                App.canvas.find("#set-contact").val(App.currentUser.contactNumber || "");
                App.canvas.find("#set-username").val(App.currentUser.username || "");
                App.canvas.find("#set-email").val(App.currentUser.email || "");
            }
        },

        renderFeedback: function (message, type) {
            return $.Mustache.render("feedback", {
                message: message,
                success: type === "success",
                error: type === "error"
            });
        },

        responseMessage: function (xhr, fallback) {
            if (xhr.responseJSON && xhr.responseJSON.message) return xhr.responseJSON.message;
            try {
                var response = JSON.parse(xhr.responseText);
                if (response.message) return response.message;
            } catch (error) {
                // Use the fallback when the server did not return JSON.
            }
            return fallback;
        },

        readSignupValues: function ($form) {
            var values = {};
            $.each(["fullname", "nickname", "address", "birthday", "contact", "username", "email", "password"], function (_, name) {
                var value = $form.find('[name="' + name + '"]').val() || "";
                values[name] = name === "password" ? value : value.trim();
            });
            return values;
        },

        isValidPastDate: function (value) {
            var parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (!parts) return false;

            var year = Number(parts[1]);
            var month = Number(parts[2]) - 1;
            var day = Number(parts[3]);
            var birthDate = new Date(year, month, day);
            if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month || birthDate.getDate() !== day) return false;

            var today = new Date();
            today.setHours(0, 0, 0, 0);
            return birthDate < today;
        },

        validateSignup: function (user) {
            var hasBlankField = false;
            $.each(user, function (_, value) {
                if (value === "") {
                    hasBlankField = true;
                    return false;
                }
            });
            if (hasBlankField) return "Please fill out all fields.";
            if (!/^[a-zA-Z\s]+$/.test(user.fullname) || !/^[a-zA-Z\s]+$/.test(user.nickname)) {
                return "Full name and nickname must contain only letters and spaces.";
            }
            if (user.address.length < 30) return "Address must be at least 30 characters long.";
            if (!App.isValidPastDate(user.birthday)) return "Enter a valid birthday before today in YYYY-MM-DD format.";
            if (!/^\d{11}$/.test(user.contact)) return "Contact number must be exactly 11 digits.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) return "Please enter a valid email address.";
            if (user.username.length > 150) return "Username must be 150 characters or fewer.";
            if (user.password.length < 8 || !/[A-Z]/.test(user.password) || !/[a-z]/.test(user.password) || !/[0-9]/.test(user.password) || !/[\W_]/.test(user.password)) {
                return "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";
            }
            return "";
        },

        handleSignup: function (event) {
            event.preventDefault();
            var $form = $(this);
            var user = App.readSignupValues($form);
            var validationMessage = App.validateSignup(user);
            var $feedback = App.canvas.find("#signup-feedback");

            if (validationMessage) {
                $feedback.html(App.renderFeedback(validationMessage, "error"));
                return;
            }

            var $button = $form.find('[type="submit"]').prop("disabled", true);
            $.ajax({
                url: "Database/register.php",
                method: "POST",
                dataType: "json",
                data: user
            }).done(function (response) {
                $feedback.html(App.renderFeedback(response.message || "Account created successfully.", "success"));
                $form[0].reset();
            }).fail(function (xhr) {
                $feedback.html(App.renderFeedback(App.responseMessage(xhr, "Could not save the account. Check the PHP and MySQL configuration."), "error"));
            }).always(function () {
                $button.prop("disabled", false);
            });
        },

        handleLogin: function (event) {
            event.preventDefault();
            var username = (App.canvas.find("#login-username").val() || "").trim();
            var email = (App.canvas.find("#login-email").val() || "").trim();
            var password = App.canvas.find("#login-password").val() || "";
            var $feedback = App.canvas.find("#login-feedback");

            if (!username || !email || !password) {
                $feedback.html(App.renderFeedback("Please fill out all fields.", "error"));
                return;
            }

            $.ajax({
                url: "Database/login.php",
                method: "POST",
                dataType: "json",
                data: { username: username, email: email, password: password }
            }).done(function (response) {
                App.currentUser = response.user;
                App.navigate("#/home/");
            }).fail(function (xhr) {
                $feedback.html(App.renderFeedback(App.responseMessage(xhr, "Could not log in right now. Please try again."), "error"));
            });
        },

        setProfileEditing: function (isEditing) {
            App.canvas.find("#profile-form input").prop("readonly", !isEditing);
            App.canvas.find("#edit-profile-button").toggleClass("d-none", isEditing);
            App.canvas.find("#save-profile-button, #cancel-profile-button").toggleClass("d-none", !isEditing);
        },

        handleEditProfile: function () {
            App.setProfileEditing(true);
            App.canvas.find("#set-full-name").trigger("focus");
        },

        handleCancelEdit: function () {
            App.renderPage("home");
        },

        handleProfileSave: function (event) {
            event.preventDefault();
            var $form = $(this);
            var $button = App.canvas.find("#save-profile-button").prop("disabled", true);
            var profile = {};
            $.each(["fullname", "nickname", "address", "birthday", "contact", "username", "email"], function (_, name) {
                profile[name] = ($form.find('[name="' + name + '"]').val() || "").trim();
            });

            $.ajax({
                url: "Database/update_profile.php",
                method: "POST",
                dataType: "json",
                data: profile
            }).done(function (response) {
                App.currentUser = response.user;
                App.renderPage("home", {
                    profileFeedback: App.renderFeedback(response.message || "Profile updated successfully.", "success")
                });
            }).fail(function (xhr) {
                App.canvas.find("#profile-feedback").html(App.renderFeedback(App.responseMessage(xhr, "Could not update your profile. Please try again."), "error"));
            }).always(function () {
                $button.prop("disabled", false);
            });
        },

        handleDeleteAccount: function () {
            if (!window.confirm("Delete your account permanently? This cannot be undone.")) return;

            var $button = App.canvas.find("#delete-account-button").prop("disabled", true);
            $.ajax({
                url: "Database/delete_profile.php",
                method: "POST",
                dataType: "json"
            }).done(function (response) {
                App.currentUser = null;
                App.logoutMessage = response.message || "Your account was deleted.";
                App.navigate("#/logout/");
            }).fail(function (xhr) {
                $button.prop("disabled", false);
                App.canvas.find("#profile-feedback").html(App.renderFeedback(App.responseMessage(xhr, "Could not delete your account. Please try again."), "error"));
            });
        },

        handleLogout: function (event) {
            event.preventDefault();
            var $button = $(this).prop("disabled", true);
            $.ajax({
                url: "Database/logout.php",
                method: "POST",
                dataType: "json"
            }).done(function (response) {
                App.currentUser = null;
                App.logoutMessage = response.message || "You have signed out of your account.";
                App.navigate("#/logout/");
            }).fail(function (xhr) {
                $button.prop("disabled", false);
                App.canvas.find("#logout-feedback").html(App.renderFeedback(App.responseMessage(xhr, "Could not log out. Please try again."), "error"));
            });
        }
    };

    App.initialize();
});
