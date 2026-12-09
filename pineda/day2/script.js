
        const userdatamatrixarr = [];
        const userdatamatrixobj = {
            student: []
        };
        const birthday = document.getElementById("birthday");

        const form = document.getElementById("registerForm");
        form.addEventListener("submit", function(event) {
            event.preventDefault();
            if (validate()) {
                const age = calculateAge(document.getElementById("birthday"));
                //displayData();
                displayArray(age);
                displayObject(age);
                datacontainer();
            
                alert("Registration successful!");
            }
        });

        document.getElementById("dataSearch").addEventListener("input", datacontainer);

        
        function validate() {

            let fullname = document.getElementById("fullname");
            let nickname = document.getElementById("nickname");
            let address = document.getElementById("address");
            let birthday = document.getElementById("birthday");
            let contact = document.getElementById("contact");
            let username = document.getElementById("username");
            let email = document.getElementById("email");
            let password = document.getElementById("password");
            let confirmpass = document.getElementById("confirmpass");
            
            if (fullname.value === "" || nickname.value === "" || address.value === "" || birthday.value === "" || contact.value === "" || username.value === "" || email.value === "" || password.value === "" || confirmpass.value === "") {
                alert("Please fill in all fields.");
                return false;
            }

            if(fullname.value.match(/[^a-zA-Z\s]/) !== null) {
                alert("Full name should only contain letters and spaces.");
                return false;
            }

            if(nickname.value.match(/[^a-zA-Z0-9]/) !== null) {
                alert("Nickname should only contain letters and numbers.");
                return false;
            }
            if (birthday.value.length !== 10 || birthday.value.charAt(2) !== '/' || birthday.value.charAt(5) !== '/') {
                alert("Please enter a valid birthday in the format DD/MM/YYYY.");
                return false;
            }

           const age = calculateAge(birthday);
            if (age === false) {
                return false;
            }
            

            if(contact.value.match(/[^0-9]/) !== null) {
                alert("Contact number should only contain numbers.");
                return false;
            }

            if(contact.value.length !== 11) {
                alert("Contact number should be 11 digits long.");
                return false;
            }
            

            if(email.value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/) === null) {
                alert("Please enter a valid email address.");
                return false;
            }

            if(password.value.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/) === null) {
                alert("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
                return false;
            }

            if(password.value !== confirmpass.value) {
                alert("Passwords do not match.");
                return false;
            }


            return true;
        }
    
        

        birthday.addEventListener("input", function(e) {
            let value = e.target.value.replace(/\D/g, ''); // Remove non-digit characters

            if (value.length > 2 && value.length <= 4) {
                value = value.slice(0, 2) + '/' + value.slice(2); // Add slash after day
            } else if (value.length > 4) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4) + '/' + value.slice(4, 8); // Add slash after month
            }
            
            e.target.value = value;
        });

        function calculateAge(birthday) {
            const [day, month, year] = birthday.value.split('/').map(Number);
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

        function displayData() {
            console.log(fullname.value + " " + nickname.value + " " + address.value + " " + birthday.value + " " + contact.value + " " + username.value + " " + email.value + " " + password.value + " " + confirmpass.value);
        
            // document.getElementById("output").innerHTML = "" + "Full Name: " + fullname.value + "\n"
            // + "Nickname: " + nickname.value + "\n"
            // + "Address: " + address.value + "\n" 
            // + "Birthday: " + birthday.value + "\n"
            // + "Age: " + age + "\n"
            // + "Contact Number: " + contact.value + "\n"
            // + "Username: " + username.value + "\n"
            // + "Email: " + email.value + "\n"
            // + "Password: " + password.value + "\n"
            // + "Confirm Password: " + confirmpass.value + "\n"
            // + "Date and Time of Registration: " + now.toLocaleString();  
        }

        function displayArray(age) {
            const inputData = document.querySelectorAll("#registerForm .form-control");
            const dataArray = Array.from(inputData).map(input => input.value);

            dataArray.push(age); // Add age to the array
            userdatamatrixarr.push(dataArray);
        }

        function displayObject(age) {
            const inputData = document.querySelectorAll("#registerForm .form-control");
            const dataObject = {};
            
            inputData.forEach(input => {
                dataObject[input.name] = input.value;
            });
            dataObject.age = age; // Add age to the object
            userdatamatrixobj.student.push(dataObject);
        }


        function datacontainer() {
            const searchTerm = document.getElementById("dataSearch").value.trim().toLowerCase();
            const usernameIndex = Array.from(document.querySelectorAll("#registerForm .form-control"))
                .findIndex(input => input.name === "username");
            const matchingArrays = userdatamatrixarr.filter(user =>
                String(user[usernameIndex] || "").toLowerCase().includes(searchTerm)
            );
            const matchingObjects = userdatamatrixobj.student.filter(user =>
                user.username.toLowerCase().includes(searchTerm)
            );

            document.getElementById("arrayoutput").textContent = JSON.stringify(matchingArrays, null, 4);
            document.getElementById("objectoutput").textContent = JSON.stringify({ student: matchingObjects }, null, 4);
            document.getElementById("searchStatus").textContent = searchTerm && matchingObjects.length === 0
                ? "No users found."
                : `Showing ${matchingObjects.length} user${matchingObjects.length === 1 ? "" : "s"}.`;
        }

        datacontainer();