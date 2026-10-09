/**
 * Сообщения валидации для поля username
 */
export const usernameValidationMessages: Record<string, string> = {
    required: 'Имя пользователя обязательно',
    invalidUsername: 'Имя пользователя должно содержать от 3 до 32 символов (буквы, цифры, _, -)',
};

/**
 * Сообщения валидации для поля email
 */
export const emailValidationMessages: Record<string, string> = {
    required: 'Email обязателен',
    invalidEmail: 'Введите корректный email-адрес (например, user@example.com)',
};

/**
 * Сообщения валидации для поля password
 */
export const passwordValidationMessages: Record<string, string> = {
    required: 'Пароль обязателен',
    weakPassword: 'Пароль должен содержать минимум 8 символов, буквы и цифры',
};

/**
 * Сообщения валидации для поля passwordRepeat
 */
export const passwordRepeatValidationMessages: Record<string, string> = {
    required: 'Подтверждение пароля обязательно',
    passwordMismatch: 'Пароли не совпадают',
};

/**
 * Получение сообщения валидации для конкретного контрола и ошибки
 */
export function getValidationMessage(
    messages: Record<string, string>,
    errorType: string | null
): string {
    if (!errorType) {
        return '';
    }
    return messages[errorType] || 'Некорректное значение';
}

/**
 * Получение первого сообщения валидации для контрола
 */
export function getFirstValidationMessage(
    messages: Record<string, string>,
    controlErrors: Record<string, true> | null
): string {
    if (!controlErrors) {
        return '';
    }

    const firstErrorKey = Object.keys(controlErrors)[0];
    return messages[firstErrorKey] || '';
}
