export interface RestApiResponseMessage {
    text: string;
}

export class RestApiResponse {
    public messages?: RestApiResponseMessage[];
    public success?: boolean;

    constructor(data: Partial<RestApiResponse>) {
        this.messages = data?.messages;
        this.success = data?.success;
    }
}
