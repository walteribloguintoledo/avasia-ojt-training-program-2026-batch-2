$(function () {
    const ARRAY_STORAGE_KEY = "day3_savedInputs";
    const OBJECT_STORAGE_KEY = "day3_objInputs";
    let savedInputs = loadArrayFromStorage();
    let objInputs = loadObjectFromStorage();
    let homeMessage = "";

    $.get("auth.html")
        .done(function (templateMarkup) {
            $("#template-container").html(templateMarkup);
            $(document).on("submit", "#signup-form", handleSignup);
            $(document).on("click", "#search-button", handleSearch);
            $(document).on("submit", "#login-form", handleLogin);
            Path.map("#home").to(function () { renderRoute("home"); });
            Path.map("#signup").to(function () { renderRoute("signup"); });
            Path.map("#login").to(function () { renderRoute("login"); });
            Path.root("#home");
            Path.rescue(function () {
                window.location.hash = "#home";
            });
            Path.listen();
        })
        .fail(function () {
            $("#app").html(
                '<main class="container py-5"><div class="alert alert-danger" role="alert">Could not load the page templates. Start this folder from a local web server and reload.</div></main>'
            );
        });

    function loadArrayFromStorage() {
        try {
            const storedArray = JSON.parse(localStorage.getItem(ARRAY_STORAGE_KEY) || "[]");
            return Array.isArray(storedArray) ? storedArray : [];
        } catch (error) {
            return [];
        }
    }

    function loadObjectFromStorage() {
        try {
            const storedObject = JSON.parse(localStorage.getItem(OBJECT_STORAGE_KEY) || "{}");
            return storedObject && typeof storedObject === "object" && !Array.isArray(storedObject)
                ? storedObject
                : {};
        } catch (error) {
            return {};
        }
    }

    function saveToStorage() {
        try {
            localStorage.setItem(ARRAY_STORAGE_KEY, JSON.stringify(savedInputs));
            localStorage.setItem(OBJECT_STORAGE_KEY, JSON.stringify(objInputs));
            return true;
        } catch (error) {
            return false;
        }
    }

    function navigateTo(route) {
        const routePath = `#${route}`;
        if (window.location.hash === routePath) {
            Path.dispatch(routePath);
        } else {
            window.location.hash = routePath;
        }
    }

    function renderRoute(page) {
        const navigation = Mustache.render($("#navigation-template").html(), {});
        const viewData = { navigation: navigation };
        let templateId = `${page}-template`;

        if (page === "home") {
            viewData.message = homeMessage;
            homeMessage = "";
            $("title").text("Home | Avasia Account Portal");
        } else if (page === "signup") {
            viewData.dataView = renderDataView(
                savedInputs,
                objInputs,
                "Signups are shown here. Search to filter both views to one user."
            );
            $("title").text("Sign Up | Avasia Account Portal");
        } else {
            $("title").text("Login | Avasia Account Portal");
        }

        $("#app").html(Mustache.render($(`#${templateId}`).html(), viewData));
    }

    function renderFeedback(message, type) {
        return Mustache.render($("#feedback-template").html(), {
            message: message,
            success: type === "success",
            error: type === "error"
        });
    }

    function renderDataView(arrayRecords, objectRecords, caption) {
        const objectForDisplay = {};
        let objectCount = 0;
        $.each(objectRecords, function (key, user) {
            objectForDisplay[key] = user;
            objectCount++;
        });

        return Mustache.render($("#data-template").html(), {
            caption: caption,
            arrayJson: arrayRecords.length
                ? `Number of records: ${arrayRecords.length}\n${JSON.stringify(arrayRecords, null, 2)}`
                : "No matching signup data.",
            objectJson: objectCount
                ? JSON.stringify(objectForDisplay, null, 2)
                : "No matching signup data."
        });
    }

    function readSignupValues($form) {
        const values = {};
        $.each(["fullname", "nickname", "address", "birthday", "contact", "username", "email", "password"], function (_, name) {
            const value = $form.find(`[name="${name}"]`).val() || "";
            values[name] = name === "password" ? value : value.trim();
        });
        return values;
    }

    function toArrayRecord(user) {
        return [
            user.fullname,
            user.nickname,
            user.address,
            user.birthday,
            user.contact,
            user.username,
            user.email,
            user.password
        ];
    }

    function isValidPastDate(value) {
        const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!parts) return false;

        const year = Number(parts[1]);
        const month = Number(parts[2]) - 1;
        const day = Number(parts[3]);
        const birthDate = new Date(year, month, day);
        if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month || birthDate.getDate() !== day) {
            return false;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return birthDate < today;
    }

    function validateSignup(user) {
        let hasBlankField = false;
        $.each(user, function (_, value) {
            if (value === "") {
                hasBlankField = true;
                return false;
            }
        });
        if (hasBlankField) {
            return "Please fill out all fields.";
        }
        if (!/^[a-zA-Z\s]+$/.test(user.fullname) || !/^[a-zA-Z\s]+$/.test(user.nickname)) {
            return "Full name and nickname must contain only letters and spaces.";
        }
        if (user.address.length < 30) {
            return "Address must be at least 30 characters long.";
        }
        if (!isValidPastDate(user.birthday)) {
            return "Enter a valid birthday before today in YYYY-MM-DD format.";
        }
        if (!/^\d{11}$/.test(user.contact)) {
            return "Contact number must be exactly 11 digits.";
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
            return "Please enter a valid email address.";
        }
        if (user.password.length < 8 || !/[A-Z]/.test(user.password) || !/[a-z]/.test(user.password) || !/[0-9]/.test(user.password) || !/[\W_]/.test(user.password)) {
            return "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";
        }
        let usernameTaken = false;
        $.each(objInputs, function (_, savedUser) {
            if (savedUser.username.toLowerCase() === user.username.toLowerCase()) {
                usernameTaken = true;
                return false;
            }
        });
        if (usernameTaken) {
            return "That username is already taken. Please choose a unique username.";
        }
        return "";
    }

    function handleSignup(event) {
        event.preventDefault();
        savedInputs = loadArrayFromStorage();
        objInputs = loadObjectFromStorage();
        const $form = $(this);
        const user = readSignupValues($form);
        const validationMessage = validateSignup(user);

        if (validationMessage) {
            $("#signup-feedback").html(renderFeedback(validationMessage, "error"));
            return;
        }

        const submissionKey = `submission${Object.keys(objInputs).length + 1}`;
        savedInputs.push(toArrayRecord(user));
        objInputs[submissionKey] = user;
        if (!saveToStorage()) {
            savedInputs.pop();
            delete objInputs[submissionKey];
            saveToStorage();
            $("#signup-feedback").html(renderFeedback("Could not save the account in LocalStorage. Check browser storage settings and try again.", "error"));
            return;
        }
        renderRoute("signup");
        $("#signup-feedback").html(renderFeedback("Account created successfully.", "success"));
    }

    function handleSearch() {
        const username = ($("#search-username").val() || "").trim();
        const password = $("#search-password").val() || "";

        if (!username || !password) {
            $("#search-feedback").html(renderFeedback("Enter both a username and password to search.", "error"));
            $("#saved-data-content").html(renderDataView([], {}, "Enter credentials to search for one user."));
            return;
        }

        const normalizedUsername = username.toLowerCase();
        let arrayMatch = null;
        $.each(savedInputs, function (_, record) {
            if (record[5].toLowerCase() === normalizedUsername && record[7] === password) {
                arrayMatch = record;
                return false;
            }
        });
        let matchedKey = null;
        let matchedUser = null;
        $.each(objInputs, function (key, user) {
            if (user.username.toLowerCase() === normalizedUsername && user.password === password) {
                matchedKey = key;
                matchedUser = user;
                return false;
            }
        });

        if (arrayMatch && matchedUser) {
            const matchedObjects = {};
            matchedObjects[matchedKey] = matchedUser;
            $("#search-feedback").html(renderFeedback(`User found: ${matchedUser.username}`, "success"));
            $("#saved-data-content").html(renderDataView(
                [arrayMatch],
                matchedObjects,
                `Showing only the signup for ${matchedUser.username}.`
            ));
        } else {
            $("#search-feedback").html(renderFeedback("No user found with that username and password.", "error"));
            $("#saved-data-content").html(renderDataView([], {}, "No matching user. The data views show no records."));
        }
    }

    function handleLogin(event) {
        event.preventDefault();
        const username = ($("#login-username").val() || "").trim();
        const email = ($("#login-email").val() || "").trim();
        const password = $("#login-password").val() || "";

        if (!username || !email || !password) {
            $("#login-feedback").html(renderFeedback("Please fill out all fields.", "error"));
            return;
        }

        let matchedUser = null;
        const storedUsers = loadObjectFromStorage();
        $.each(storedUsers, function (_, user) {
            if (
                user.username.toLowerCase() === username.toLowerCase() &&
                user.email.toLowerCase() === email.toLowerCase() &&
                user.password === password
            ) {
                matchedUser = user;
                return false;
            }
        });

        if (!matchedUser) {
            $("#login-feedback").html(renderFeedback("The username, email, or password is incorrect.", "error"));
            return;
        }

        homeMessage = `Welcome, ${matchedUser.nickname}! You are logged in.`;
        navigateTo("home");
    }
});
