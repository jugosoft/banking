import { Pipe, PipeTransform } from '@angular/core';
import { ITimelineMonth } from './deposit-timeline.component';

/**
 * Форматирует тултип для месяца на таймлайне.
 */
@Pipe({
    name: 'monthTooltip',
    standalone: true,
})
export class MonthTooltipPipe implements PipeTransform {
    public transform(month: ITimelineMonth): string {
        if (month.depositsEnding.length === 0) {
            return 'Нет закрывающихся вкладов';
        }
        const count = month.depositsEnding.length;
        const plural = count === 1 ? 'вклад' : (count < 5 ? 'вклада' : 'вкладов');
        const formattedAmount = new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(month.totalAmount);

        return `${count} ${plural} на ${formattedAmount}`;
    }
}
