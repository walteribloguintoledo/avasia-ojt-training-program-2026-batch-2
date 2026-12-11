$(document).ready(function() {
    var App = {
        canvas: $("#canvas"),
        // api: Config.url + "/api",
        // path: Config.url + "/auth",
        token: localStorage.getItem("token"),
        useruid: localStorage.getItem("useruid"),
        authenticate: function() {
            
        },
        initialize: function() {
            App.authenticate();
        },
    }

    App.initialize();

    $.Mustache.options.warnOnMissingTemplates = true;

    function hasher(location) {
        window.location.hash = location;
    }

    function clearPanel() {
        App.canvas.hide().fadeIn(200);
    }

    function redirectLoggedInUser() {
        if (localStorage.getItem("loggedInUser")) {
            window.location.hash = "#/homepage/";
            return true;
        }

        return false;
    }

    function redirectLoggedOutUser() {
        if (!localStorage.getItem("loggedInUser")) {
            window.location.hash = "#/login/";
            return true;
        }

        return false;
    }

    $.Mustache.load('templates/auth.html').done(function() {
  

        Path.map("#/login/").to(function() {
            if (redirectLoggedInUser()) {
                return;
            }

            App.canvas.html("").append($.Mustache.render('login'));
            
        });

        Path.map("#/signup/").to(function() {
            if (redirectLoggedInUser()) {
                return;
            }

            App.canvas.html("").append($.Mustache.render('signup'));

        });

        Path.map("#/logout/").to(function() {
            localStorage.removeItem("loggedInUser");
            App.canvas.html("").append($.Mustache.render('logout'));

        });

        // Path.map("#/forgot-password/").to(function() {
        //     App.canvas.html("").append($.Mustache.render('forgot-password'));

        // });

        Path.map("#/homepage/").to(function() {
            if (redirectLoggedOutUser()) {
                return;
            }

            var loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
            App.canvas.html("").append($.Mustache.render('homepage', loggedInUser));

        });

        Path.rescue(function() {
			App.canvas.html("").append($.Mustache.render("404"));
		});

        Path.root("#/login/");

        Path.listen();
    });
});

        
        $(function () {
            const userdatamatrixarr = [];
            const userdatamatrixobj = {
                student: []
            };
            const ARRAY_STORAGE_KEY = "userdatamatrixarr";
            const OBJECT_STORAGE_KEY = "userdatamatrixobj";
            const SESSION_STORAGE_KEY = "loggedInUser";

            function getStoredItem(key) {
                const storedValue = localStorage.getItem(key);

                if (!storedValue) {
                    return null;
                }

                try {
                    return JSON.parse(storedValue);
                } catch (error) {
                    localStorage.removeItem(key);
                    return null;
                }
            }

            // function loadStoredData() {
            //     const storedArray = getStoredItem(ARRAY_STORAGE_KEY);
            //     const storedObject = getStoredItem(OBJECT_STORAGE_KEY);

            //     if (Array.isArray(storedArray)) {
            //         storedArray.forEach(function (item) {
            //             userdatamatrixarr.push(item);
            //         });
            //     }

            //     if (storedObject && Array.isArray(storedObject.student)) {
            //         storedObject.student.forEach(function (item) {
            //             userdatamatrixobj.student.push(item);
            //         });
            //     }

            //     datacontainer();
            // }

            function saveStoredData() {
                localStorage.setItem(ARRAY_STORAGE_KEY, JSON.stringify(userdatamatrixarr));
                localStorage.setItem(OBJECT_STORAGE_KEY, JSON.stringify(userdatamatrixobj));
            }

            function login(username, email, password) {
                const storedObject = getStoredItem(OBJECT_STORAGE_KEY);

                if (!storedObject || !Array.isArray(storedObject.student)) {
                    alert("No registered users found.");
                    return false;
                }

                const matchedUser = storedObject.student.find(function (user) {
                    return user.username === username &&
                        user.email === email &&
                        user.password === password;
                });

                if (!matchedUser) {
                    alert("Invalid username, email, or password.");
                    return false;
                }

                localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matchedUser));
                alert("Login successful!");
                window.location.hash = "#/homepage/";
                return true;
            }

            function validate() {
                const $fullname = $("#fullname");
                const $nickname = $("#nickname");
                const $address = $("#address");
                const $birthday = $("#birthday");
                const $contact = $("#contact");
                const $username = $("#username");
                const $email = $("#email");
                const $password = $("#password");
                const $confirmpass = $("#confirmpass");

                if (
                    $fullname.val() === "" ||
                    $nickname.val() === "" ||
                    $address.val() === "" ||
                    $birthday.val() === "" ||
                    $contact.val() === "" ||
                    $username.val() === "" ||
                    $email.val() === "" ||
                    $password.val() === "" ||
                    $confirmpass.val() === ""
                ) {
                    alert("Please fill in all fields.");
                    return false;
                }

                if (/[^a-zA-Z\s]/.test($fullname.val())) {
                    alert("Full name should only contain letters and spaces.");
                    return false;
                }

                if (/[^a-zA-Z0-9]/.test($nickname.val())) {
                    alert("Nickname should only contain letters and numbers.");
                    return false;
                }

                if ($birthday.val().length !== 10 || $birthday.val().charAt(2) !== "/" || $birthday.val().charAt(5) !== "/") {
                    alert("Please enter a valid birthday in the format DD/MM/YYYY.");
                    return false;
                }

                if (calculateAge($birthday) === false) {
                    return false;
                }

                if (/[^0-9]/.test($contact.val())) {
                    alert("Contact number should only contain numbers.");
                    return false;
                }

                if ($contact.val().length !== 11) {
                    alert("Contact number should be 11 digits long.");
                    return false;
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($email.val())) {
                    alert("Please enter a valid email address.");
                    return false;
                }

                if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test($password.val())) {
                    alert("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
                    return false;
                }

                if ($password.val() !== $confirmpass.val()) {
                    alert("Passwords do not match.");
                    return false;
                }

                return true;
            }

            function calculateAge($birthday) {
                const [day, month, year] = $birthday.val().split("/").map(Number);
                const date = new Date(year, month - 1, day);
                const now = new Date();

                if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
                    alert("Please enter a valid birthday.");
                    return false;
                }

                if (date > now) {
                    alert("Birthday cannot be in the future.");
                    return false;
                }

                let age = now.getFullYear() - date.getFullYear();
                if (now.getMonth() < date.getMonth() || (now.getMonth() === date.getMonth() && now.getDate() < date.getDate())) {
                    age--;
                }

                if (age < 1) {
                    alert("Please enter a valid birthday. Age must be at least 1 year.");
                    return false;
                }

                return age;
            }

            function displayArray(age) {
                const dataArray = $(".form-control").map(function () {
                    return $(this).val();
                }).get();

                dataArray.push(age);
                userdatamatrixarr.push(dataArray);
            }

            function displayObject(age) {
                const dataObject = {};

                $(".form-control").each(function () {
                    dataObject[$(this).attr("name")] = $(this).val();
                });

                dataObject.age = age;
                userdatamatrixobj.student.push(dataObject);
            }

            // function datacontainer() {
            //     $("#datacontainer").html(
            //         '<div class="output-container">' +
            //             '<div class="output-section">' +
            //                 "<h3>Array Output:</h3>" +
            //                 '<pre id="arrayoutput">[]</pre>' +
            //             "</div>" +
            //             '<div class="output-section">' +
            //                 "<h3>Object Output:</h3>" +
            //                 '<pre id="objectoutput">{}</pre>' +
            //             "</div>" +
            //             '<button type="button" id="clearStorage" class="btn btn-danger">Remove Stored Data</button>' +
            //         "</div>"
            //     );

            //     $("#arrayoutput").text(JSON.stringify(userdatamatrixarr, null, 4));
            //     $("#objectoutput").text(JSON.stringify(userdatamatrixobj, null, 4));
            // }

            $("#canvas").on("submit", "#registerForm", function (event) {
                event.preventDefault();

                if (validate()) {
                    const age = calculateAge($("#birthday"));
                    displayArray(age);
                    displayObject(age);
                    saveStoredData();
                    // datacontainer();
                    alert("Registration successful!");
                }
            });

            $("#canvas").on("submit", "#loginForm", function (event) {
                event.preventDefault();

                const username = $("#username").val().trim();
                const email = $("#email").val().trim();
                const password = $("#password").val();

                if (!username || !email || !password) {
                    alert("Please fill in all login fields.");
                    return;
                }

                login(username, email, password);
            });

            $("#canvas").on("click", "#clearStorage", function () {
                localStorage.removeItem(ARRAY_STORAGE_KEY);
                localStorage.removeItem(OBJECT_STORAGE_KEY);
                userdatamatrixarr.splice(0, userdatamatrixarr.length);
                userdatamatrixobj.student.splice(0, userdatamatrixobj.student.length);
                // datacontainer();
            });

            $("#canvas").on("input", "#birthday", function () {
                let value = $(this).val().replace(/\D/g, "");

                if (value.length > 2 && value.length <= 4) {
                    value = value.slice(0, 2) + "/" + value.slice(2);
                } else if (value.length > 4) {
                    value = value.slice(0, 2) + "/" + value.slice(2, 4) + "/" + value.slice(4, 8);
                }

                $(this).val(value);
            });

            loadStoredData();
        });