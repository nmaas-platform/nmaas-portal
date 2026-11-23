import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ChatComponent } from './chat-component';
import { ChatService } from '../../service/chat-service';
import { LlmConfigService, UserLlmConfigStatus } from '../../service/llm-config-service';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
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

  beforeEach(waitForAsync(() => {
    chatServiceSpy = createSpyObj('ChatService', ['sendMessage', 'getUsage']);
    chatServiceSpy.getUsage.and.returnValue(of({ dailyTotal: 3, dailyLimit: 50 }));
    llmConfigServiceSpy = createSpyObj('LlmConfigService', ['getStatus']);
    llmConfigServiceSpy.getStatus.and.returnValue(of(unconfiguredStatus));

    TestBed.configureTestingModule({
      declarations: [ChatComponent],
      imports: [
        FormsModule,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateFakeLoader
          }
        })
      ],
      providers: [
        { provide: ChatService, useValue: chatServiceSpy },
        { provide: LlmConfigService, useValue: llmConfigServiceSpy }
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

  it('should report custom model when user has own enabled configuration', () => {
    llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
    component.onConfigChanged();

    expect(component.usesCustomModel).toBeTrue();
    expect(component.activeModelName).toBe('my-own-model');
  });

  it('should report platform model when own configuration is disabled', () => {
    const disabledStatus: UserLlmConfigStatus = {
      ...configuredStatus,
      config: { ...configuredStatus.config!, enabled: false }
    };
    llmConfigServiceSpy.getStatus.and.returnValue(of(disabledStatus));
    component.onConfigChanged();

    expect(component.usesCustomModel).toBeFalse();
    expect(component.activeModelName).toBe('qwen3.8:27b');
  });

  it('should reload usage and status after configuration change', () => {
    chatServiceSpy.getUsage.calls.reset();
    llmConfigServiceSpy.getStatus.calls.reset();

    component.onConfigChanged();

    expect(chatServiceSpy.getUsage).toHaveBeenCalled();
    expect(llmConfigServiceSpy.getStatus).toHaveBeenCalled();
  });
});
