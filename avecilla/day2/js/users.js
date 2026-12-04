const users = [];

function displayUserData(userData) {
    console.log('=== REGISTRATION VALUES ===');

    Object.entries(userData).forEach(([key, value]) => {
        console.log(`${key}: ${value}`);

        const elementId = `register-${key.toLowerCase().replaceAll(' ', '-')}-value`;
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value;
        }
    });
}

function getUserData(username, password) {
    if (!username && !password) {
        return users;
    }

    let matchingUser = null;

    users.forEach((user) => {
        if (user.USERNAME === username && user.PASSWORD === password) {
            matchingUser = user;
        }
    });

    return matchingUser;
}

function saveUserData(data) {
    users.push(data);
    console.log('=== USER SAVED ===');
    getUserData();
}

function deleteUserData(username) {
    let userIndex = -1;

    users.forEach((user, index) => {
        if (user.USERNAME === username) {
            userIndex = index;
        }
    });

    if (userIndex === -1) {
        return false;
    }

    users.splice(userIndex, 1);
    console.log('=== USER DELETED ===');
    return true;
}
