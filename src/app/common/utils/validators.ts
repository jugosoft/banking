import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Валидатор email-адреса
 */
export function emailValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            return null;
        }

        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailPattern.test(control.value) ? null : { invalidEmail: true };
    };
}

/**
 * Валидатор username:
 * - минимум 3 символа
 * - только буквы, цифры, подчёркивания, дефисы
 */
export function usernameValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            return null;
        }

        const usernamePattern = /^[a-zA-Z0-9_-]{3,32}$/;
        return usernamePattern.test(control.value) ? null : { invalidUsername: true };
    };
}

/**
 * Валидатор сложности пароля:
 * - минимум 8 символов
 * - хотя бы одна буква (a-z, A-Z)
 * - хотя бы одна цифра (0-9)
 */
export function passwordStrengthValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            return null;
        }

        const hasLetter = /[a-zA-Z]/.test(control.value);
        const hasDigit = /\d/.test(control.value);
        const minLength = control.value.length >= 8;

        if (hasLetter && hasDigit && minLength) {
            return null;
        }

        return { weakPassword: true };
    };
}

/**
 * Валидатор совпадения двух полей (например, пароль и его повтор)
 */
export function matchValidator(otherControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
            return null;
        }

        const otherControl = control.root.get(otherControlName);
        if (!otherControl || !otherControl.value) {
            return null;
        }

        return control.value === otherControl.value ? null : { passwordMismatch: true };
    };
}
