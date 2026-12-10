import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AiModelSettingsComponent } from './ai-model-settings.component';
import { LlmConfigService, ProviderDescriptor, UserLlmConfigStatus } from '../../../service/llm-config-service';
import { ConfigurationService } from '../../../service/configuration.service';
import { Configuration } from '../../../model/configuration';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import createSpyObj = jasmine.createSpyObj;
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ComponentMode } from '../../common/componentmode';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

const mockProviders: ProviderDescriptor[] = [
    {
        provider: 'OLLAMA',
        label: 'Ollama',
        defaultBaseUrl: null,
        requiresBaseUrl: true,
        requiresApiKey: false,
        fields: [
            { name: 'baseUrl', label: 'Base URL', required: true, secret: false, placeholder: 'http://localhost:11434' },
            { name: 'model', label: 'Model', required: true, secret: false, placeholder: 'qwen3.8:27b' },
            { name: 'apiKey', label: 'API key', required: false, secret: true, placeholder: null },
            { name: 'skipTlsVerification', label: 'Skip TLS verification', required: false, secret: false, placeholder: null }
        ]
    },
    {
        provider: 'OPENAI',
        label: 'OpenAI-compatible',
        defaultBaseUrl: 'https://api.openai.com/v1',
        requiresBaseUrl: false,
        requiresApiKey: true,
        fields: [
            { name: 'baseUrl', label: 'Base URL', required: false, secret: false, placeholder: 'https://api.openai.com/v1' },
            { name: 'model', label: 'Model', required: true, secret: false, placeholder: 'gpt-4o-mini' },
            { name: 'apiKey', label: 'API key', required: true, secret: true, placeholder: null }
        ]
    }
];

const unconfiguredStatus: UserLlmConfigStatus = {
    configured: false,
    config: null,
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
};

const configuredStatus: UserLlmConfigStatus = {
    configured: true,
    config: {
        provider: 'OLLAMA',
        model: 'qwen3.8:27b',
        baseUrl: 'https://webui.suziml.pl/ollama',
        hasApiKey: true,
        apiKeyMasked: 'sk-c...a23e',
        enabled: true,
        skipTlsVerification: false,
        updatedAt: '2026-11-16T12:07:49.998618'
    },
    platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
};

