import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { ChatComponent } from './chat-component';
import { ChatService, ChatHistoryResponse, ChatResponse } from '../../service/chat-service';
import { LlmConfigService, UserLlmConfigStatus } from '../../service/llm-config-service';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { of, Subject } from 'rxjs';
import createSpyObj = jasmine.createSpyObj;
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

describe('ChatComponent', () => {
  let component: ChatComponent;
  let fixture: ComponentFixture<ChatComponent>;
  let chatServiceSpy: jasmine.SpyObj<ChatService>;
  let llmConfigServiceSpy: jasmine.SpyObj<LlmConfigService>;
  let confirmationServiceSpy: jasmine.SpyObj<ConfirmationService>;

  const unconfiguredStatus: UserLlmConfigStatus = {
    configured: false,
    config: null,
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
  };

  const configuredStatus: UserLlmConfigStatus = {
    configured: true,
    config: {
      provider: 'OLLAMA',
      model: 'my-own-model',
      baseUrl: 'https://webui.suziml.pl/ollama',
      hasApiKey: true,
      apiKeyMasked: 'sk-c...a23e',
      enabled: true,
      skipTlsVerification: false,
      updatedAt: '2026-11-16T12:07:49.998618'
    },
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
  };

  const byoOnlyStatus: UserLlmConfigStatus = {
    configured: false,
    config: null,
    platformModel: null
  };

  beforeEach(waitForAsync(() => {
    chatServiceSpy = createSpyObj('ChatService', ['sendMessage', 'getUsage', 'getHistory', 'clearHistory']);
    chatServiceSpy.getUsage.and.returnValue(of({ dailyTotal: 3, dailyLimit: 50 }));
    chatServiceSpy.getHistory.and.returnValue(of({ messages: [] } as ChatHistoryResponse));
    chatServiceSpy.clearHistory.and.returnValue(of(undefined));
    llmConfigServiceSpy = createSpyObj('LlmConfigService', ['getStatus']);
    llmConfigServiceSpy.getStatus.and.returnValue(of(unconfiguredStatus));
    confirmationServiceSpy = createSpyObj('ConfirmationService', ['confirm']);

    TestBed.configureTestingModule({
      declarations: [ChatComponent],
      imports: [
        FormsModule,
        RouterTestingModule,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateFakeLoader
          }
        })
      ],
      providers: [
        { provide: ChatService, useValue: chatServiceSpy },
        { provide: LlmConfigService, useValue: llmConfigServiceSpy },
        { provide: ConfirmationService, useValue: confirmationServiceSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load usage and config status on init', () => {
    expect(chatServiceSpy.getUsage).toHaveBeenCalled();
    expect(llmConfigServiceSpy.getStatus).toHaveBeenCalled();
    expect(component.dailyTotal).toBe(3);
    expect(component.dailyLimit).toBe(50);
    expect(component.status).toEqual(unconfiguredStatus);
  });

  it('should report platform model when user has no own configuration', () => {
    expect(component.usesCustomModel).toBeFalse();
    expect(component.activeModelName).toBe('qwen3.8:27b');
  });

  it('should not require model when platform model is available', () => {
    expect(component.modelRequired).toBeFalse();
    expect(fixture.debugElement.query(By.css('.chat-empty-state'))).toBeNull();
    expect(fixture.debugElement.query(By.css('.chat-input'))).not.toBeNull();
  });

  it('should not require model when custom model is enabled without platform model', () => {
    const customOnlyStatus: UserLlmConfigStatus = {
      ...configuredStatus,
      platformModel: null
    };
    llmConfigServiceSpy.getStatus.and.returnValue(of(customOnlyStatus));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.modelRequired).toBeFalse();
    expect(fixture.debugElement.query(By.css('.chat-input'))).not.toBeNull();
  });

  it('should require model when platform model is absent and user has no own configuration', () => {
    llmConfigServiceSpy.getStatus.and.returnValue(of(byoOnlyStatus));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.modelRequired).toBeTrue();
  });

  it('should show empty state with profile settings button instead of chat when no model is available', () => {
    llmConfigServiceSpy.getStatus.and.returnValue(of(byoOnlyStatus));
    component.ngOnInit();
    fixture.detectChanges();

    const emptyState = fixture.debugElement.query(By.css('.chat-empty-state'));
    expect(emptyState).not.toBeNull();
    expect(emptyState.query(By.css('h3'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('.chat-input'))).toBeNull();

    const button = emptyState.query(By.css('button.btn-primary'));
    expect(button).not.toBeNull();
    expect(button.injector.get(RouterLink).urlTree?.toString()).toBe('/profile#ai-model-settings');
  });

  it('should show settings button in the chat header and clear history button next to the input', () => {
    expect(fixture.debugElement.queryAll(By.css('.chat-header p-button')).length).toBe(1);

    const clearButton = fixture.debugElement.query(By.css('.chat-input .clear-history'));
    expect(clearButton).not.toBeNull();
    expect(clearButton.nativeElement.querySelector('i.pi-trash')).not.toBeNull();
  });

  it('should navigate to the AI model settings section on the profile page when settings button is clicked', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    component.openSettings();

    expect(navigateSpy).toHaveBeenCalledWith(['/profile'], {fragment: 'ai-model-settings'});
  });

  it('should report custom model when user has own enabled configuration', () => {
    llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
    component.ngOnInit();

    expect(component.usesCustomModel).toBeTrue();
    expect(component.activeModelName).toBe('my-own-model');
  });

  it('should report platform model when own configuration is disabled', () => {
    const disabledStatus: UserLlmConfigStatus = {
      ...configuredStatus,
      config: { ...configuredStatus.config!, enabled: false }
    };
    llmConfigServiceSpy.getStatus.and.returnValue(of(disabledStatus));
    component.ngOnInit();

    expect(component.usesCustomModel).toBeFalse();
    expect(component.activeModelName).toBe('qwen3.8:27b');
  });

  it('should load conversation history on init and map message roles', () => {
    chatServiceSpy.getHistory.and.returnValue(of({
      messages: [
        { role: 'USER', content: 'hi', createdAt: '2026-12-07T10:00:00' },
        { role: 'ASSISTANT', content: 'hello there!', createdAt: '2026-12-07T10:00:05' }
      ]
    } as ChatHistoryResponse));

    component.ngOnInit();
    fixture.detectChanges();

    expect(component.messages.length).toBe(2);
    expect(component.messages[0]).toEqual({ text: 'hi', fromUser: true });
    expect(component.messages[1]).toEqual({ text: 'hello there!', fromUser: false });
    expect(fixture.debugElement.queryAll(By.css('.message-row')).length).toBe(2);
  });

  it('should not overwrite an already started conversation with late history', () => {
    component.messages = [{ text: 'in-flight question', fromUser: true }];

    chatServiceSpy.getHistory.and.returnValue(of({
      messages: [
        { role: 'USER', content: 'from history', createdAt: '2026-12-07T10:00:00' }
      ]
    } as ChatHistoryResponse));

    component.ngOnInit();

    expect(component.messages.length).toBe(1);
    expect(component.messages[0].text).toBe('in-flight question');
  });

  it('should clear history after confirmation', () => {
    chatServiceSpy.getHistory.and.returnValue(of({
      messages: [
        { role: 'USER', content: 'hi', createdAt: '2026-12-07T10:00:00' }
      ]
    } as ChatHistoryResponse));
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.messages.length).toBe(1);

    confirmationServiceSpy.confirm.and.callFake((options: any) => options.accept());

    component.confirmClearHistory();
    fixture.detectChanges();

    expect(confirmationServiceSpy.confirm).toHaveBeenCalled();
    expect(chatServiceSpy.clearHistory).toHaveBeenCalled();
    expect(component.messages.length).toBe(0);
  });

  it('should not clear history when confirmation is rejected', () => {
    confirmationServiceSpy.confirm.and.callFake((options: any) => options.reject ? options.reject() : undefined);

    component.confirmClearHistory();

    expect(chatServiceSpy.clearHistory).not.toHaveBeenCalled();
    expect(component.messages).toEqual([]);
  });

  it('should block sending another message while waiting for the reply', () => {
    const reply = new Subject<ChatResponse>();
    chatServiceSpy.sendMessage.and.returnValue(reply);

    component.input = 'first';
    component.send();
    expect(component.sending).toBeTrue();

    component.input = 'second';
    component.send();
    expect(chatServiceSpy.sendMessage).toHaveBeenCalledTimes(1);

    reply.next({ reply: 'ok', dailyTotal: 1, dailyLimit: 50 });
    expect(component.sending).toBeFalse();

    component.send();
    expect(chatServiceSpy.sendMessage).toHaveBeenCalledTimes(2);
  });

  it('should show the typing indicator only while waiting for the reply', async () => {
    const reply = new Subject<ChatResponse>();
    chatServiceSpy.sendMessage.and.returnValue(reply);

    component.input = 'hi';
    component.send();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.typing-indicator'))).not.toBeNull();

    // ngModel applies the disabled state asynchronously (microtask)
    await fixture.whenStable();
    fixture.detectChanges();
    const input = fixture.debugElement.query(By.css('.chat-input input')).nativeElement as HTMLInputElement;
    expect(input.disabled).toBeTrue();

    reply.next({ reply: 'done', dailyTotal: 1, dailyLimit: 50 });
    // detectChanges first so NgModel picks up sending=false and schedules the enable microtask
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.typing-indicator'))).toBeNull();
    expect((fixture.debugElement.query(By.css('.chat-input input')).nativeElement as HTMLInputElement).disabled).toBeFalse();
  });

  it('should reset the waiting state when the request fails', () => {
    const reply = new Subject<ChatResponse>();
    chatServiceSpy.sendMessage.and.returnValue(reply);

    component.input = 'hi';
    component.send();
    expect(component.sending).toBeTrue();

    reply.error({ status: 500, error: { message: 'boom' } });

    expect(component.sending).toBeFalse();
    expect(component.messages.length).toBe(2);
    expect(component.messages[1].isError).toBeTrue();
  });
});
