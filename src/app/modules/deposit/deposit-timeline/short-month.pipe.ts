import { Pipe, PipeTransform } from '@angular/core';

/**
 * Возвращает сокращённое название месяца по индексу (0-11).
 */
@Pipe({
    name: 'shortMonth',
    standalone: true,
})
export class ShortMonthPipe implements PipeTransform {
    private readonly names = [
        'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
        'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек',
    ];

    public transform(monthIndex: number): string {
        return this.names[monthIndex] ?? '';
    }
}
