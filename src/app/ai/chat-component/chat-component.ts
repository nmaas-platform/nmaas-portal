import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {ChatService} from '../../service/chat-service';
import {LlmConfigService, UserLlmConfigStatus} from '../../service/llm-config-service';

@Component({
    selector: 'app-chat',
    templateUrl: './chat-component.html',
    styleUrls: ['./chat-component.css'],
    standalone: false
})
export class ChatComponent implements OnInit {
    messages: { text: string; fromUser: boolean; isError?: boolean }[] = [];
    input = '';
    dailyTotal = 0;
    dailyLimit = 0;
    status: UserLlmConfigStatus | null = null;

    @ViewChild('scrollContainer') private scrollContainer!: ElementRef<HTMLDivElement>;

    constructor(private chatService: ChatService,
                private llmConfigService: LlmConfigService) {
    }

    ngOnInit(): void {
        this.loadUsage();
        this.loadStatus();
    }

    get usesCustomModel(): boolean {
        return this.status?.configured === true && this.status.config?.enabled === true;
    }

    get activeModelName(): string {
        if (this.usesCustomModel && this.status?.config) {
            return this.status.config.model;
        }
        return this.status?.platformModel?.model ?? '';
    }

    public onConfigChanged(): void {
        this.loadStatus();
        this.loadUsage();
    }

    private loadStatus(): void {
        this.llmConfigService.getStatus().subscribe({
            next: res => {
                this.status = res;
            },
            error: () => {
                this.status = null;
            }
        });
    }

    private loadUsage(): void {
        this.chatService.getUsage().subscribe({
            next: res => {
                this.dailyTotal = res.dailyTotal;
                this.dailyLimit = res.dailyLimit;
            },
            error: () => {
            }
        });
    }

    send(): void {
        const text = this.input.trim();
        if (!text) {
            return;
        }

        this.messages.push({text, fromUser: true});
        this.input = '';
        this.scrollToBottom();

        this.chatService.sendMessage(text).subscribe({
            next: res => {
                this.messages.push({text: res.reply, fromUser: false});
                this.dailyTotal = res.dailyTotal;
                this.dailyLimit = res.dailyLimit;
                this.scrollToBottom();
            },
            error: err => {
                this.messages.push({text: this.formatError(err), fromUser: false, isError: true});
                this.scrollToBottom();
            }
        });
    }

    private scrollToBottom(): void {
        setTimeout(() => {
            try {
                const el = this.scrollContainer.nativeElement;
                el.scrollTop = el.scrollHeight;
            } catch {
            }
        });
    }

    private formatError(err: any): string {
        if (err.status === 429) {
            return err.error?.message ?? 'You have reached your daily limit for queries to the assistant.';
        }
        return 'Error: ' + (err.error?.message ?? err.message);
    }
}
