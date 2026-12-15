export class Configuration {
    public id: number;
    public maintenance: boolean;
    public ssoLoginAllowed: boolean;
    public defaultLanguage: string;
    public testInstance: boolean;
    public sendAppInstanceFailureEmails: boolean;
    public registrationDomainSelectionEnabled: boolean;
    public bulkDomainsAllowForSsoAccounts: boolean;
    public bulkDomainsSendEmailForNewAccounts: boolean;
    public appInstanceFailureEmailList: string[] = [];
    public bulkDeploymentJobCron: string;
    public parallelDeploymentsLimit: number;
    public bulkDeploymentQueueRefresh: number;
    public deploymentPrefix: string;
    public bulkDeploymentTimeThreshold: number;
    public defaultDomainForSsoUsers: number;
    public appInstanceNameLengthLimit: number;
    public landingPageContent: string;
    public aboutPageContent: string;
    public showChangelog: boolean;
    public chatEnabled: boolean;
    public chatUserMcpEnabled: boolean;
    public chatUserMcpServersLimit: number;
    public enableCustomLandingPage: boolean;
    public enableCustomAboutPage: boolean;
}
