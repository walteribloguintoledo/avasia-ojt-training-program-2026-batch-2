const users = [
    {
        'FULL NAME': 'Carl Ruselle Avecilla',
        NICKNAME: 'Rusle',
        'BIRTH DATE': '12-06-2002',
        AGE: '24',
        'CONTACT NUMBER': '09158274239',
        ADDRESS: 'Pasig City',
        USERNAME: 'rusle',
        EMAIL: 'rusle@gmail.com',
        PASSWORD: 'Rusle@123',
    },
    {
        'FULL NAME': 'Chuckie X Chaser',
        NICKNAME: 'Chuckie',
        'BIRTH DATE': '12-06-2002',
        AGE: '24',
        'CONTACT NUMBER': '09158274239',
        ADDRESS: 'Cainta Rizal',
        USERNAME: 'chuckie',
        EMAIL: 'chuckie@gmail.com',
        PASSWORD: 'Chuckie@123',
    },
];

function displayUserData(data) {
    console.log('=== REGISTRATION VALUES ===');

    Object.entries(data).forEach(([key, value]) => {
        console.log(`${key}: ${value}`);

        const elementId = `register-${key.toLowerCase().replaceAll(' ', '-')}-value`;
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value;
        }
    });
}

function getAllUserData() {
    console.log('=== USER VALUES ===');

    users.forEach((user, index) => {
        console.log(`User ${index + 1}:`, user);
    });
}

function getUserData(username) {
    let user = null;

    for (let i = 0; i < users.length; i++) {
        if (users[i].USERNAME === username) {
            user = users[i];
            break;
        }
    }

    if (user === null) {
        console.log('No user found!');
        return null;
    }

    console.log(user);
    return user;
}

function saveUserData(data) {
    users.push(data);

    console.log('=== USER SAVED ===');
    console.log(users);
}

function deleteUserData(username) {
    let userIndex = -1;

    for (let i = 0; i < users.length; i++) {
        if (users[i].USERNAME === username) {
            userIndex = i;
            break;
        }
    }

    if (userIndex === -1) {
        console.log('No user found!');
        return;
    }

    users.splice(userIndex, 1);
    console.log('=== USER DELETED ===');
    console.log(users);
}
