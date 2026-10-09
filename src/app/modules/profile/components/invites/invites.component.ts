import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { CardLayoutComponent } from '../../../../../shared/layouts/card-layout/card-layout.component';
import { InviteUserComponent } from './invite-user/invite-user.component';
import { IncomingInvitesComponent } from './incoming-invites/incoming-invites.component';
import { CardLayoutComponent } from 'src/app/modules/shared/layouts/card-layout/card-layout.component';

@Component({
  selector: 'banking-invites',
  standalone: true,
  imports: [
    CommonModule,
    CardLayoutComponent,
    InviteUserComponent,
    IncomingInvitesComponent
  ],
  templateUrl: './invites.component.html',
  styleUrl: './invites.component.scss'
})
export class InvitesComponent {
  onInviteSent(): void {
    // Можно добавить дополнительную логику при успешной отправке
  }
}
