import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    inject,
    OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
    FormBuilder,
    FormGroup,
    Validators,
    AbstractControl,
    ValidationErrors,
} from '@angular/forms';
import { select, Store } from '@ngrx/store';
import { register } from '../store/auth.actions';
import {
    selectIsSubmiting,
    selectValidationErrors,
} from '../store/auth.selectors';
import { IRegisterForm } from './model/register-form.interface';
import {
    emailValidator,
    usernameValidator,
    passwordStrengthValidator,
    matchValidator,
} from '../../../common/utils/validators';
import {
    emailValidationMessages,
    usernameValidationMessages,
    passwordValidationMessages,
    passwordRepeatValidationMessages,
    getFirstValidationMessage,
} from '../../../common/utils/validation-messages';

/**
 * Компонент регистрации нового пользователя
 */
@Component({
    selector: 'banking-register',
    standalone: false,
    templateUrl: './register.component.html',
    styleUrl: './register.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent implements OnInit {
    public formGroup!: FormGroup<IRegisterForm>;
    private readonly destroyRef = inject(DestroyRef);
    private readonly formBuilder = inject(FormBuilder);
    private readonly store = inject(Store);
    public readonly isSubmiting$ = this.store.pipe(select(selectIsSubmiting));
    public readonly validationErrors$ = this.store.pipe(
        select(selectValidationErrors)
    );

    public readonly emailValidationMessages = emailValidationMessages;
    public readonly usernameValidationMessages = usernameValidationMessages;
    public readonly passwordValidationMessages = passwordValidationMessages;
    public readonly passwordRepeatValidationMessages = passwordRepeatValidationMessages;

    public ngOnInit(): void {
        this.initFormGroup();
        this.bindFormState();
    }

    /**
     * Действие при попытке зарегистрироваться. Не должно быть
     * отправки невалидной формы. После клика, если форма невалидна, то
     * подсвечиваем контролы
     */
    public onSubmit(): void {
        const { email, username, password, passwordRepeat } = this.formGroup.value;
        if (this.formGroup.invalid) {
            this.formGroup.markAllAsTouched();
        }

        if (email && username && password && passwordRepeat) {
            this.store.dispatch(
                register({ request: { email, username, password } })
            );
        }
    }

    /**
     * Получение сообщения об ошибке для поля email
     */
    public getEmailErrorMessage(): string {
        const control = this.formGroup.get('email');
        if (control?.errors && control.touched) {
            return getFirstValidationMessage(this.emailValidationMessages, control.errors);
        }
        return '';
    }

    /**
     * Получение сообщения об ошибке для поля username
     */
    public getUsernameErrorMessage(): string {
        const control = this.formGroup.get('username');
        if (control?.errors && control.touched) {
            return getFirstValidationMessage(this.usernameValidationMessages, control.errors);
        }
        return '';
    }

    /**
     * Получение сообщения об ошибке для поля password
     */
    public getPasswordErrorMessage(): string {
        const control = this.formGroup.get('password');
        if (control?.errors && control.touched) {
            return getFirstValidationMessage(this.passwordValidationMessages, control.errors);
        }
        return '';
    }

    /**
     * Получение сообщения об ошибке для поля passwordRepeat
     */
    public getPasswordRepeatErrorMessage(): string {
        const control = this.formGroup.get('passwordRepeat');
        if (control?.errors && control.touched) {
            return getFirstValidationMessage(this.passwordRepeatValidationMessages, control.errors);
        }
        return '';
    }

    /**
     * Кросс-валидатор: проверяет совпадение password и passwordRepeat
     */
    private passwordsMatchValidator(
        group: AbstractControl
    ): ValidationErrors | null {
        const password = group.get('password');
        const passwordRepeat = group.get('passwordRepeat');

        if (!password || !passwordRepeat) {
            return null;
        }

        // Если повтор пароля пустой или не валиден — не проверяем
        if (!passwordRepeat.value || passwordRepeat.errors?.['required']) {
            return null;
        }

        return password.value === passwordRepeat.value ? null : { passwordMismatch: true };
    }

    /**
     * Инициализация контролов формы и начальных значений
     */
    private initFormGroup(): void {
        this.formGroup = this.formBuilder.group<IRegisterForm>(
            {
                email: this.formBuilder.control('', [
                    Validators.required,
                    emailValidator(),
                ]),
                username: this.formBuilder.control('', [
                    Validators.required,
                    usernameValidator(),
                ]),
                password: this.formBuilder.control('', [
                    Validators.required,
                    passwordStrengthValidator(),
                ]),
                passwordRepeat: this.formBuilder.control('', [
                    Validators.required,
                    matchValidator('password'),
                ]),
            },
            { validators: this.passwordsMatchValidator.bind(this) }
        );

        // Перевалидируем passwordRepeat при изменении password
        this.formGroup.get('password')?.valueChanges.subscribe(() => {
            const passwordRepeat = this.formGroup.get('passwordRepeat');
            if (passwordRepeat) {
                passwordRepeat.updateValueAndValidity();
            }
        });
    }

    /**
     * Блокируем контролы формы на время регистрации
     */
    private bindFormState(): void {
        this.isSubmiting$.pipe(
            takeUntilDestroyed(this.destroyRef)
        ).subscribe({
            next: (isSubmiting) => {
                if (isSubmiting) {
                    this.formGroup.disable();
                } else {
                    this.formGroup.enable();
                }
            },
        });
    }
}
