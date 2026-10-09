import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule, MatListItem } from '@angular/material/list';
import { IError, IResponseErrors } from '@api/api.interfaces';

@Component({
    selector: 'banking-validation-errors',
    standalone: true,
    imports: [CommonModule, MatListItem, MatListModule],
    templateUrl: './validation-errors.component.html',
    styleUrl: './validation-errors.component.css',
})
export class ValidationErrorsComponent {
    @Input() public validationErrors!: IResponseErrors | null;

    public get errors(): Array<IError> {
        if (!this.validationErrors) {
            return [];
        }

        const allErrors: IError[] = [];

        for (const _field in this.validationErrors) {
            if (Object.hasOwn(this.validationErrors, _field)) {
                allErrors.push(...this.validationErrors[_field]);
            }
        }

        return allErrors;
    }
}
