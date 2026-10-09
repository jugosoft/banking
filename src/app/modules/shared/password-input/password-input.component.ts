import {
    Component,
    Input,
    forwardRef,
    ChangeDetectionStrategy,
} from '@angular/core';
import {
    ControlValueAccessor,
    NG_VALUE_ACCESSOR,
    NG_VALIDATORS,
    Validator,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

/**
 * Нативный компонент ввода пароля с кнопкой показа/скрытия.
 * Использует ControlValueAccessor для интеграции с реактивными формами.
 */
@Component({
    selector: 'banking-password-input',
    standalone: true,
    imports: [CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PasswordInputComponent),
            multi: true,
        },
        {
            provide: NG_VALIDATORS,
            useExisting: forwardRef(() => PasswordInputComponent),
            multi: true,
        },
    ],
    templateUrl: './password-input.component.html',
    styleUrl: './password-input.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordInputComponent implements ControlValueAccessor, Validator {
    @Input() public placeholder: string = 'Enter Password';
    @Input() public label: string = 'Password';

    public value: string = '';
    public showPassword: boolean = false;
    protected onChange!: (value: string) => void;
    protected onTouched!: () => void;
    private _onChange?: (value: string) => void;

    public toggleVisibility(): void {
        this.showPassword = !this.showPassword;
    }

    public get inputType(): 'password' | 'text' {
        return this.showPassword ? 'text' : 'password';
    }

    // --- ControlValueAccessor ---

    public writeValue(value: string): void {
        this.value = value ?? '';
    }

    public registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    public registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    public setDisabledState(isDisabled: boolean): void {
        // Handled by form control
    }

    // --- Validator ---

    public registerOnValidatorChange(fn: () => void): void {
        this._onChange = fn;
    }

    public validate(control: import('@angular/forms').AbstractControl): import('@angular/forms').ValidationErrors | null {
        return null;
    }
}
