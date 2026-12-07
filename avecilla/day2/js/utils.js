function toggleLogContainer() {
    const logContainer = document.getElementById('log-container');
    logContainer.hidden = !logContainer.hidden;
}

function getAge(date) {
    const birthDate = new Date(date);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}
