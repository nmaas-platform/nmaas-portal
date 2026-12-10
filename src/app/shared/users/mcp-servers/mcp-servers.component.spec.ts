import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { McpServersComponent } from './mcp-servers.component';
import { McpServersService, UserMcpServerView, UserMcpServersStatus } from '../../../service/mcp-servers-service';
import { ConfigurationService } from '../../../service/configuration.service';
import { Configuration } from '../../../model/configuration';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import createSpyObj = jasmine.createSpyObj;
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ModalComponent } from '../../modal';
import { ToastMode } from '../../toast-container/toast-container.component';

class TranslateFakeLoader implements TranslateLoader {
    getTranslation(lang: string) {
        return of({});
    }
}

const serverView = (id: number, name: string, enabled: boolean): UserMcpServerView => ({
    id,
    name,
    description: null,
    url: 'http://localhost:9001/mcp',
    hasToken: true,
    tokenMasked: 'abcd...wxyz',
    enabled,
    skipTlsVerification: false,
    updatedAt: '2026-12-07T10:00:00'
});

const emptyStatus: UserMcpServersStatus = {
    featureEnabled: true,
    serversLimit: 5,
    enabledCount: 0,
    servers: []
};

const statusWithServers: UserMcpServersStatus = {
    featureEnabled: true,
    serversLimit: 5,
    enabledCount: 2,
    servers: [serverView(1, 'one', true), serverView(2, 'two', false)]
};

const featureDisabledStatus: UserMcpServersStatus = {
    featureEnabled: false,
    serversLimit: 5,
    enabledCount: 0,
    servers: [serverView(1, 'one', true)]
};

