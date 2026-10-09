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
} from '@angular/forms';
import { select, Store } from '@ngrx/store';
import { login } from '../store/auth.actions';
import {
    selectIsSubmiting,
    selectValidationErrors,
} from '../store/auth.selectors';
import { ILoginForm } from './model/login-form.interface';
import { Router } from '@angular/router';
import { LocalStorageService } from '../../../services/local-storage-service/local-storage-service';
import {
    usernameValidator,
    passwordStrengthValidator,
} from '../../../common/utils/validators';
import {
    usernameValidationMessages,
    passwordValidationMessages,
    getFirstValidationMessage,
} from '../../../common/utils/validation-messages';

/**
 * Компонент логина пользователя
 */
@Component({
    selector: 'banking-login',
    standalone: false,
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
    public formGroup!: FormGroup<ILoginForm>;
    private readonly destroyRef = inject(DestroyRef);
    private readonly formBuilder = inject(FormBuilder);
    private readonly store = inject(Store);
    private readonly localStorageService = inject(LocalStorageService);
    private readonly router = inject(Router);
    public readonly isSubmiting$ = this.store.pipe(select(selectIsSubmiting));
    public readonly validationErrors$ = this.store.pipe(
        select(selectValidationErrors)
    );

    public readonly usernameValidationMessages = usernameValidationMessages;
    public readonly passwordValidationMessages = passwordValidationMessages;

    public ngOnInit(): void {
        this.initFormGroup();
        this.bindFormState();

        // Проверяем, есть ли URL для редиректа после входа
        const redirectUrl = this.localStorageService.get('redirectUrl');
        if (redirectUrl) {
            // Удаляем URL из localStorage, чтобы не перенаправлять при следующих входах
            this.localStorageService.remove('redirectUrl');
        }
    }

    /**
     * Действие при попытке логина. После клика, если форма
     * невалидна, то подсвечиваем контролы
     */
    public onSubmit(): void {
        const { username, password } = this.formGroup.value;
        if (this.formGroup.invalid) {
            this.formGroup.markAllAsTouched();
        }

        if (username && password) {
            this.store.dispatch(login({ request: { username, password } }));
        }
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
     * Инициализация контролов формы и начальных значений
     */
    private initFormGroup(): void {
        this.formGroup = this.formBuilder.group<ILoginForm>({
            username: this.formBuilder.control(
                'qwedwawwda123wqw',
                [Validators.required, usernameValidator()]
            ),
            password: this.formBuilder.control(
                'quetdwaddwadwa123',
                [Validators.required, passwordStrengthValidator()]
            ),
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
