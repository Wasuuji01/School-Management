import { Pipe, PipeTransform } from '@angular/core';
import { format, parseISO } from 'date-fns';

@Pipe({
  name: 'dateFormat',
  standalone: true
})
export class DateFormatPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, formatString: string = 'dd-MM-yyyy'): string {
    if (!value) return '';

    try {
      const date = typeof value === 'string' ? parseISO(value) : value;
      return format(date, formatString);
    } catch {
      return '';
    }
  }
}
