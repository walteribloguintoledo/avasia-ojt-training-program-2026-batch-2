const registerButton = document.getElementById('register-button');
let isLogShown = false;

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

function submitForm(data) {
    saveUserData(data);

    const form = document.getElementById('register-form');
    form.reset();

    toggleLogContainer();
    isLogShown = false;
}
