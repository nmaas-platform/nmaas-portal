export class Registration {
    public username: string = undefined;
    public password: string = undefined;
    public email: string = undefined;
    public firstname: string = undefined;
    public lastname: string = undefined;
    public domainId: number = undefined;
    public termsOfUseAccepted: boolean = undefined;
    public privacyPolicyAccepted: boolean = undefined;


    constructor(values?: Partial<Registration>) {
      if (values) {
          this.username = values.username;
          this.password = values.password;
          this.email = values.email;
          this.firstname = values.firstname;
          this.lastname = values.lastname;
          this.domainId = values.domainId;
          this.termsOfUseAccepted = values.termsOfUseAccepted;
          this.privacyPolicyAccepted = values.privacyPolicyAccepted;
      }
    }
}