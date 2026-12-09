$(document).ready(function () {
    var App = {
        canvas: $("#canvas"),
        arrayStorageKey: "day3_savedInputs",
        objectStorageKey: "day3_objInputs",
        savedInputs: [],
        objInputs: {},
        currentUser: null,

        initialize: function () {
            App.savedInputs = App.loadArrayFromStorage();
            App.objInputs = App.loadObjectFromStorage();
            App.bindEvents();

            $.Mustache.options.warnOnMissingTemplates = true;
            $.Mustache.load("auth.html").done(function () {
                App.registerRoutes();
                Path.listen();
            }).fail(function () {
                App.canvas.html('<div class="alert alert-danger" role="alert">Could not load the page templates. Start this folder from a local web server and reload.</div>');
            });
        },

        bindEvents: function () {
            App.canvas.on("submit", "#signup-form", App.handleSignup);
            App.canvas.on("submit", "#login-form", App.handleLogin);
            App.canvas.on("click", "#search-button", App.handleSearch);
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
            Path.root("#/login/");
            Path.rescue(function () { App.navigate("#/404/"); });
        },

        loadArrayFromStorage: function () {
            try {
                var records = JSON.parse(localStorage.getItem(App.arrayStorageKey) || "[]");
                return Array.isArray(records) ? records : [];
            } catch (error) {
                return [];
            }
        },

        loadObjectFromStorage: function () {
            try {
                var records = JSON.parse(localStorage.getItem(App.objectStorageKey) || "{}");
                return records && typeof records === "object" && !Array.isArray(records) ? records : {};
            } catch (error) {
                return {};
            }
        },

        saveToStorage: function () {
            try {
                localStorage.setItem(App.arrayStorageKey, JSON.stringify(App.savedInputs));
                localStorage.setItem(App.objectStorageKey, JSON.stringify(App.objInputs));
                return true;
            } catch (error) {
                return false;
            }
        },

        navigate: function (location) {
            if (window.location.hash === location) Path.dispatch(location);
            else window.location.hash = location;
        },

        renderPage: function (page, data) {
            var viewData = data || {};
            viewData.navigation = $.Mustache.render("navigation");

            if (page === "signup") {
                viewData.dataView = App.renderDataView(
                    App.savedInputs,
                    App.objInputs,
                    "Signups are shown here. Search to filter both views to one user."
                );
                $("title").text("Sign Up | Avasia Account Portal");
            } else if (page === "home") {
                $("title").text("Home | Avasia Account Portal");
            } else if (page === "logout") {
                $("title").text("Logged Out | Avasia Account Portal");
            } else if (page === "404") {
                $("title").text("Page Not Found | Avasia Account Portal");
            } else {
                $("title").text("Login | Avasia Account Portal");
            }

            App.canvas.html($.Mustache.render(page, viewData));
        },

        renderFeedback: function (message, type) {
            return $.Mustache.render("feedback", {
                message: message,
                success: type === "success",
                error: type === "error"
            });
        },

        renderDataView: function (arrayRecords, objectRecords, caption) {
            var objectForDisplay = {};
            var objectCount = 0;
            $.each(objectRecords, function (key, user) {
                objectForDisplay[key] = user;
                objectCount++;
            });

            return $.Mustache.render("data", {
                caption: caption,
                arrayJson: arrayRecords.length
                    ? "Number of records: " + arrayRecords.length + "\n" + JSON.stringify(arrayRecords, null, 2)
                    : "No matching signup data.",
                objectJson: objectCount ? JSON.stringify(objectForDisplay, null, 2) : "No matching signup data."
            });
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
            if (user.password.length < 8 || !/[A-Z]/.test(user.password) || !/[a-z]/.test(user.password) || !/[0-9]/.test(user.password) || !/[\W_]/.test(user.password)) {
                return "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";
            }

            var usernameTaken = false;
            $.each(App.objInputs, function (_, savedUser) {
                if (savedUser.username.toLowerCase() === user.username.toLowerCase()) {
                    usernameTaken = true;
                    return false;
                }
            });
            return usernameTaken ? "That username is already taken. Please choose a unique username." : "";
        },

        toArrayRecord: function (user) {
            return [user.fullname, user.nickname, user.address, user.birthday, user.contact, user.username, user.email, user.password];
        },

        handleSignup: function (event) {
            event.preventDefault();
            App.savedInputs = App.loadArrayFromStorage();
            App.objInputs = App.loadObjectFromStorage();

            var $form = $(this);
            var user = App.readSignupValues($form);
            var validationMessage = App.validateSignup(user);
            if (validationMessage) {
                App.canvas.find("#signup-feedback").html(App.renderFeedback(validationMessage, "error"));
                return;
            }

            var submissionKey = "submission" + (Object.keys(App.objInputs).length + 1);
            App.savedInputs.push(App.toArrayRecord(user));
            App.objInputs[submissionKey] = user;
            if (!App.saveToStorage()) {
                App.savedInputs.pop();
                delete App.objInputs[submissionKey];
                App.canvas.find("#signup-feedback").html(App.renderFeedback("Could not save the account in browser storage. Check browser storage settings and try again.", "error"));
                return;
            }

            App.renderPage("signup", {
                signupFeedback: App.renderFeedback("Account created successfully.", "success")
            });
        },

        handleSearch: function () {
            var username = (App.canvas.find("#search-username").val() || "").trim();
            var password = App.canvas.find("#search-password").val() || "";
            var $feedback = App.canvas.find("#search-feedback");
            var $savedData = App.canvas.find("#saved-data-content");

            if (!username || !password) {
                $feedback.html(App.renderFeedback("Enter both a username and password to search.", "error"));
                $savedData.html(App.renderDataView([], {}, "Enter credentials to search for one user."));
                return;
            }

            var normalizedUsername = username.toLowerCase();
            var arrayMatch = null;
            $.each(App.savedInputs, function (_, record) {
                if (record[5].toLowerCase() === normalizedUsername && record[7] === password) {
                    arrayMatch = record;
                    return false;
                }
            });

            var matchedKey = null;
            var matchedUser = null;
            $.each(App.objInputs, function (key, user) {
                if (user.username.toLowerCase() === normalizedUsername && user.password === password) {
                    matchedKey = key;
                    matchedUser = user;
                    return false;
                }
            });

            if (arrayMatch && matchedUser) {
                var matchedObjects = {};
                matchedObjects[matchedKey] = matchedUser;
                $feedback.html(App.renderFeedback("User found: " + matchedUser.username, "success"));
                $savedData.html(App.renderDataView([arrayMatch], matchedObjects, "Showing only the signup for " + matchedUser.username + "."));
            } else {
                $feedback.html(App.renderFeedback("No user found with that username and password.", "error"));
                $savedData.html(App.renderDataView([], {}, "No matching user. The data views show no records."));
            }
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

            var storedUsers = App.loadObjectFromStorage();
            var matchedUser = null;
            $.each(storedUsers, function (_, user) {
                if (user.username.toLowerCase() === username.toLowerCase() && user.email.toLowerCase() === email.toLowerCase() && user.password === password) {
                    matchedUser = user;
                    return false;
                }
            });

            if (!matchedUser) {
                $feedback.html(App.renderFeedback("The username, email, or password is incorrect.", "error"));
                return;
            }

            App.currentUser = matchedUser;
            App.navigate("#/home/");
        },

        handleLogout: function (event) {
            event.preventDefault();
            App.currentUser = null;
            App.navigate("#/logout/");
        }
    };

    App.initialize();
});
