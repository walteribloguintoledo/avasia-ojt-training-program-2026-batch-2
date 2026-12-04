const users = {};

function displayUserData(userData) {
    console.log('=== REGISTRATION VALUES ===');

    for (const [key, value] of Object.entries(userData)) {
        console.log(`${key}: ${value}`);

        const elementId = `register-${key.toLowerCase().replaceAll(' ', '-')}-value`;
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value;
        }
    }
}

function getUserData(username, password) {
    if (!username && !password) {
        return users;
    }

    const user = users[username];

    if (user && user.password === password) {
        return user;
    }

    return null;
}

function saveUserData(data) {
    const username = data.USERNAME;
    users[username] = data;

    console.log('=== USER SAVED ===');
}
