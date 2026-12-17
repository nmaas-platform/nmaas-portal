import {Role} from './userrole';

export enum ExternalUserMapperType {
  EMAIL_DOMAIN = 'EMAIL_DOMAIN',
  CLAIM_EQUALS = 'CLAIM_EQUALS',
  CLAIM_CONTAINS = 'CLAIM_CONTAINS',
  CLAIM_REGEX = 'CLAIM_REGEX',
}

/**
 * Rule that grants a role in a target nmaas domain to a user registering
 * via single sign-on, when the claims of the validated identity provider
 * token match the configured condition.
 */
export class ExternalUserMapper {
  public id: number;
  public domainId: number;
  public domainName: string;
  public role: Role;
  public matcherType: ExternalUserMapperType;
  public claim: string;
  public value: string;
  public priority: number;
  public enabled: boolean;
}

/**
 * Request body of the create and update endpoints. The target domain is
 * immutable after creation.
 */
export class ExternalUserMapperInput {
  public role: Role;
  public matcherType: ExternalUserMapperType;
  public claim: string;
  public value: string;
  public priority: number;
  public enabled: boolean;

  constructor(role?: Role, matcherType?: ExternalUserMapperType, claim?: string, value?: string, priority?: number, enabled?: boolean) {
    this.role = role;
    this.matcherType = matcherType;
    this.claim = claim;
    this.value = value;
    this.priority = priority;
    this.enabled = enabled;
  }
}
