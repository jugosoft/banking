import { Pipe, PipeTransform } from '@angular/core';
import { IDeposit } from '@api/deposit';

/**
 * Форматирует тултип для вклада на таймлайне.
 * Вынесен в pipe для предотвращения вызова при каждом change detection.
 */
@Pipe({
    name: 'depositTooltip',
    standalone: true,
})
export class DepositTooltipPipe implements PipeTransform {
    public transform(deposit: IDeposit): string {
        const end = new Date(deposit.endDate);
        const dateStr = `${end.getDate().toString().padStart(2, '0')}.${(end.getMonth() + 1).toString().padStart(2, '0')}.${end.getFullYear()}`;
        const formattedAmount = new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(deposit.amount);

        return `${formattedAmount} — ${dateStr}`;
    }
}
