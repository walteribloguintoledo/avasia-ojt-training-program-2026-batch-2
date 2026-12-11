function getAge(birthDate) {
    const formatted = formatBirthDate(birthDate);
    if (!formatted || formatted.length < 10) {
        return '';
    }

    const month = Number(formatted.substring(0, 2));
    const day = Number(formatted.substring(3, 5));
    const year = Number(formatted.substring(6, 10));

    const today = new Date();

    let age = today.getFullYear() - year;

    if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) {
        age--;
    }

    return age;
}

function formatBirthDate(date) {
    if (!date || date === '0000-00-00') {
        return '';
    }

    const sqlDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date).trim());

    if (sqlDate) {
        return `${sqlDate[2]}-${sqlDate[3]}-${sqlDate[1]}`;
    }

    const monthDayYear = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(date).trim());

    if (monthDayYear) {
        return `${monthDayYear[1]}-${monthDayYear[2]}-${monthDayYear[3]}`;
    }

    return String(date);
}

function formatContactNumberInput(value) {
    if (!value) {
        return '';
    }

    const digits = String(value).replace(/\D/g, '').slice(0, 11);
    return digits.replace(/^(\d{4})(?=\d)/, '$1-').replace(/^(\d{4}-\d{3})(?=\d)/, '$1-');
}

function formatBirthDateInput(value) {
    if (!value) {
        return '';
    }

    const digits = String(value).replace(/\D/g, '').slice(0, 8);
    return digits.replace(/^(\d{2})(?=\d)/, '$1-').replace(/^(\d{2}-\d{2})(?=\d)/, '$1-');
}

function formatInputValue(input, formatter) {
    const caret = input.selectionStart ?? input.value.length;
    const digitsBeforeCaret = input.value.substring(0, caret).replace(/\D/g, '').length;

    input.value = formatter(input.value);

    let newCaret = 0;
    let digitCount = 0;

    while (newCaret < input.value.length && digitCount < digitsBeforeCaret) {
        if (/\d/.test(input.value[newCaret])) {
            digitCount++;
        }

        newCaret++;
    }

    if (input.value[newCaret] === '-') {
        newCaret++;
    }

    input.setSelectionRange(newCaret, newCaret);
}

function initializeInputFormatting() {
    $(document)
        .off('input', '#signup-contact-number, #home-contact-number')
        .off('input', '#signup-birthdate, #home-birth-date')
        .on('input', '#signup-contact-number, #home-contact-number', function () {
            formatInputValue(this, formatContactNumberInput);
        })
        .on('input', '#signup-birthdate, #home-birth-date', function () {
            formatInputValue(this, formatBirthDateInput);

            if (this.id === 'home-birth-date') {
                $('#home-age').val(getAge(this.value));
            }
        });
}

function toggleDataForm(isEditing, savedDataValues) {
    const $dataForm = $('#home-data-form');
    const $dataInputs = $dataForm.find('input').not('#home-age');
    const $editDataButton = $('#home-edit-data-button');
    const $cancelDataButton = $('#home-cancel-data-button');

    if (!$dataInputs.length) {
        return;
    }

    if (savedDataValues) {
        Object.entries(savedDataValues).forEach(([elementId, previousValue]) => {
            $('#' + elementId).val(previousValue);
        });
        $('#home-age').val(getAge($('#home-birth-date').val()));
    }

    $dataInputs.prop('disabled', !isEditing);
    $('#home-age').prop('disabled', true);
    $cancelDataButton.prop('hidden', !isEditing);
    $editDataButton.text(isEditing ? 'Save' : 'Edit');
}
