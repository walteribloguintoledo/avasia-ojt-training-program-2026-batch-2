const registerButton = document.getElementById('registerButton');

registerButton.addEventListener('click', (event) => {
    event.preventDefault();

    const registerFirstName = document.getElementById('registerFirstName').value;
    const registerMiddleInitial = document.getElementById('registerMiddleInitial').value;
    const registerLastName = document.getElementById('registerLastName').value;
    const registerNickname = document.getElementById('registerNickname').value;
    const registerAddress = document.getElementById('registerAddress').value;
    const registerBirthdate = document.getElementById('registerBirthdate').value;
    const registerContactNumber = document.getElementById('registerContactNumber').value;
    const registerUsername = document.getElementById('registerUsername').value;
    const registerEmail = document.getElementById('registerEmail').value;
    const registerPassword = document.getElementById('registerPassword').value;

    console.log('FULL NAME: ' + registerFirstName + ' ' + registerMiddleInitial + ' ' + registerLastName);
    console.log('NICKNAME: ' + registerNickname);
    console.log('ADDRESS: ' + registerAddress);
    console.log('BIRTHDATE: ' + registerBirthdate);
    console.log('CONTACT NUMBER: ' + registerContactNumber);
    console.log('USERNAME: ' + registerUsername);
    console.log('EMAIL: ' + registerEmail);
    console.log('PASSWORD: ' + registerPassword);
});

