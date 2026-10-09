import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { IInvite, InviteStatus } from '../invite.model';
import { InvitesService } from '../invites.service';
import { ToastService } from '../../../../../../../services/toast/toast.service';

@Component({
  selector: 'banking-incoming-invites',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './incoming-invites.component.html',
  styleUrl: './incoming-invites.component.scss'
})
export class IncomingInvitesComponent implements OnInit {
  private invitesService = inject(InvitesService);
  private toastService = inject(ToastService);

  invites: IInvite[] = [];
  isLoading = true;
  actionInProgress = new Set<number>();

  readonly InviteStatus = InviteStatus;

  ngOnInit(): void {
    this.loadInvites();
  }

  loadInvites(): void {
    this.isLoading = true;

    this.invitesService.getIncomingInvites$().subscribe({
      next: (data) => {
        this.invites = data;
        this.isLoading = false;
      },
      error: () => {
        this.toastService.error('Ошибка при загрузке приглашений');
        this.isLoading = false;
      }
    });
  }

  onAccept(inviteId: number): void {
    const invite = this.invites.find(i => i.id === inviteId);
    if (!invite) return;

    this.actionInProgress.add(inviteId);

    this.invitesService.acceptInvite$(inviteId).subscribe({
      next: () => {
        this.invites = this.invites.map(i =>
          i.id === inviteId ? { ...i, status: InviteStatus.Accepted } : i
        );
        this.actionInProgress.delete(inviteId);
        this.toastService.success('Приглашение принято');
      },
      error: () => {
        this.toastService.error('Ошибка при принятии приглашения');
        this.actionInProgress.delete(inviteId);
      }
    });
  }

  onRevoke(inviteId: number): void {
    const invite = this.invites.find(i => i.id === inviteId);
    if (!invite) return;

    this.actionInProgress.add(inviteId);

    this.invitesService.revokeInvite$(inviteId).subscribe({
      next: () => {
        this.invites = this.invites.map(i =>
          i.id === inviteId ? { ...i, status: InviteStatus.Revoked } : i
        );
        this.actionInProgress.delete(inviteId);
        this.toastService.success('Приглашение отозвано');
      },
      error: () => {
        this.toastService.error('Ошибка при отмене приглашения');
        this.actionInProgress.delete(inviteId);
      }
    });
  }

  getStatusLabel(status: InviteStatus): string {
    switch (status) {
      case InviteStatus.Pending:
        return 'Ожидает';
      case InviteStatus.Accepted:
        return 'Принято';
      case InviteStatus.Revoked:
        return 'Отклонено';
      default:
        return status;
    }
  }

  getStatusColor(status: InviteStatus): string {
    switch (status) {
      case InviteStatus.Pending:
        return 'accent';
      case InviteStatus.Accepted:
        return 'primary';
      case InviteStatus.Revoked:
        return 'warn';
      default:
        return 'primary';
    }
  }
}