describe('McpServersComponent', () => {
    let component: McpServersComponent;
    let fixture: ComponentFixture<McpServersComponent>;
    let mcpServersServiceSpy: jasmine.SpyObj<McpServersService>;
    let configurationServiceSpy: jasmine.SpyObj<ConfigurationService>;

    beforeEach(waitForAsync(() => {
        mcpServersServiceSpy = createSpyObj('McpServersService', [
            'getStatus', 'create', 'update', 'remove', 'test'
        ]);
        mcpServersServiceSpy.getStatus.and.returnValue(of(emptyStatus));
        mcpServersServiceSpy.create.and.returnValue(of(serverView(3, 'new', false)));
        mcpServersServiceSpy.update.and.returnValue(of(serverView(1, 'one', true)));
        mcpServersServiceSpy.remove.and.returnValue(of(void 0));
        mcpServersServiceSpy.test.and.returnValue(of({ success: true, message: 'Connection successful', tools: ['echo'] }));

        configurationServiceSpy = createSpyObj('ConfigurationService', ['getConfiguration']);
        configurationServiceSpy.getConfiguration.and.returnValue(of({ chatEnabled: true } as Configuration));

        TestBed.configureTestingModule({
            declarations: [McpServersComponent, ModalComponent],
            imports: [
                FormsModule,
                BrowserAnimationsModule,
                CheckboxModule,
                InputTextModule,
                DialogModule,
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useClass: TranslateFakeLoader
                    }
                })
            ],
            providers: [
                { provide: McpServersService, useValue: mcpServersServiceSpy },
                { provide: ConfigurationService, useValue: configurationServiceSpy },
                MessageService
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(McpServersComponent);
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
        expect(fixture.debugElement.query(By.css('#mcp-servers'))).toBeNull();
    });

    it('should expose the section anchor id for fragment navigation', () => {
        fixture.detectChanges();

        const section = fixture.debugElement.query(By.css('.background-section'));
        expect(section).not.toBeNull();
        expect(section.nativeElement.id).toBe('mcp-servers');
    });

    it('should load the status on init and show the enabled/limit summary', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        expect(mcpServersServiceSpy.getStatus).toHaveBeenCalled();
        expect(component.status).toEqual(statusWithServers);
        expect(fixture.debugElement.query(By.css('.current-model'))).not.toBeNull();
    });

    it('should show the empty state when no servers are configured', () => {
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.empty-row'))).not.toBeNull();
    });

    it('should render one row per configured server', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        const rows = fixture.debugElement.queryAll(By.css('tbody tr:not(.edit-row):not(.test-result-row)'));
        expect(rows.length).toBe(2);
        expect(rows[0].nativeElement.textContent).toContain('one');
        expect(rows[1].nativeElement.textContent).toContain('two');
    });

    it('should open a blank form when adding a server', () => {
        fixture.detectChanges();

        component.startCreate();
        fixture.detectChanges();

        expect(component.isNew).toBeTrue();
        const nameInput = fixture.debugElement.query(By.css('#mcp-name')).nativeElement as HTMLInputElement;
        expect(nameInput).toBeTruthy();
        expect(component.form.name).toBe('');
        expect(component.form.enabled).toBeFalse();
    });

    it('should prefill the form when editing an existing server', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        component.startEdit(statusWithServers.servers[0]);
        fixture.detectChanges();

        expect(component.editingId).toBe(1);
        expect(component.form.name).toBe('one');
        expect(component.form.url).toBe('http://localhost:9001/mcp');
        expect(component.form.token).toBe('');
        expect(component.editingTokenSet).toBeTrue();
        expect(component.editingTokenMasked).toBe('abcd...wxyz');
    });

    it('should not save and show error when the name is missing', () => {
        fixture.detectChanges();
        component.startCreate();
        component.form.url = 'http://localhost:9001/mcp';
        fixture.detectChanges();

        component.saveEdit();

        expect(mcpServersServiceSpy.create).not.toHaveBeenCalled();
        expect(component.errorMessage).toBeTruthy();
    });

    it('should not save and show error when the url is missing', () => {
        fixture.detectChanges();
        component.startCreate();
        component.form.name = 'srv';
        fixture.detectChanges();

        component.saveEdit();

        expect(mcpServersServiceSpy.create).not.toHaveBeenCalled();
        expect(component.errorMessage).toBeTruthy();
    });

    it('should create a server and reload the status on save', () => {
        fixture.detectChanges();
        component.startCreate();
        component.form.name = 'new server';
        component.form.url = 'http://localhost:9001/mcp';
        component.form.enabled = true;
        fixture.detectChanges();

        component.saveEdit();

        expect(mcpServersServiceSpy.create).toHaveBeenCalledWith(jasmine.objectContaining({
            name: 'new server',
            url: 'http://localhost:9001/mcp',
            enabled: true
        }));
        expect(mcpServersServiceSpy.getStatus).toHaveBeenCalledTimes(2);
        expect(component.editingId).toBeNull();
    });

    it('should pass translation keys to the success toast instead of pre-translated text', () => {
        fixture.detectChanges();
        component.startCreate();
        component.form.name = 'srv';
        component.form.url = 'http://localhost:9001/mcp';
        fixture.detectChanges();

        const toastSpy = spyOn((component as any).toast, 'show');
        component.saveEdit();

        expect(toastSpy).toHaveBeenCalledWith('CHAT.MCP_SERVERS.SAVED', ToastMode.SUCCESS, 'TOAST.SUCCESS_HEADER');
    });

    it('should update a server when saving an edited one', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();
        component.startEdit(statusWithServers.servers[0]);
        component.form.name = 'renamed';
        fixture.detectChanges();

        component.saveEdit();

        expect(mcpServersServiceSpy.update).toHaveBeenCalledWith(1, jasmine.objectContaining({ name: 'renamed' }));
    });

    it('should keep the edit form open and show the error when saving fails', () => {
        mcpServersServiceSpy.create.and.returnValue(throwError({ error: { message: 'Limit of 5 enabled MCP servers reached' } }));
        fixture.detectChanges();
        component.startCreate();
        component.form.name = 'srv';
        component.form.url = 'http://localhost:9001/mcp';
        component.form.enabled = true;
        fixture.detectChanges();

        component.saveEdit();

        expect(component.editingId).not.toBeNull();
        expect(component.errorMessage).toContain('Limit of 5');
    });

    it('should test the form input and display the exposed tools', () => {
        fixture.detectChanges();
        component.startCreate();
        component.form.name = 'srv';
        component.form.url = 'http://localhost:9001/mcp';
        fixture.detectChanges();

        component.testForm();

        expect(mcpServersServiceSpy.test).toHaveBeenCalledWith(jasmine.objectContaining({ name: 'srv' }));
        expect(component.editTestResult?.success).toBeTrue();
        expect(component.editTestResult?.tools).toEqual(['echo']);
    });

    it('should test a saved server and display the result under its row', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        component.testSaved(statusWithServers.servers[0]);

        expect(mcpServersServiceSpy.test).toHaveBeenCalledWith(jasmine.objectContaining({ id: 1, token: '' }));
        expect(component.rowTestResultId).toBe(1);
        expect(component.rowTestResult?.tools).toEqual(['echo']);
    });

    it('should toggle a server enabled state through update', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        component.toggleEnabled(statusWithServers.servers[1], true);

        expect(mcpServersServiceSpy.update).toHaveBeenCalledWith(2, jasmine.objectContaining({ enabled: true }));
    });

    it('should reload and revert the checkbox when toggling fails', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        mcpServersServiceSpy.update.and.returnValue(throwError({ error: { message: 'Limit of 5 enabled MCP servers reached' } }));
        fixture.detectChanges();

        component.toggleEnabled(statusWithServers.servers[1], true);

        expect(mcpServersServiceSpy.getStatus).toHaveBeenCalledTimes(2);
        expect(component.status?.servers[1].enabled).toBeFalse();
        expect(component.errorMessage).toContain('Limit of 5');
    });

    it('should open the warning modal when delete is requested', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        const deleteButtons = fixture.debugElement.queryAll(By.css('.danger-text'));
        deleteButtons[0].nativeElement.click();
        fixture.detectChanges();

        expect(component.serverToDelete?.id).toBe(1);
        expect(component.modal.visible).toBeTrue();
    });

    it('should delete the server and hide the modal after confirmation', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        component.confirmDelete(statusWithServers.servers[0]);
        fixture.detectChanges();
        expect(component.modal.visible).toBeTrue();

        component.deleteConfirmed();

        expect(mcpServersServiceSpy.remove).toHaveBeenCalledWith(1);
        expect(component.modal.visible).toBeFalse();
        expect(component.serverToDelete).toBeNull();
    });

    it('should not delete the server when the modal is cancelled', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(statusWithServers));
        fixture.detectChanges();

        component.confirmDelete(statusWithServers.servers[0]);
        component.modal.hide();

        expect(mcpServersServiceSpy.remove).not.toHaveBeenCalled();
        expect(component.modal.visible).toBeFalse();
    });

    it('should hide management controls when the feature is disabled platform-wide', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(featureDisabledStatus));
        fixture.detectChanges();

        expect(fixture.debugElement.queryAll(By.css('.btn-text')).length).toBe(0);
    });

    it('should show the feature disabled notice instead of the limit summary', () => {
        mcpServersServiceSpy.getStatus.and.returnValue(of(featureDisabledStatus));
        fixture.detectChanges();

        const notice = fixture.debugElement.query(By.css('.current-model'));
        expect(notice.nativeElement.textContent).toContain('CHAT.MCP_SERVERS.FEATURE_DISABLED');
    });
});
