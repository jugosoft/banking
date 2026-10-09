import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IInvite, IInviteUserRequest, InviteStatus } from './invite.model';

@Injectable({
  providedIn: 'root'
})
export class InvitesService {
  private http = inject(HttpClient);
  private apiUrl = '/api/users';

  /**
   * Отправить приглашение пользователю по username
   */
  public inviteUser$(request: IInviteUserRequest): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.apiUrl}/invite`, request);
  }

  /**
   * Получить список входящих приглашений
   * TODO: Заменить на реальный API вызов когда будет готов endpoint
   */
  public getIncomingInvites$(): Observable<IInvite[]> {
    // TODO: return this.http.get<IInvite[]>(`${this.apiUrl}/invites/incoming`);
    return new Observable<IInvite[]>(observer => {
      observer.next(this.getMockInvites());
      observer.complete();
    });
  }

  /**
   * Принять приглашение
   * TODO: Реализовать когда будет готов endpoint
   */
  public acceptInvite$(inviteId: number): Observable<{ success: boolean }> {
    // TODO: return this.http.post<{ success: boolean }>(`${this.apiUrl}/invites/${inviteId}/accept`, {});
    return new Observable<{ success: boolean }>(observer => {
      observer.next({ success: true });
      observer.complete();
    });
  }

  /**
   * Отозвать/отклонить приглашение
   * TODO: Реализовать когда будет готов endpoint
   */
  public revokeInvite$(inviteId: number): Observable<{ success: boolean }> {
    // TODO: return this.http.post<{ success: boolean }>(`${this.apiUrl}/invites/${inviteId}/revoke`, {});
    return new Observable<{ success: boolean }>(observer => {
      observer.next({ success: true });
      observer.complete();
    });
  }

  /**
   * Моковые данные для входящих приглашений
   */
  private getMockInvites(): IInvite[] {
    return [
      {
        id: 1,
        username: 'ivan_petrov',
        fullName: 'Петров Иван Сергеевич',
        status: InviteStatus.Pending,
        createdAt: new Date()
      },
      {
        id: 2,
        username: 'maria_ivanova',
        fullName: 'Иванова Мария Александровна',
        status: InviteStatus.Pending,
        createdAt: new Date()
      }
    ];
  }
}
