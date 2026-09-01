import {AfterViewChecked, Component, ElementRef, ViewChild} from '@angular/core';
import {ChatService} from '../../service/chat-service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat-component.html',
  styleUrls: ['./chat-component.css'],
  standalone: false
})
export class ChatComponent implements AfterViewChecked {
  messages: { text: string; fromUser: boolean; isError?: boolean }[] = [];
  input = '';

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef<HTMLDivElement>;

  constructor(private chatService: ChatService) {}

  send(): void {
    const text = this.input.trim();
    if (!text) return;

    this.messages.push({ text, fromUser: true });
    this.input = '';

    this.chatService.sendMessage(text).subscribe({
      next: res => this.messages.push({ text: res.reply, fromUser: false }),
      error: err => this.messages.push({ text: this.formatError(err), fromUser: false })
    });
  }

  private formatError(err: any): string {
    if (err.status === 429) {
      return err.error?.message ?? 'Wyczerpałeś dzienny limit zapytań do asystenta. Spróbuj ponownie jutro.';
    }
    return 'Błąd: ' + (err.error?.message ?? err.message);
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch {}
  }
}
