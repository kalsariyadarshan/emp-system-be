import { ActivityLog } from 'src/activity-log/domain/activity-log';
import { ActivityLogSchemaClass } from '../entities/activity-log.schema';

export class ActivityLogMapper {
  static toDomain(raw: ActivityLogSchemaClass): ActivityLog {
    const domainEntity = new ActivityLog();
    domainEntity.id = raw._id.toString();
    domainEntity.userId = raw.userId;
    domainEntity.userName = raw.userName;
    domainEntity.userEmail = raw.userEmail;
    domainEntity.action = raw.action;
    domainEntity.details =
      typeof raw.details === 'string'
        ? raw.details
        : JSON.stringify(raw.details);
    domainEntity.clientCompanyId = raw.clientCompanyId;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    return domainEntity;
  }

  static toPersistence(domainEntity: ActivityLog): ActivityLogSchemaClass {
    const persistenceEntity = new ActivityLogSchemaClass();
    if (domainEntity.id) {
      persistenceEntity._id = domainEntity.id;
    }
    persistenceEntity.userId = domainEntity.userId;
    persistenceEntity.userName = domainEntity.userName;
    persistenceEntity.userEmail = domainEntity.userEmail;
    persistenceEntity.action = domainEntity.action;
    persistenceEntity.details = domainEntity.details;
    persistenceEntity.clientCompanyId = domainEntity.clientCompanyId;
    return persistenceEntity;
  }
}
