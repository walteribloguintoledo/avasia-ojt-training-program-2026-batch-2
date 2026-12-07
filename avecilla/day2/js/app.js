// === REGISTER === //
const registerButton = document.getElementById('register-button');
let isLogShown = false;

if (registerButton) {
    registerButton.addEventListener('click', (event) => {
        event.preventDefault();

        const data = validateForm();

        if (!data) {
            return;
        }

        if (!isLogShown) {
            displayUserData(data);
            toggleLogContainer();

            isLogShown = true;
            registerButton.textContent = 'Register';

            return;
        }

        submitForm(data);
        registerButton.textContent = 'Print Values';
    });
}

function submitForm(data) {
    saveUserData(data);

    const form = document.getElementById('register-form');
    form.reset();

    toggleLogContainer();
    isLogShown = false;
}

// === HOME === //
const searchButton = document.getElementById('search-button');

if (searchButton) {
    searchButton.addEventListener('click', (event) => {
        event.preventDefault();

        const searchUsernameInput = document.getElementById('search-username');
        const searchFullName = document.getElementById('search-full-name-value');
        const searchEmail = document.getElementById('search-email-value');
        const searchUsername = document.getElementById('search-username-value');
        const searchContactNumber = document.getElementById('search-contact-number-value');
        const searchNickname = document.getElementById('search-nickname-value');
        const searchAddress = document.getElementById('search-address-value');
        const searchBirthDate = document.getElementById('search-birth-date-value');
        const searchAge = document.getElementById('search-age-value');
        const searchPassword = document.getElementById('search-password-value');

        const username = searchUsernameInput.value.trim();
        const user = getUserData(username);

        if (user === null) {
            alert('No user found!');

            searchFullName.textContent = 'EMPTY';
            searchEmail.textContent = 'EMPTY';
            searchUsername.textContent = 'EMPTY';
            searchContactNumber.textContent = 'EMPTY';
            searchNickname.textContent = 'EMPTY';
            searchAddress.textContent = 'EMPTY';
            searchBirthDate.textContent = 'EMPTY';
            searchAge.textContent = 'EMPTY';
            searchPassword.textContent = 'EMPTY';

            return;
        }

        searchFullName.textContent = user['FULL NAME'];
        searchEmail.textContent = user.EMAIL;
        searchUsername.textContent = user.USERNAME;
        searchContactNumber.textContent = user['CONTACT NUMBER'];
        searchNickname.textContent = user.NICKNAME;
        searchAddress.textContent = user.ADDRESS;
        searchBirthDate.textContent = user['BIRTH DATE'];
        searchAge.textContent = user.AGE;
        searchPassword.textContent = user.PASSWORD;
    });
}
