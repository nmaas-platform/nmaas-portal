import { Pipe, PipeTransform } from '@angular/core';
import { formatDate } from '@angular/common';
import { SessionService } from '../service/session.service';

@Pipe({
    name: 'localDate',
    standalone: false
})
export class LocalDatePipe implements PipeTransform {

  constructor(private readonly session: SessionService) { }

  transform(value: any, format: string) {

    if (!value) { return ''; }
    if (!format) { format = 'medium'; }

    return formatDate(value, format, this.session.locale);
  }
}
