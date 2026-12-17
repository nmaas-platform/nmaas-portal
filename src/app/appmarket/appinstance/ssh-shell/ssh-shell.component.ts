import {AfterViewInit, Component, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { NgTerminal, NgTerminalModule } from 'ng-terminal';
import {ShellClientService} from '../../../service/shell-client.service';
import {ModalComponent} from '../../../shared/modal';
import { ClipboardAddon } from '@xterm/addon-clipboard';
import { ModalComponent as ModalComponent_1 } from '../../../shared/modal/modal.component';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';



@Component({
    selector: 'app-ssh-shell',
    templateUrl: './ssh-shell.component.html',
    styleUrls: ['./ssh-shell.component.css'],
    imports: [NgTerminalModule, ModalComponent_1, RouterLink, TranslatePipe]
})
export class SshShellComponent implements OnInit, AfterViewInit, OnDestroy {

    private line = '';

    @ViewChild('disconnectModal', {static: true})
    public disconnectModal: ModalComponent;

    @Input()
    public appInstanceId: number = undefined;

    @Input()
    public podName: string = undefined;

    private sessionId: string = undefined;

    private minPosition = 0;

    @ViewChild('term', {static: true}) child: NgTerminal;

    constructor(private readonly shellClientService: ShellClientService) {
    }

    /**
     * gets events stream for existing session
     * @param sessionId
     */
    private getEvents(sessionId: string): void {
        this.shellClientService.getServerSentEvent(sessionId).subscribe({
            next: event => {
                console.debug('Message:', event)
                let message = event.data;
                // this will work only when message containing redundant command is first after sending command
                // (no other dangling operations in background)
                if (this.line !== '' && message.startsWith(this.line)) { // remove incoming command if present
                    message = message.slice(this.line.length)
                }
                this.line = ''; // clear command entry
                if (message == null) {
                    console.error('empty message');
                } else if (message.endsWith('<#>NEWLINE<#>')) { // newline token
                    this.child.write(message.replace('<#>NEWLINE<#>', '') + '\r\n');
                } else {
                    this.child.write(message);
                    this.minPosition = message.length; // set new cursor position so prompt cannot be deleted
                }
            },
            error: sseError => {
                console.error('Error during sse connection attempt', sseError);
                this.sessionId = null;
            }
        });
    }

    /**
     * creates new session and gets events stream for this session
     */
    public connect(): void {
        if (this.appInstanceId == null) {
            console.error('App instance id is undefined');
            return;
        }
        this.shellClientService.initConnection(this.appInstanceId, this.podName).subscribe({
            next: sessionId => {
                this.sessionId = sessionId;
                console.log('Connecting, sessionId:', this.sessionId)
                this.getEvents(sessionId);
            },
            error: connError => {
                console.error(connError);
                this.sessionId = null;
            }
        });
        this.line = '';
    }

    public disconnect(): void {
        if (this.appInstanceId && this.sessionId) {
            console.log('disconnecting the shell')
            this.shellClientService.closeConnection(this.sessionId);
            this.sessionId = undefined;
        } else {
            console.log('could not disconnect the shell (probably already disconnected)')
        }
    }

    public disconnectWithModal(): void {
        this.disconnect();
        this.disconnectModal.show()
    }

    /**
     * TODO try to reconnect using the same session
     */
    public reconnect(): void {
        this.disconnect();
        this.child.underlying.reset();
        this.connect();
    }

    ngOnInit() {
        this.connect();
    }

    ngAfterViewInit() {
        const clipboardAddon = new ClipboardAddon();
        this.child.underlying.loadAddon(clipboardAddon);
        let cursorPosition = 0;
        this.line = '';

        this.child.underlying.textarea.addEventListener('paste', async (event: ClipboardEvent) => {
            event.preventDefault();
            const pasteData = event.clipboardData?.getData('text');
            if (pasteData) {
                this.line = this.line.slice(0, cursorPosition) + pasteData + this.line.slice(cursorPosition);
                this.child.write(pasteData);
                cursorPosition += pasteData.length;

                const rest = this.line.slice(cursorPosition);
                if (rest.length > 0) {
                    this.child.write(rest);
                    this.child.write('\b'.repeat(rest.length));
                }
            }
        });

        this.child.underlying.onData(data => {
            if (data === '\u001b[D') {                      // arrow left
                if (cursorPosition > 0) {
                    cursorPosition--;
                    this.child.write('\u001b[D');
                }
            } else if (data === '\u001b[C') {               // arrow right
                if (cursorPosition < this.line.length) {
                    cursorPosition++;
                    this.child.write('\u001b[C');
                }
            }
            // else if (data === '\u001b[A') {               // arrow up
            //     this.child.write('\u001b[A');
            // } else if (data === '\u001b[B') {               // arrow down
            //     this.child.write('\u001b[B');
            // }
        });

        // terminal is available now
        // default handler with enhancement
        this.child.onKey().subscribe(e => {

            const ev = e.domEvent;
            const printable = !ev.altKey && !ev.ctrlKey && !ev.metaKey;

            if (e.key === '\r') { // enter - submit new command
                if (this.line === 'exit') {
                    this.disconnectWithModal();
                    this.child.underlying.reset();
                    this.line = '';
                    cursorPosition = 0;
                } else {
                    this.shellClientService.sendCommand(this.sessionId, {
                        'command': this.line
                    }).subscribe({
                        next: () => {
                            console.log('Command sent', this.line);
                        },
                        error: error => {
                            console.error(error);
                        }
                    });
                    this.line = '';
                    cursorPosition = 0;
                }
                this.child.write('\r\n');
            } else if (e.key === String.fromCodePoint(127)) { // backspace (DEL) for some reason this is ascii 127 instead of 8
                // ev.keyCode === 8
                // Do not delete the prompt
                if (cursorPosition > 0) {
                    this.line = this.line.slice(0, cursorPosition - 1) + this.line.slice(cursorPosition); // remove last character from line
                    cursorPosition--;

                    this.child.write('\b');
                    this.child.write(this.line.slice(cursorPosition) + ' ');
                    this.child.write('\b'.repeat(this.line.length - cursorPosition + 1));
                }
            } else if (printable) { // standard
                // extend definition of printable characters
                const code = e.key.codePointAt(0)
                console.debug('new char entered', code)
                // ascii printable characters
                if (32 <= code && code <= 126) {
                    this.line = this.line.slice(0, cursorPosition) + e.key + this.line.slice(cursorPosition);
                    this.child.write(e.key);

                    const rest = this.line.slice(cursorPosition + 1);
                    if (rest.length > 0) {
                        this.child.write(rest);
                        this.child.write('\b'.repeat(rest.length));
                    }
                    cursorPosition++;
                }
            }
        })
    }

    ngOnDestroy(): void {
        console.log('shell component on destroy')
        this.disconnect();
    }

}
