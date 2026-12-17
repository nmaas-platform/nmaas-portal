import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MarkdownComponent} from 'ngx-markdown';
import {ConfirmationService} from '@openng/optimus-ui/api';
import {Button} from '@openng/optimus-ui/button';
import {ConfirmDialog} from '@openng/optimus-ui/confirmdialog';
import {Tooltip} from '@openng/optimus-ui/tooltip';
import {ChatService} from '../../service/chat-service';
import {LlmConfigService, UserLlmConfigStatus} from '../../service/llm-config-service';
import {AI_MODEL_SETTINGS_ANCHOR_ID} from '../../shared/users/ai-model-settings/ai-model-settings.component';

@Component({
    selector: 'app-chat',
    templateUrl: './chat-component.html',
    styleUrls: ['./chat-component.css'],
    imports: [NgForOf, NgIf, FormsModule, RouterLink, TranslatePipe, MarkdownComponent, Button, ConfirmDialog, Tooltip]
})
export class ChatComponent implements OnInit {
    messages: { text: string; fromUser: boolean; isError?: boolean }[] = [];
    input = '';
    dailyTotal = 0;
    dailyLimit = 0;
    status: UserLlmConfigStatus | null = null;

    /**
     * True while the assistant response is pending - blocks sending
     * further messages and shows the typing indicator.
     */
    sending = false;

    public readonly settingsAnchor = AI_MODEL_SETTINGS_ANCHOR_ID;

    @ViewChild('scrollContainer') private scrollContainer!: ElementRef<HTMLDivElement>;

    constructor(private chatService: ChatService,
                private llmConfigService: LlmConfigService,
                private router: Router,
                private confirmationService: ConfirmationService,
                private translate: TranslateService) {
    }

    ngOnInit(): void {
        this.loadUsage();
        this.loadStatus();
        this.loadHistory();
    }

    get usesCustomModel(): boolean {
        return this.status?.configured === true && this.status.config?.enabled === true;
    }

    /**
     * True when the backend has no built-in platform model (BYO-only mode)
     * and the user has not configured an own model — chatting is impossible
     * until a model is provided in the profile settings.
     */
    get modelRequired(): boolean {
        return this.status !== null && !this.usesCustomModel && !this.status.platformModel;
    }

    get activeModelName(): string {
        if (this.usesCustomModel && this.status?.config) {
            return this.status.config.model;
        }
        return this.status?.platformModel?.model ?? '';
    }

    /**
     * Opens the AI model settings section on the profile page. The section is
     * scrolled into view via the URL fragment once it has rendered.
     */
    public openSettings(): void {
        this.router.navigate(['/profile'], {fragment: AI_MODEL_SETTINGS_ANCHOR_ID});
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

    /**
     * Restores the persisted conversation history so it survives
     * a page reload (transport error messages are never persisted).
     */
    private loadHistory(): void {
        this.chatService.getHistory().subscribe({
            next: res => {
                // do not overwrite an already started conversation
                // (e.g. the user sent a message before history loaded)
                if (this.messages.length > 0) {
                    return;
                }
                this.messages = (res.messages ?? [])
                    .filter(m => m.role === 'USER' || m.role === 'ASSISTANT')
                    .map(m => ({text: m.content, fromUser: m.role === 'USER'}));
                this.scrollToBottom();
            },
            error: () => {
            }
        });
    }

    /**
     * Clears the persisted conversation history after an explicit confirmation.
     */
    public confirmClearHistory(): void {
        this.confirmationService.confirm({
            header: this.translate.instant('CHAT.HISTORY.CONFIRM_HEADER'),
            message: this.translate.instant('CHAT.HISTORY.CONFIRM_MESSAGE'),
            accept: () => this.clearHistory()
        });
    }

    private clearHistory(): void {
        this.chatService.clearHistory().subscribe({
            next: () => {
                this.messages = [];
            },
            error: () => {
            }
        });
    }

    send(): void {
        const text = this.input.trim();
        if (!text || this.sending) {
            return;
        }

        this.sending = true;
        this.messages.push({text, fromUser: true});
        this.input = '';
        this.scrollToBottom();

        this.chatService.sendMessage(text).subscribe({
            next: res => {
                this.sending = false;
                this.messages.push({text: res.reply, fromUser: false});
                this.dailyTotal = res.dailyTotal;
                this.dailyLimit = res.dailyLimit;
                this.scrollToBottom();
            },
            error: err => {
                this.sending = false;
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
        if (err.status === 409) {
            // too many enabled MCP servers after an administrator lowered the limit
            return this.translate.instant('CHAT.MCP_SERVERS.LIMIT_EXCEEDED');
        }
        return 'Error: ' + (err.error?.message ?? err.message);
    }
}
