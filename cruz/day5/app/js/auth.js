
$.Mustache = (function() {
    const templates = {};

    return {
        options: {
            warnOnMissingTemplates: true
        },

        load: function(url) {
            return $.ajax({
                url: url,
                dataType: "text"
            }).done(function(html) {
                const documentFragment = document.createElement("div");
                documentFragment.innerHTML = html;

                $(documentFragment)
                    .find('script[type="text/template"]')
                    .each(function() {
                        templates[this.id] = this.innerHTML;
                    });
            });
        },

        render: function(name, data) {
            if (!templates[name]) {
                if ($.Mustache.options.warnOnMissingTemplates) {
                    console.warn("Missing template:", name);
                }
                return "";
            }

            return Mustache.render(templates[name], data || {});
        }
    };
})();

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
            $.Mustache.load("/app/templates/auth.html").done(function() {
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
                    url: "/api/logout",
                    type: "POST",
                    dataType: "json",
                    success: function(response) {
                        App.user = null;
                        App.canvas.html(
                            $.Mustache.render("logout")
                        );
                        alert(response.message);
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

    $.getJSON("/api/session", function(response) {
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
        url: "/api/users",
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
        dataType: "json",
        success: function(response) {
            alert(response.message);
            window.location.hash = "#/login/";
        },
        error: function(xhr) {
            console.error("Registration request failed:", xhr.status, xhr.responseText);
            alert("Unable to register. Please try again.");
        }
    });
});

$(document).on("submit", "#loginForm", function(event) {

    event.preventDefault();

    const username = $("#login-username").val().trim();
    const password = $("#login-password").val();

    $.ajax({
        url: "/api/login",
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

        error: function(xhr) {
            const message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : "Unable to connect to the server.";

            console.error("Login request failed:", xhr.status, xhr.responseText);
            alert(message);
        }
    });
});


function loadUserSettings() {

    $.getJSON("/api/profile", function(response) {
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
    const newPassword = $("#settings-password").val();
    if (newPassword !== "") {
        user.password = newPassword;
    }

    $.ajax({
        url: "/api/users/" + App.user.user_id,
        type: "PUT",
        data: JSON.stringify(user),
        contentType: "application/json",
        dataType: "json",

            success: function(response) {
                if (response.success) {
                    $("#settings-password").val("");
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
        url: "/api/users/" + encodeURIComponent(App.user.username),
        type: "DELETE",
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

 