describe('AiModelSettingsComponent', () => {
    let component: AiModelSettingsComponent;
    let fixture: ComponentFixture<AiModelSettingsComponent>;
    let llmConfigServiceSpy: jasmine.SpyObj<LlmConfigService>;
    let configurationServiceSpy: jasmine.SpyObj<ConfigurationService>;

    beforeEach(waitForAsync(() => {
        llmConfigServiceSpy = createSpyObj('LlmConfigService', [
            'getProviders', 'getStatus', 'saveConfig', 'deleteConfig', 'testConnection'
        ]);
        llmConfigServiceSpy.getProviders.and.returnValue(of(mockProviders));
        llmConfigServiceSpy.getStatus.and.returnValue(of(unconfiguredStatus));

        configurationServiceSpy = createSpyObj('ConfigurationService', ['getConfiguration']);
        configurationServiceSpy.getConfiguration.and.returnValue(of({ chatEnabled: true } as Configuration));

        TestBed.configureTestingModule({
            declarations: [AiModelSettingsComponent],
            imports: [
                FormsModule,
                BrowserAnimationsModule,
                SelectModule,
                CheckboxModule,
                InputTextModule,
                ConfirmDialogModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                })
            ],
            providers: [
                { provide: LlmConfigService, useValue: llmConfigServiceSpy },
                { provide: ConfigurationService, useValue: configurationServiceSpy },
                ConfirmationService,
                MessageService
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AiModelSettingsComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    it('should be visible only when the chat feature is enabled', () => {
        configurationServiceSpy.getConfiguration.and.returnValue(of({ chatEnabled: false } as Configuration));
        fixture.detectChanges();

        expect(component.chatEnabled).toBeFalse();
    });

    it('should expose the section anchor id for fragment navigation', () => {
        fixture.detectChanges();

        const section = fixture.debugElement.query(By.css('.background-section'));
        expect(section).not.toBeNull();
        expect(section.nativeElement.id).toBe('ai-model-settings');
    });

    it('should show only the edit button in view mode', () => {
        fixture.detectChanges();

        expect(component.isInMode(ComponentMode.VIEW)).toBeTrue();
        expect(fixture.debugElement.query(By.css('.btn-text'))).not.toBeNull();
        expect(fixture.debugElement.queryAll(By.css('.section-footer button')).length).toBe(0);
    });

    it('should enable editing and reveal action buttons after clicking edit', () => {
        fixture.detectChanges();
        component.onModeChange();
        fixture.detectChanges();

        expect(component.isInMode(ComponentMode.EDIT)).toBeTrue();
        expect(fixture.debugElement.query(By.css('.btn-text'))).toBeNull();
        expect(fixture.debugElement.queryAll(By.css('.section-footer button')).length).toBe(3);
    });

    it('should disable form inputs in view mode and enable them in edit mode', async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const baseUrlInput = fixture.debugElement.query(By.css('#llm-base-url')).nativeElement as HTMLInputElement;
        expect(baseUrlInput.disabled).toBeTrue();

        component.onModeChange();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(baseUrlInput.disabled).toBeFalse();
    });

    it('should hide field hints in view mode and show them in edit mode', () => {
        fixture.detectChanges();
        expect(fixture.debugElement.queryAll(By.css('.hint, .warning')).length).toBe(0);

        component.onModeChange();
        fixture.detectChanges();
        expect(fixture.debugElement.queryAll(By.css('.hint, .warning')).length).toBeGreaterThan(0);
    });

    it('should restore saved values when editing is cancelled', () => {
        llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
        fixture.detectChanges();

        component.onModeChange();
        component.baseUrl = 'https://changed.example.com';
        component.model = 'changed-model';
        component.onModeChange();

        expect(component.isInMode(ComponentMode.VIEW)).toBeTrue();
        expect(component.baseUrl).toBe('https://webui.suziml.pl/ollama');
        expect(component.model).toBe('qwen3.8:27b');
    });

    it('should use portal button styles for the footer actions', () => {
        fixture.detectChanges();
        component.onModeChange();
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.section-footer .btn.btn-secondary'))).not.toBeNull();
        expect(fixture.debugElement.query(By.css('.section-footer .btn.btn-primary'))).not.toBeNull();
        expect(fixture.debugElement.query(By.css('.section-footer .btn.btn-danger'))).toBeNull();
    });

    it('should use portal danger button style for the delete action when configured', () => {
        llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
        fixture.detectChanges();
        component.onModeChange();
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.section-footer .btn.btn-danger'))).not.toBeNull();
    });

    it('should load provider descriptors and status on init', () => {
        fixture.detectChanges();

        expect(llmConfigServiceSpy.getProviders).toHaveBeenCalled();
        expect(llmConfigServiceSpy.getStatus).toHaveBeenCalled();
        expect(component.providers).toEqual(mockProviders);
        expect(component.selectedProvider).toBe('OLLAMA');
    });

    it('should prefill the form from saved configuration on init', () => {
        llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
        fixture.detectChanges();

        expect(component.configured).toBeTrue();
        expect(component.selectedProvider).toBe('OLLAMA');
        expect(component.model).toBe('qwen3.8:27b');
        expect(component.baseUrl).toBe('https://webui.suziml.pl/ollama');
        expect(component.skipTlsVerification).toBeFalse();
        expect(component.enabled).toBeTrue();
        expect(component.apiKey).toBe('');
    });

    it('should not save and show error when model is missing', () => {
        fixture.detectChanges();
        component.model = '   ';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
        expect(component.errorMessage).toBeTruthy();
    });

    it('should not save when required base url is missing', () => {
        fixture.detectChanges();
        component.model = 'qwen3.8:27b';
        component.baseUrl = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
    });

    it('should require api key for providers that need it when none is saved', () => {
        fixture.detectChanges();
        component.selectedProvider = 'OPENAI';
        component.onProviderChange();
        component.model = 'gpt-4o-mini';
        component.apiKey = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).not.toHaveBeenCalled();
    });

    it('should allow empty api key when a key is already saved', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(of(configuredStatus.config!));
        llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
        fixture.detectChanges();
        component.apiKey = '';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).toHaveBeenCalled();
        const input = llmConfigServiceSpy.saveConfig.calls.mostRecent().args[0];
        expect(input.apiKey).toBe('');
    });

    it('should save configuration and reload status', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(of(configuredStatus.config!));
        fixture.detectChanges();

        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.save();

        expect(llmConfigServiceSpy.saveConfig).toHaveBeenCalledWith(jasmine.objectContaining({
            provider: 'OLLAMA',
            model: 'qwen3.8:27b',
            enabled: true
        }));
        expect(llmConfigServiceSpy.getStatus.calls.count()).toBe(2);
    });

    it('should show backend validation message on save error', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(throwError({ status: 400, error: { message: 'Invalid model' } }));

        fixture.detectChanges();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.save();

        expect(component.errorMessage).toBe('Invalid model');
    });

    it('should fill model dropdown after successful connection test', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b', 'qwen3.8:27b']
        }));

        fixture.detectChanges();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(component.testing).toBeFalse();
        expect(component.testResult?.success).toBeTrue();
        expect(component.models).toEqual(['qwen3.5:35b', 'qwen3.8:27b']);
    });

    it('should show message from failed connection test', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: false,
            message: 'Connection refused',
            models: []
        }));

        fixture.detectChanges();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(component.testResult?.success).toBeFalse();
        expect(component.testResult?.message).toBe('Connection refused');
        expect(component.models).toEqual([]);
    });

    it('should test connection without a model selected and send a probe model value', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b', 'qwen3.8:27b']
        }));

        fixture.detectChanges();
        component.model = '';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.testConnection();

        expect(llmConfigServiceSpy.testConnection).toHaveBeenCalled();
        const input = llmConfigServiceSpy.testConnection.calls.mostRecent().args[0];
        expect(input.model).toBe('list-models');
        expect(component.models).toEqual(['qwen3.5:35b', 'qwen3.8:27b']);
        expect(component.errorMessage).toBeNull();
    });

    it('should silently fetch models when base url field loses focus', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: true,
            message: 'Connection successful',
            models: ['qwen3.5:35b']
        }));

        fixture.detectChanges();
        component.onModeChange();
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.onBaseUrlBlur();

        expect(llmConfigServiceSpy.testConnection).toHaveBeenCalled();
        expect(component.modelsLoading).toBeFalse();
        expect(component.models).toEqual(['qwen3.5:35b']);
        expect(component.testResult).toBeNull();
    });

    it('should not fetch models on base url blur when url is empty', () => {
        fixture.detectChanges();
        component.onModeChange();
        component.baseUrl = '   ';
        component.onBaseUrlBlur();

        expect(llmConfigServiceSpy.testConnection).not.toHaveBeenCalled();
    });

    it('should not fetch models on base url blur in view mode', () => {
        fixture.detectChanges();
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.onBaseUrlBlur();

        expect(llmConfigServiceSpy.testConnection).not.toHaveBeenCalled();
    });

    it('should show error hint when silent model fetch fails', () => {
        llmConfigServiceSpy.testConnection.and.returnValue(of({
            success: false,
            message: 'Connection refused',
            models: []
        }));

        fixture.detectChanges();
        component.onModeChange();
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.onBaseUrlBlur();

        expect(component.modelsError).toBe('Connection refused');
        expect(component.models).toEqual([]);
    });

    it('should return to view mode after successful save', () => {
        llmConfigServiceSpy.saveConfig.and.returnValue(of(configuredStatus.config!));
        fixture.detectChanges();

        component.onModeChange();
        component.model = 'qwen3.8:27b';
        component.baseUrl = 'https://webui.suziml.pl/ollama';
        component.save();

        expect(component.isInMode(ComponentMode.VIEW)).toBeTrue();
    });

    it('should delete configuration, reload status and return to view mode', () => {
        llmConfigServiceSpy.getStatus.and.returnValue(of(configuredStatus));
        llmConfigServiceSpy.deleteConfig.and.returnValue(of(undefined));
        fixture.detectChanges();

        component.onModeChange();
        // confirm dialog accept is asynchronous — invoke the underlying delete directly
        component['deleteConfig']();

        expect(llmConfigServiceSpy.deleteConfig).toHaveBeenCalled();
        expect(llmConfigServiceSpy.getStatus.calls.count()).toBe(2);
        expect(component.isInMode(ComponentMode.VIEW)).toBeTrue();
    });
});
