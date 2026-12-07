function LogUserData(data) {
    console.log('=== REGISTRATION VALUES ===');

    Object.entries(data).forEach(([key, value]) => {
        console.log(`${key}: ${value}`);

        const elementId = `register-${key.toLowerCase().replaceAll(' ', '-')}-value`;
        const $element = $(`#${elementId}`);

        if ($element.length) {
            $element.text(value);
        }
    });
}

function getUserByUsername(username) {
    const user = JSON.parse(localStorage.getItem(username)) ?? null;
    return user;
}

function getUserByEmail(email) {
    const normalizedEmail = email.toLowerCase();

    for (let i = 0; i < localStorage.length; i++) {
        const username = localStorage.key(i);

        if (username === null || username === 'currentUser') {
            continue;
        }

        const user = getUserByUsername(username);

        if (user && typeof user.EMAIL === 'string' && user.EMAIL.toLowerCase() === normalizedEmail) {
            return user;
        }
    }

    return null;
}

function saveUserData(data) {
    localStorage.setItem(`${data.USERNAME}`, JSON.stringify(data));
    console.log('=== USER SAVED ===');
    console.log(localStorage);
}

function deleteUserData(username) {
    const user = getUserByUsername(username);

    if (!user) {
        console.log('No user found!');
        return;
    }

    localStorage.removeItem(username);
    console.log('=== USER DELETED ===');
    console.log(localStorage);
}
