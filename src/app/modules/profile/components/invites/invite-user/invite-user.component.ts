import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InvitesService } from '../invites.service';
// import { ToastService } from '../../../../../../../services/toast/toast.service';

@Component({
  selector: 'banking-invite-user',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './invite-user.component.html',
  styleUrl: './invite-user.component.scss'
})
export class InviteUserComponent {
  private fb = inject(FormBuilder);
  private invitesService = inject(InvitesService);
  // private toastService = inject(ToastService);

  @Output() inviteSent = new EventEmitter<void>();

  inviteForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9_]+$')]]
  });

  isSubmitting = false;

  get usernameControl() {
    return this.inviteForm.get('username');
  }

  onSubmit(): void {
    if (this.inviteForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    this.invitesService.inviteUser$({ username: this.inviteForm.value.username }).subscribe({
      next: () => {
        // this.toastService.success('Пользователь успешно приглашен');
        this.inviteForm.reset();
        this.isSubmitting = false;
        this.inviteSent.emit();
      },
      error: (error) => {
        // this.toastService.error('Ошибка при отправке приглашения');
        this.isSubmitting = false;
      }
    });
  }
}
