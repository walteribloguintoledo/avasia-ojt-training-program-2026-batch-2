function validateLoginForm() {
    const username = validateUsername($('#login-username').val().trim());
    if (username === false) {
        return false;
    }

    const password = validatePassword($('#login-password').val().trim());
    if (password === false) {
        return false;
    }

    return {
        username: username,
        password: password,
    };
}

function validateSignupForm() {
    const fullName = validateFullName($('#signup-full-name').val().trim());
    if (fullName === false) {
        return false;
    }

    const nickname = validateNickname($('#signup-nickname').val().trim());
    if (nickname === false) {
        return false;
    }

    const birthDate = validateBirthDate($('#signup-birthdate').val().trim());
    if (birthDate === false) {
        return false;
    }

    const contactNumber = validateContactNumber($('#signup-contact-number').val().trim());
    if (contactNumber === false) {
        return false;
    }

    const address = validateAddress($('#signup-address').val().trim());
    if (address === false) {
        return false;
    }

    const username = validateUsername($('#signup-username').val().trim());
    if (username === false) {
        return false;
    }

    const email = validateEmail($('#signup-email').val().trim());
    if (email === false) {
        return false;
    }

    const password = validatePassword($('#signup-password').val().trim());
    if (password === false) {
        return false;
    }

    const confirmPassword = validateConfirmPassword($('#signup-confirm-password').val().trim(), password);
    if (confirmPassword === false) {
        return false;
    }

    return {
        fullName: fullName,
        nickname: nickname,
        birthDate: birthDate,
        age: getAge(birthDate),
        contactNumber: contactNumber,
        address: address,
        username: username,
        email: email,
        password: password,
    };
}

function validateResetForm() {
    const email = validateEmail($('#reset-email').val().trim());
    if (email === false) {
        return false;
    }

    const password = validatePassword($('#reset-new-password').val().trim());
    if (password === false) {
        return false;
    }

    const confirmPassword = validateConfirmPassword($('#reset-confirm-password').val().trim(), password);
    if (confirmPassword === false) {
        return false;
    }

    return {
        email: email,
        password: password,
    };
}

function validateFullName(fullName) {
    if (fullName === '') {
        alert('Invalid Full Name: Must not be empty!');
        return false;
    }

    if (fullName.length < 2 || fullName.length > 100) {
        alert('Invalid Full Name: Must be between 2 and 100 characters!');
        return false;
    }

    if (!/^[A-Za-z -]+$/.test(fullName)) {
        alert('Invalid Full Name: Must contain only letters, spaces, or hyphens!');
        return false;
    }

    return fullName;
}

function validateNickname(nickname) {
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

function validateBirthDate(birthdate) {
    if (birthdate === '') {
        alert('Invalid Birthdate: Must not be empty!');
        return false;
    }

    if (!/^\d{2}-\d{2}-\d{4}$/.test(birthdate)) {
        alert('Invalid Birthdate: Must follow MM-DD-YYYY format!');
        return false;
    }

    const month = Number(birthdate.substring(0, 2));
    const day = Number(birthdate.substring(3, 5));
    const year = Number(birthdate.substring(6, 10));

    if (month < 1 || month > 12) {
        alert('Invalid Birthdate: Month must be between 01 and 12!');
        return false;
    }

    if (year < 1900) {
        alert('Invalid Birthdate: Year must be 1900 or later!');
        return false;
    }

    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        alert('Invalid Birthdate: Please enter a valid calendar date!');
        return false;
    }

    const today = new Date();

    if (date > new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
        alert('Invalid Birthdate: Date cannot be in the future!');
        return false;
    }

    return birthdate;
}

function validateContactNumber(contactNumber) {
    if (contactNumber === '') {
        alert('Invalid Contact Number: Must not be empty!');
        return false;
    }

    if (!/^09\d{2}-\d{3}-\d{4}$/.test(contactNumber)) {
        alert('Invalid Contact Number: Must follow correct format!');
        return false;
    }

    return contactNumber;
}

function validateAddress(address) {
    if (address === '') {
        alert('Invalid Address: Must not be empty!');
        return false;
    }

    if (address.length < 5 || address.length > 150) {
        alert('Invalid Address: Must be between 5 and 150 characters!');
        return false;
    }

    if (!/^[A-Za-z0-9\s.,#'-]+$/.test(address)) {
        alert('Invalid Address: Must contain only letters, numbers, spaces, and valid punctuation!');
        return false;
    }

    return address;
}

function validateUsername(username) {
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

    return username;
}

function validateEmail(email) {
    if (email === '') {
        alert('Invalid Email: Must not be empty!');
        return false;
    }

    if (email.length < 5 || email.length > 50) {
        alert('Invalid Email: Must be between 5 and 50 characters!');
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('Invalid Email: Must be a valid email address!');
        return false;
    }

    return email;
}

function validatePassword(password) {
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

function validateConfirmPassword(confirmPassword, password) {
    if (confirmPassword === '') {
        alert('Invalid Confirm Password: Must not be empty!');
        return false;
    }

    if (confirmPassword !== password) {
        alert('Invalid Confirm Password: Passwords do not match!');
        return false;
    }

    return confirmPassword;
}
