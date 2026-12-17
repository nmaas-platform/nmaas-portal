import {Component, Input, OnInit} from '@angular/core';
import { Bind } from '@openng/optimus-ui/bind';
import { Dialog } from '@openng/optimus-ui/dialog';
import { PrimeTemplate } from '@openng/optimus-ui/api';
import { NgClass } from '@angular/common';

@Component({
    selector: 'nmaas-modal',
    templateUrl: './modal.component.html',
    styleUrls: ['./modal.component.css'],
    imports: [Bind, Dialog, PrimeTemplate, NgClass]
})
export class ModalComponent implements OnInit {

    @Input() styleModal: string;

    @Input() width: string = '40vw';
    @Input() height: string ;

    public visible = false;
    public isInfo = false;
    public isError = false;
    public isWarning = false;
    public isSuccess = false;
    public visibleAnimate = false;
    public isDefault = true;
    public isIconsEnabled = true;

    ngOnInit() {
        switch (this.styleModal) {
            case 'info':
                this.isInfo = true;
                break;
            case 'error':
                this.isError = true;
                break;
            case 'warning':
                this.isWarning = true;
                break;
            case 'success':
                this.isSuccess = true;
                break;
            case 'default':
            default:
                this.isDefault = true;
                break;
        }
    }


    public show(): void {
        this.visible = true;
    }

    public hide(): void {
        this.visible = false;
    }

    public resetModalStyle(): void {
        this.isError = false;
        this.isInfo = false;
        this.isSuccess = false;
        this.isWarning = false;
    }

    public setStatusOfIcons(isIconsEnabled: boolean): void {
        this.isIconsEnabled = isIconsEnabled;
    }

    public setModalType(typeOfModal: string): void {
        this.resetModalStyle();
        this.isDefault = false;
        switch (typeOfModal) {
            case 'info':
                this.isInfo = true;
                break;
            case 'error':
                this.isError = true;
                break;
            case 'warning':
                this.isWarning = true;
                break;
            case 'success':
                this.isSuccess = true;
                break;
            case 'default':
                this.isDefault = true;
                break;
            default:
                console.log('Invalid choice of modal type');
                break;
        }
    }
}
