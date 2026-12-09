function toggleLogContainer() {
    const $logContainer = $('#log-container');
    $logContainer.prop('hidden', !$logContainer.prop('hidden'));
}

function getAge(date) {
    const dateParts = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(date);
    const birthDate = dateParts
        ? new Date(Number(dateParts[3]), Number(dateParts[1]) - 1, Number(dateParts[2]))
        : new Date(date);
    if (isNaN(birthDate.getTime())) {
        return '';
    }

    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

function formatBirthDate(date) {
    if (date === '0000-00-00') {
        return '';
    }

    const monthDayYear = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(date);
    if (monthDayYear) {
        return `${monthDayYear[1]}-${monthDayYear[2]}-${monthDayYear[3]}`;
    }

    const sqlDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    return sqlDate ? `${sqlDate[2]}-${sqlDate[3]}-${sqlDate[1]}` : date;
}
