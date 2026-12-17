import {User} from './user';
import {BulkDeploymentState, BulkResponse, BulkType} from './bulk-response';

export class BulkDeployment {
    public id: number;
    public creationDate: Date;
    public creator: User;
    public entries: BulkResponse[] = [];
    public state: BulkDeploymentState;
    public type: BulkType;
    public details: Map<string, string>;
    public parallelDeploymentsLimit: number;
    public deleted: boolean;
    public completionDate: Date;
}
