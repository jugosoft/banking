import { IRole } from '../role/role.interface';

export interface IUserInfo {
  readonly id: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly email: string;
  readonly roles: IRole[];
  readonly name: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly patronymic?: string;
}

export interface IInviteUserRequest {
  username: string;
}

export interface IInvite {
  readonly id: number;
  readonly username: string;
  readonly fullName: string;
  readonly status: InviteStatus;
  readonly createdAt: Date;
}

export enum InviteStatus {
  Pending = 'PENDING',
  Accepted = 'ACCEPTED',
  Revoked = 'REVOKED'
}
