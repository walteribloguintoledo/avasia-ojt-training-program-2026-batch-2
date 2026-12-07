function validateForm() {
    const firstName = validateFirstName();

    if (firstName === false) {
        return false;
    }

    const middleInitial = validateMiddleInitial();

    if (middleInitial === false) {
        return false;
    }

    const lastName = validateLastName();

    if (lastName === false) {
        return false;
    }

    const nickname = validateNickname();

    if (nickname === false) {
        return false;
    }

    const birthDate = validateBirthDate();

    if (birthDate === false) {
        return false;
    }

    const contactNumber = validateContactNumber();

    if (contactNumber === false) {
        return false;
    }

    const address = validateAddress();

    if (address === false) {
        return false;
    }

    const username = validateUsername();

    if (username === false) {
        return false;
    }

    const email = validateEmail();

    if (email === false) {
        return false;
    }

    const password = validatePassword();

    if (password === false) {
        return false;
    }

    const fullName = firstName + ' ' + (middleInitial ? middleInitial + '. ' : '') + lastName;
    const age = getAge(birthDate);

    return {
        'FULL NAME': fullName,
        NICKNAME: nickname,
        'BIRTH DATE': birthDate,
        AGE: age,
        'CONTACT NUMBER': contactNumber,
        ADDRESS: address,
        USERNAME: username,
        EMAIL: email,
        PASSWORD: password,
    };
}

function validateFirstName() {
    const firstName = document.getElementById('register-first-name').value.trim();

    if (firstName === '') {
        alert('Invalid First Name: Must not be empty!');
        return false;
    }

    if (firstName.length < 2 || firstName.length > 50) {
        alert('Invalid First Name: Must be between 2 and 50 characters!');
        return false;
    }

    if (!/^[A-Za-z -]+$/.test(firstName)) {
        alert('Invalid First Name: Must contain only letters, spaces, or hyphens!');
        return false;
    }

    return firstName;
}

function validateMiddleInitial() {
    const middleInitial = document.getElementById('register-middle-initial').value.trim();

    if (middleInitial === '') {
        return '';
    }

    if (middleInitial.length !== 1) {
        alert('Invalid Middle Initial: Must be exactly 1 character!');
        return false;
    }

    if (!/^[A-Z]$/.test(middleInitial)) {
        alert('Invalid Middle Initial: Must be an uppercase letter!');
        return false;
    }

    return middleInitial;
}

function validateLastName() {
    const lastName = document.getElementById('register-last-name').value.trim();

    if (lastName === '') {
        alert('Invalid Last Name: Must not be empty!');
        return false;
    }

    if (lastName.length < 2 || lastName.length > 50) {
        alert('Invalid Last Name: Must be between 2 and 50 characters!');
        return false;
    }

    if (!/^[A-Za-z -]+$/.test(lastName)) {
        alert('Invalid Last Name: Must contain only letters, spaces, or hyphens!');
        return false;
    }

    return lastName;
}

function validateNickname() {
    const nickname = document.getElementById('register-nickname').value.trim();

    if (nickname === '') {
        alert('Invalid Nickname: Must not be empty!');
        return false;
    }

    if (nickname.length < 2 || nickname.length > 50) {
        alert('Invalid Nickname: Must be between 2 and 50 characters!');
        return false;
    }

    if (!/^[A-Za-z -]+$/.test(nickname)) {
        alert('Invalid Nickname: Must contain only letters, spaces, or hyphens!');
        return false;
    }

    return nickname;
}

