export enum ServiceType{
    GITLAB = "GitLab",
    HELM = "Helm",
    DATABASE = "Database",
    MCP = "MCP",
    OLLAMA = "Ollama",
    OPENAI = "OpenAI"
}

export enum MonitorStatus{
    SUCCESS,
    FAILURE,
    NOT_CHECKED
}

export enum TimeFormat {
    MIN = 'MIN',
    H = 'H'
}


export class MonitorEntry {
    public id: number;
    public serviceName: ServiceType;
    public status: MonitorStatus;
    public lastCheck: Date;
    public lastSuccess: Date;
    public checkInterval: number;
    public timeFormat: TimeFormat = TimeFormat.MIN;
    public active: boolean;
}
