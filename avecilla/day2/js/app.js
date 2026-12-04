const registerButton = document.getElementById('register-button');
let isLogShown = false;

registerButton.addEventListener('click', (event) => {
    event.preventDefault();

    const userData = validateForm();

    if (!userData) {
        return;
    }

    if (!isLogShown) {
        displayUserData(userData);
        toggleLogContainer();

        isLogShown = true;
        registerButton.textContent = 'Register';
        return;
    }

    submitForm(userData);
    registerButton.textContent = 'Print Values';
});

function toggleLogContainer() {
    const logContainer = document.getElementById('log-container');
    logContainer.hidden = !logContainer.hidden;
}

function submitForm(userData) {
    saveUserData(userData);

    const form = document.getElementById('register-form');
    form.reset();

    toggleLogContainer();
    isLogShown = false;
}
