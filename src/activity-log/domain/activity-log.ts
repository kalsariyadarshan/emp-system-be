export class ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  action: string;
  details?: string;
  clientCompanyId?: string;
  createdAt: Date;
  updatedAt: Date;
}
