import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'entries',
  standalone: true,
})
export class EntriesPipe implements PipeTransform {
  transform<T>(array: T[]): [number, T][] {
    return array.map((item, index) => [index, item]);
  }
}
