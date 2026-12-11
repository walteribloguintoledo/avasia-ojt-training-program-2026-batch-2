
$(document).ready(function() {
    var App = {

        canvas: $("#canvas"),
 
        users: JSON.parse(localStorage.getItem("users")) || [],
        user: JSON.parse(localStorage.getItem("loggedInUser")) || null,

        authenticate: function() {
            return App.user !== null;
        },
    
        saveUsers: function() {
            localStorage.setItem(
                "users",
                JSON.stringify(App.users)
            );
        },
  
        initialize: function() {
            App.loadTemplates();
        },

        loadTemplates: function() {
            $.Mustache.options.warnOnMissingTemplates = true;
            $.Mustache.addFromDom();
            $.Mustache.load("auth.html").always(function() {
                App.initializeRoutes();
            });
        },
        
        initializeRoutes: function() {

            Path.map("#/login/").to(function() {
                if (App.authenticate()) {
                    window.location.hash = "#/home/";
                    return;
                }
                App.canvas.html(
                    $.Mustache.render("login")
                );

            });
   
            Path.map("#/signup/").to(function() {
                if (App.authenticate()) {
                    window.location.hash = "#/home/";
                    return;
                }
                App.canvas.html(
                    $.Mustache.render("signup")
                );
            });

            Path.map("#/home/").to(function() {
                if (!App.authenticate()) {
                    window.location.hash = "#/login/";
                    return;
                }
                App.canvas.html(
                    $.Mustache.render("homepage", App.user)
                );

            });

            Path.map("#/logout/").to(function() {
                localStorage.removeItem("loggedInUser");
                App.user = null;
                App.canvas.html(
                    $.Mustache.render("logout")
                );

            });

            Path.rescue(function() {
                App.canvas.html(
                    $.Mustache.render("404")
                );

            });

            Path.listen();

            if (!window.location.hash) {
                if (App.authenticate()) {
                    window.location.hash = "#/home/";
                } else {
                    window.location.hash = "#/login/";
                }
            }
            Path.dispatch(window.location.hash);
        }
    };

    App.initialize();

    function calculateAge(birthday) {

    const birthDate = new Date(birthday + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
        age--;
    }

    return age;
}

    $(document).on("submit", "#signupForm", function(event) {

        event.preventDefault();

        const user = {

            fullName: $("#signup-fullname").val().trim(),
            nickname: $("#signup-nickname").val().trim(),
            address: $("#signup-address").val().trim(),
            birthday: $("#signup-birthday").val(),
            age: calculateAge($("#signup-birthday").val()),
            contactNo: $("#signup-contactNo").val().trim(),
            username: $("#signup-username").val().trim(),
            email: $("#signup-email").val().trim(),
            password: $("#signup-password").val()

        };

        if (
            !user.fullName ||
            !user.nickname ||
            !user.address ||
            !user.birthday ||
            !user.contactNo ||
            !user.username ||
            !user.email ||
            !user.password
        ) {
            alert("Please fill out all fields.");
            return;
        }

        const birthDate = new Date(user.birthday + "T00:00:00");
        const today = new Date();

        if (
            isNaN(birthDate.getTime()) ||
            birthDate >= new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
            )
        ) {
            alert("Please enter a valid birthday.");
            return;
        }

        if (!/^\d+$/.test(user.contactNo)) {
            alert("Contact number must contain numbers only.");
            return;
        }

        if (user.password.length < 8) {
            alert("Password must be at least 8 characters.");
            return;
        }

        const existingUser = App.users.find(function(existing) {
            return (
                existing.username.toLowerCase() === user.username.toLowerCase() ||
                existing.email.toLowerCase() === user.email.toLowerCase()
            );
        });

        if (existingUser) {
            alert("Username or email already exists.");
            return;
        }

        App.users.push(user);
        App.saveUsers();

        alert("Registration successful!");
        window.location.hash = "#/login/";

    });

function findUser(username, password) {

    const foundUser = App.users.find(function(user) {

        return (
            user.username.toLowerCase() === username.toLowerCase() &&
            user.password === password
        );

    });

    $("#findArrayResults").empty();
    $("#findObjectResults").empty();
    $("#findMessage").text("");

    if (foundUser) {

        $("#findMessage")
            .text("Account found successfully!")
            .removeClass("text-danger")
            .addClass("text-success");
        
        const age = calculateAge(foundUser.birthday);

        const userArray = [
            foundUser.fullName,
            foundUser.nickname,
            foundUser.address,
            age,
            foundUser.birthday,
            foundUser.contactNo,
            foundUser.username,
            foundUser.email
        ];
        const arrayDisplay = $("<pre></pre>");
        arrayDisplay
            .addClass("mb-3")
            .text(JSON.stringify(userArray, null, 2));
        $("#findArrayResults").append(arrayDisplay);

        const userObject = {
            fullName: foundUser.fullName,
            nickname: foundUser.nickname,
            address: foundUser.address,
            birthday: foundUser.birthday,
            age: age,
            contactNo: foundUser.contactNo,
            username: foundUser.username,
            email: foundUser.email
        };

        const objectDisplay = $("<pre></pre>");

        objectDisplay
            .addClass("mb-3")
            .text(JSON.stringify(userObject, null, 2));

        $("#findObjectResults").append(objectDisplay);
        console.log("Found User:", userObject);
    } else {
        $("#findMessage")
            .text("No matching user account found.")
            .removeClass("text-success")
            .addClass("text-danger");
    }
}

$(document).on("submit", "#findUserForm", function(event) {

    event.preventDefault();
    const username = $("#find-username").val().trim();
    const password = $("#find-password").val();

    findUser(username, password);

});

    $(document).on("submit", "#loginForm", function(event) {

        event.preventDefault();
        const username = $("#login-username").val().trim();
        const password = $("#login-password").val();

        const foundUser = App.users.find(function(user) {

            return (
                (
                    user.username.toLowerCase() === username.toLowerCase() ||
                    user.email.toLowerCase() === username.toLowerCase()
                ) &&
                user.password === password
            );
        });

        if (foundUser) {

            App.user = {
                fullName: foundUser.fullName,
                username: foundUser.username,
                email: foundUser.email
            };

            localStorage.setItem(
                "loggedInUser",
                JSON.stringify(App.user)
            );

            alert("Login successful!");

            window.location.hash = "#/home/";

        } else {
            alert("Invalid username/email or password.");
        }

    });

});
