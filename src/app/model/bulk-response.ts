export class BulkResponse {
    public state: BulkDeploymentState;
    public created: boolean;
    public details: Map<string, string>;
    public type: BulkType;
}

export enum BulkDeploymentState {
    PENDING= 'PENDING',
    PROCESSING= 'PROCESSING',
    COMPLETED= 'COMPLETED',
    FAILED= 'FAILED',
    PARTIALLY_FAILED= 'PARTIALLY_FAILED',
    REMOVED = 'REMOVED'
}

export enum BulkType {
    DOMAIN= 'DOMAIN',
    APPLICATION = 'APPLICATION',
    USER = 'USER',
}

