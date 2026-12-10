export enum ApplicationState {
    NEW,
    ACTIVE,
    REJECTED,
    DISABLED,
    DELETED
}

export function parseApplicationState(state: string | ApplicationState): ApplicationState {
    if (typeof state === 'string') {
        return ApplicationState[state];
    }
    return state;
}
