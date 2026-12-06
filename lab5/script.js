// Данные учебной формы авторизации.
class User {
    constructor(login, email, password, agreement) {
        this.login = login;
        this.email = email;
        this.password = password;
        this.agreement = agreement;
    }

    printInfo() {
        console.log(
            'Данные пользователя:\n' +
            'Логин: ' + this.login + '\n' +
            'Email: ' + this.email + '\n' +
            'Пароль: ' + '*'.repeat(this.password.length) + '\n' +
            'Согласие: ' + (this.agreement ? 'Да' : 'Нет')
        );
    }
}

const form = document.querySelector('#login-form');

const status = document.querySelector('#form-status');

// Используем встроенные HTML-проверки и свои сообщения на русском языке.
const fields = form.querySelectorAll('input');

function validate(field) {
    let error = '';

    switch (field.name) {
        case 'login':
            if (field.value.trim().length < 3)
                error = 'Логин должен содержать не менее 3 символов.';
            break;

        case 'email':
            if (!field.checkValidity() ||
                !field.value.split('@')[1]?.includes('.'))
                error = 'Введите корректную электронную почту (например, user@mail.ru).';
            break;

        case 'password':
            if (field.value.length < 6)
                error = 'Пароль должен содержать не менее 6 символов.';
            break;

        case 'agreement':
            if (!field.checked)
                error = 'Необходимо согласие на обработку данных.';
            break;
    }

    document.getElementById(field.name + '-hint').textContent = error;
    return !error;
}

for (const field of fields) {
    field.addEventListener('input', () => {
        validate(field);
        status.textContent = '';
    });
}

form.addEventListener('submit', async function (event) {
    event.preventDefault(); // Отправляем форму через fetch без перезагрузки.
    const button = form.querySelector('button');
    if (button.disabled) return;
    let valid = true;
    for (const field of fields) {
        if (!validate(field)) valid = false;
    }
    if (!valid) return;

    const user = new User(
        form.elements.login.value,
        form.elements.email.value,
        form.elements.password.value,
        form.elements.agreement.checked
    );

    button.disabled = true;
    status.textContent = 'Отправка данных...';
    try {
        const response = await fetch('http://127.0.0.1:8000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user),
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        user.printInfo();
        form.reset();
        for (const field of fields) {
            document.getElementById(field.name + '-hint').textContent = '';
        }
        status.textContent = 'Данные отправлены на сервер и выведены в консоль (F12).';
    } catch (error) {
        status.textContent = error.name === 'TimeoutError'
            ? 'Сервер не ответил за 10 секунд.'
            : 'Ошибка отправки: ' + error.message;
    } finally {
        button.disabled = false;
    }
});
