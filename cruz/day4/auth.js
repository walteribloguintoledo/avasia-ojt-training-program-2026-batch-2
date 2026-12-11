
$(document).ready(function() {
    var App = {

        canvas: $("#canvas"),

        user: null,
        
        authenticate: function() {
            return App.user !== null;
        },
        
        initialize: function() {
            App.loadTemplates();
        },

        loadTemplates: function() {
            $.Mustache.options.warnOnMissingTemplates = true;
            $.Mustache.load("auth.html").done(function() {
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


            Path.map("#/settings/").to(function() {
                if (!App.authenticate()) {
                    window.location.hash = "#/login/";
                    return;
                }
                App.canvas.html(
                    $.Mustache.render("settings")
                );

                loadUserSettings();

            });

            Path.map("#/logout/").to(function() {
                $.ajax({
                    url: "logout.php",
                    type: "POST",
                    success: function() {
                        App.user = null;
                        App.canvas.html(
                            $.Mustache.render("logout")
                        );
                    },
                    error: function(xhr) {
                        console.log(xhr.responseText);
                        alert("Unable to logout.");
                    }
                });
            });

            Path.rescue(function() {
                App.canvas.html(
                    $.Mustache.render("404")
                );

            });

            if (!window.location.hash) {
                if (App.authenticate()) {
                    window.location.hash = "#/home/";
                } else {
                    window.location.hash = "#/login/";
                }
            }

            Path.listen();
        }
    };

    $.getJSON("check_session.php", function(response) {
        if (response.success) {
            App.user = response.user;
        } else {
            App.user = null;
        }

    }).always(function() {
        App.initialize();
    });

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
        birthday: $("#signup-birthday").val().trim(),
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
    today.setHours(0, 0, 0, 0);

    if (isNaN(birthDate.getTime()) || birthDate >= today) {
        alert("Please enter a valid birthday.");
        return;
    }

    if (!/^\d+$/.test(user.contactNo)) {
        alert("Contact number must contain numbers only.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
        alert("Please enter a valid email address.");
        return;
    }
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(user.password)) {
    alert("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
    return;
    }

    $.ajax({
        url: "register.php",
        type: "POST",
        data: {
            full_name: user.fullName,
            nickname: user.nickname,
            address: user.address,
            birthday: user.birthday,
            contact_no: user.contactNo,
            username: user.username,
            email: user.email,
            password: user.password
        },
        success: function(response) {
            const message = $.trim(response);
            alert(message);

            if (message === "Registration successful!") {
                window.location.hash = "#/login/";
            }
        },
        error: function(xhr) {
            console.error("Registration request failed:", xhr.status, xhr.responseText);
            alert("Unable to register. Please try again.");
        }
    });
});

// function findUser(username, password) {

//     const foundUser = App.users.find(function(user) {

//         return (
//             user.username.toLowerCase() === username.toLowerCase() &&
//             user.password === password
//         );

//     });

//     $("#findArrayResults").empty();
//     $("#findObjectResults").empty();
//     $("#findMessage").text("");

//     if (foundUser) {

//         $("#findMessage")
//             .text("Account found successfully!")
//             .removeClass("text-danger")
//             .addClass("text-success");
        
//         const age = calculateAge(foundUser.birthday);

//         const userArray = [
//             foundUser.fullName,
//             foundUser.nickname,
//             foundUser.address,
//             age,
//             foundUser.birthday,
//             foundUser.contactNo,
//             foundUser.username,
//             foundUser.email
//         ];
//         const arrayDisplay = $("<pre></pre>");
//         arrayDisplay
//             .addClass("mb-3")
//             .text(JSON.stringify(userArray, null, 2));
//         $("#findArrayResults").append(arrayDisplay);

//         const userObject = {
//             fullName: foundUser.fullName,
//             nickname: foundUser.nickname,
//             address: foundUser.address,
//             birthday: foundUser.birthday,
//             age: age,
//             contactNo: foundUser.contactNo,
//             username: foundUser.username,
//             email: foundUser.email
//         };

//         const objectDisplay = $("<pre></pre>");

//         objectDisplay
//             .addClass("mb-3")
//             .text(JSON.stringify(userObject, null, 2));

//         $("#findObjectResults").append(objectDisplay);
//         console.log("Found User:", userObject);
//     } else {
//         $("#findMessage")
//             .text("No matching user account found.")
//             .removeClass("text-success")
//             .addClass("text-danger");
//     }
// }

// $(document).on("submit", "#findUserForm", function(event) {

//     event.preventDefault();
//     const username = $("#find-username").val().trim();
//     const password = $("#find-password").val();

//     findUser(username, password);

// });

$(document).on("submit", "#loginForm", function(event) {

    event.preventDefault();

    const username = $("#login-username").val().trim();
    const password = $("#login-password").val();

    $.ajax({
        url: "login.php",
        type: "POST",
        data: {
            username: username,
            password: password
        },

        dataType: "json",

        success: function(response) {

            if (response.success) {
                App.user = response.user;   
                alert(response.message);
                window.location.hash = "#/home/";
            } else {
                alert(response.message);
            }

        },

        error: function(xhr, status, error) {
            console.log("AJAX Error:", error);
            console.log(xhr.responseText);
            alert("Unable to connect to the server.");
        }
    });

});


function loadUserSettings() {

    $.getJSON("get_profile.php", function(response) {
        if (response.success) {
            const user = response.user;
            $("#settings-fullname").val(user.full_name);
            $("#settings-nickname").val(user.nickname);
            $("#settings-address").val(user.address);
            $("#settings-birthday").val(user.birthday);
            $("#settings-contact").val(user.contact_no);
            $("#settings-username").val(user.username);
            $("#settings-email").val(user.email);
        } else {
            alert(response.message);
        }

    }).fail(function(xhr) {
        console.log(xhr.responseText);
        alert("Unable to retrieve account information.");
    });

}


$(document).on("submit", "#settingsForm", function(event) {
    event.preventDefault();

    const user = {
        full_name: $("#settings-fullname").val().trim(),
        nickname: $("#settings-nickname").val().trim(),
        address: $("#settings-address").val().trim(),
        birthday: $("#settings-birthday").val(),
        contact_no: $("#settings-contact").val().trim(),
        username: $("#settings-username").val().trim(),
        email: $("#settings-email").val().trim()
    };

    $.ajax({

        url: "update_profile.php",
        type: "POST",
        data: user,
        dataType: "json",

            success: function(response) {
                if (response.success) {
                    App.user.fullName = user.full_name;
                    App.user.username = user.username;
                    App.user.email = user.email;

                    $("#settingsMessage")
                        .text(response.message)
                        .removeClass("text-danger")
                        .addClass("text-success");

                    alert("Account updated successfully!");
                } else {
                    $("#settingsMessage")
                        .text(response.message)
                        .removeClass("text-success")
                        .addClass("text-danger");
                }
        },
        error: function(xhr) {
            console.log(xhr.responseText);
            alert("Unable to update account information.");
        }
    });
});

$(document).on("click", "#deleteAccountBtn", function() {
    const confirmDelete = confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
    );
    if (!confirmDelete) {
        return;
    }

    $.ajax({
        url: "delete_account.php",
        type: "POST",
        dataType: "json",

        success: function(response) {
            if (response.success) {
                alert(response.message);

                App.user = null;
                window.location.hash = "#/login/";

            } else {
                alert(response.message);
            }
        },
        error: function(xhr) {
            console.log(xhr.responseText);
            alert("Unable to delete account. Please try again.");
        }
    });
});
});

 
