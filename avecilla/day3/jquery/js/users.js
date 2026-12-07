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

function getUserData(username) {
    const user = JSON.parse(localStorage.getItem(username)) ?? null;
    return user;
}

function saveUserData(data) {
    localStorage.setItem(`${data.USERNAME}`, JSON.stringify(data));
    console.log('=== USER SAVED ===');
    console.log(localStorage);
}

function deleteUserData(username) {
    const user = getUserData(username);

    if (!user) {
        console.log('No user found!');
        return;
    }

    localStorage.removeItem(username);
    console.log('=== USER DELETED ===');
    console.log(localStorage);
}