// Birthdate not yet fully understood =)
function validateBirthDate() {
    const birthDate = document.getElementById('register-birth-date').value.trim();

    if (birthDate === '') {
        alert('Invalid Birthdate: Must not be empty!');
        return false;
    }

    if (birthDate.length !== 10) {
        alert('Invalid Birthdate: Must be exactly 10 characters in MM-DD-YYYY format!');
        return false;
    }

    if (!/^\d{2}-\d{2}-\d{4}$/.test(birthDate)) {
        alert('Invalid Birthdate: Must follow MM-DD-YYYY format!');
        return false;
    }

    const month = Number(birthDate.charAt(0) + birthDate.charAt(1));
    const day = Number(birthDate.charAt(3) + birthDate.charAt(4));
    const year = Number(birthDate.charAt(6) + birthDate.charAt(7) + birthDate.charAt(8) + birthDate.charAt(9));

    if (month < 1 || month > 12) {
        alert('Invalid Birthdate: Month must be between 01 and 12!');
        return false;
    }

    if (day < 1 || day > 31) {
        alert('Invalid Birthdate: Day must be between 01 and 31!');
        return false;
    }

    if (year < 1900) {
        alert('Invalid Birthdate: Year must be 1900 or later!');
        return false;
    }

    const today = new Date();

    if (year > today.getFullYear() || (year === today.getFullYear() && month > today.getMonth() + 1) || (year === today.getFullYear() && month === today.getMonth() + 1 && day > today.getDate())) {
        alert('Invalid Birthdate: Date cannot be in the future!');
        return false;
    }

    if ((month === 4 || month === 6 || month === 9 || month === 11) && day > 30) {
        alert('Invalid Birthdate: Selected month only has 30 days!');
        return false;
    }

    if (month === 2) {
        const isLeapYear = (year % 4 === 0 && year % 100 != 0) || year % 400 === 0;
        if (day > (isLeapYear ? 29 : 28)) {
            alert('Invalid Birthdate: February does not have that many days!');
            return false;
        }
    }

    return birthDate;
}

function validateContactNumber() {
    const contactNumber = document.getElementById('register-contact-number').value.trim();

    if (contactNumber === '') {
        alert('Invalid Contact Number: Must not be empty!');
        return false;
    }

    if (contactNumber.length !== 11) {
        alert('Invalid Contact Number: Must be exactly 11 digits!');
        return false;
    }

    if (!/^09\d{9}$/.test(contactNumber)) {
        alert('Invalid Contact Number: Must start with 09 and contain numbers only!');
        return false;
    }

    return contactNumber;
}

function validateAddress() {
    const address = document.getElementById('register-address').value.trim();

    if (address === '') {
        alert('Invalid Address: Must not be empty!');
        return false;
    }

    if (address.length < 5 || address.length > 150) {
        alert('Invalid Address: Must be between 5 and 150 characters!');
        return false;
    }

    if (!/^[A-Za-z0-9\s.,#'\/-]+$/.test(address)) {
        alert('Invalid Address: Must contain only letters, numbers, spaces, and valid punctuation!');
        return false;
    }

    return address;
}

function validateUsername() {
    const username = document.getElementById('register-username').value.trim();

    if (username === '') {
        alert('Invalid Username: Must not be empty!');
        return false;
    }

    if (username.length < 3 || username.length > 20) {
        alert('Invalid Username: Must be between 3 and 20 characters!');
        return false;
    }

    if (!/^[A-Za-z0-9_]+$/.test(username)) {
        alert('Invalid Username: Must contain only letters, numbers, or underscores!');
        return false;
    }

    for (let i = 0; i < users.length; i++) {
        if (users[i].USERNAME === username) {
            alert('Invalid Username: This username is already registered!');
            return false;
        }
    }

    return username;
}

function validateEmail() {
    const email = document.getElementById('register-email').value.trim();

    if (email === '') {
        alert('Invalid Email: Must not be empty!');
        return false;
    }

    if (email.length < 5 || email.length > 150) {
        alert('Invalid Email: Must be between 5 and 150 characters!');
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('Invalid Email: Must be a valid email address!');
        return false;
    }

    const normalizedEmail = email.toLowerCase();

    for (let i = 0; i < users.length; i++) {
        if (users[i].EMAIL.toLowerCase() === normalizedEmail) {
            alert('Invalid Email: This email is already registered!');
            return false;
        }
    }

    return email;
}

function validatePassword() {
    const password = document.getElementById('register-password').value;

    if (password === '') {
        alert('Invalid Password: Must not be empty!');
        return false;
    }

    if (password.length < 8 || password.length > 64) {
        alert('Invalid Password: Must be between 8 and 64 characters!');
        return false;
    }

    if (/\s/.test(password)) {
        alert('Invalid Password: Must not contain spaces!');
        return false;
    }

    if (!/[A-Z]/.test(password)) {
        alert('Invalid Password: Must contain at least one uppercase letter!');
        return false;
    }

    if (!/[a-z]/.test(password)) {
        alert('Invalid Password: Must contain at least one lowercase letter!');
        return false;
    }

    if (!/[0-9]/.test(password)) {
        alert('Invalid Password: Must contain at least one number!');
        return false;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        alert('Invalid Password: Must contain at least one special character!');
        return false;
    }

    return password;
}
