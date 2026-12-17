import { TestBed } from '@angular/core/testing';

import { LlmConfigService, UserLlmConfigInput } from './llm-config-service';
import { AppConfigService } from './appconfig.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('LlmConfigService', () => {
  let service: LlmConfigService;
  let httpMock: HttpTestingController;
  const mockApiUrl = 'http://localhost/api';

  const mockInput: UserLlmConfigInput = {
    provider: 'OLLAMA',
    model: 'qwen3.8:27b',
    baseUrl: 'https://webui.suziml.pl/ollama',
    apiKey: '',
    enabled: true,
    skipTlsVerification: true
  };

  beforeEach(() => {
    const appConfigSpy = jasmine.createSpyObj('AppConfigService', ['getApiUrl']);
    appConfigSpy.getApiUrl.and.returnValue(mockApiUrl);

    TestBed.configureTestingModule({
      providers: [
        { provide: AppConfigService, useValue: appConfigSpy },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(LlmConfigService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get current config status', () => {
    const mockStatus = {
      configured: true,
      config: {
        provider: 'OLLAMA',
        model: 'qwen3.8:27b',
        baseUrl: 'https://webui.suziml.pl/ollama',
        hasApiKey: true,
        apiKeyMasked: 'sk-c...a23e',
        enabled: true,
        skipTlsVerification: true,
        updatedAt: '2026-11-16T12:07:49.998618'
      },
      platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
    };

    service.getStatus().subscribe(status => {
      expect(status).toEqual(mockStatus);
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStatus);
  });

  it('should get status when user has no own configuration', () => {
    const mockStatus = {
      configured: false,
      config: null,
      platformModel: { provider: 'OLLAMA', model: 'qwen3.8:27b' }
    };

    service.getStatus().subscribe(status => {
      expect(status.configured).toBeFalse();
      expect(status.config).toBeNull();
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStatus);
  });

  it('should save config with PUT', () => {
    const mockResponse = {
      provider: 'OLLAMA',
      model: 'qwen3.8:27b',
      baseUrl: 'https://webui.suziml.pl/ollama',
      hasApiKey: true,
      apiKeyMasked: 'sk-c...a23e',
      enabled: true,
      skipTlsVerification: true,
      updatedAt: '2026-11-16T12:07:49.998618'
    };

    service.saveConfig(mockInput).subscribe(config => {
      expect(config).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockInput);
    req.flush(mockResponse);
  });

  it('should delete config', () => {
    service.deleteConfig().subscribe();

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('should test connection without saving', () => {
    const mockResult = {
      success: true,
      message: 'Connection successful',
      models: ['qwen3.5:35b', 'qwen3.8:27b']
    };

    service.testConnection(mockInput).subscribe(result => {
      expect(result.success).toBeTrue();
      expect(result.models.length).toBe(2);
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config/test`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockInput);
    req.flush(mockResult);
  });

  it('should return failed connection test result', () => {
    const mockResult = {
      success: false,
      message: 'Connection refused',
      models: []
    };

    service.testConnection(mockInput).subscribe(result => {
      expect(result.success).toBeFalse();
      expect(result.message).toBe('Connection refused');
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config/test`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResult);
  });

  it('should get provider descriptors', () => {
    const mockProviders = [
      {
        provider: 'OLLAMA',
        label: 'Ollama',
        defaultBaseUrl: null,
        requiresBaseUrl: true,
        requiresApiKey: false,
        fields: [
          { name: 'baseUrl', label: 'Base URL', required: true, secret: false, placeholder: 'http://localhost:11434' },
          { name: 'model', label: 'Model', required: true, secret: false, placeholder: 'qwen3.8:27b' },
          { name: 'apiKey', label: 'API key (optional, for gated endpoints)', required: false, secret: true, placeholder: null },
          { name: 'skipTlsVerification', label: 'Skip TLS certificate verification (self-signed certificates)', required: false, secret: false, placeholder: null }
        ]
      },
      {
        provider: 'OPENAI',
        label: 'OpenAI-compatible',
        defaultBaseUrl: 'https://api.openai.com/v1',
        requiresBaseUrl: false,
        requiresApiKey: true,
        fields: []
      }
    ];

    service.getProviders().subscribe(providers => {
      expect(providers.length).toBe(2);
      expect(providers[0].provider).toBe('OLLAMA');
      expect(providers[1].defaultBaseUrl).toBe('https://api.openai.com/v1');
    });

    const req = httpMock.expectOne(`${mockApiUrl}/chat/config/providers`);
    expect(req.request.method).toBe('GET');
    req.flush(mockProviders);
  });
});
