import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    inject,
    OnInit,
    signal,
    ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IDeposit } from '@api/deposit';
import { Router } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { DepositTooltipPipe } from './deposit-tooltip.pipe';
import { MonthTooltipPipe } from './month-tooltip.pipe';
import { ShortMonthPipe } from './short-month.pipe';
import { ElementRef } from '@angular/core';
import { DepositService } from 'src/app/services/api/deposit.service';

/**
 * Структура месяца для таймлайна
 */
export interface ITimelineMonth {
    year: number;
    month: number; // 0-11
    label: string;
    depositsEnding: IDeposit[];
    totalAmount: number;
}

/**
 * Структура вклада для отображения на таймлайне
 */
export interface ITimelineDeposit {
    deposit: IDeposit;
    tags: Array<{ id: number; name?: string; shortName?: string; color?: string }>;
    startMonthIndex: number;
    endMonthIndex: number;
    span: number;
}

@Component({
    selector: 'banking-deposit-timeline',
    standalone: true,
    imports: [MatTooltipModule, MatProgressSpinnerModule, DepositTooltipPipe, MonthTooltipPipe, ShortMonthPipe, MatChipsModule],
    templateUrl: './deposit-timeline.component.html',
    styleUrl: './deposit-timeline.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepositTimelineComponent implements OnInit {
    private readonly depositService = inject(DepositService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    @ViewChild('viewport', { static: false }) viewport!: ElementRef;

    public deposits: IDeposit[] = [];
    public months: ITimelineMonth[] = [];
    public timelineDeposits: ITimelineDeposit[] = [];
    public currentMonthIndex = 0;
    public currentYear = new Date().getFullYear();
    public currentMonth = new Date().getMonth();

    public loading = signal(true);
    public error = signal(false);

    private readonly monthNames = [
        'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
        'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек',
    ];

    public ngOnInit(): void {
        this.loadDeposits();
    }

    private loadDeposits(): void {
        this.loading.set(true);
        this.error.set(false);

        this.depositService
            .getDepositList$(0, 100)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    const allDeposits = response.data?.items ?? [];
                    this.deposits = allDeposits.filter(d => !d.archived);
                    this.buildTimeline();
                    this.loading.set(false);
                    this.scheduleScrollToNearestDeposit();
                },
                error: () => {
                    this.loading.set(false);
                    this.error.set(true);
                },
            });
    }

    private buildTimeline(): void {
        if (this.deposits.length === 0) {
            this.months = [];
            this.timelineDeposits = [];
            return;
        }

        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        let minDate = new Date();
        let maxDate = new Date();

        for (const deposit of this.deposits) {
            const start = new Date(deposit.startDate);
            const end = new Date(deposit.endDate);

            if (start < minDate) minDate = start;
            if (end > maxDate) maxDate = end;
        }

        const bufferMonths = 3;
        minDate = this.addMonths(minDate, -bufferMonths);
        maxDate = this.addMonths(maxDate, bufferMonths);

        this.months = [];
        let year = minDate.getFullYear();
        let month = minDate.getMonth();

        const maxYear = maxDate.getFullYear();
        const maxMonth = maxDate.getMonth();

        while (year < maxYear || (year === maxYear && month <= maxMonth)) {
            const label = `${this.monthNames[month]} ${year}`;
            this.months.push({
                year,
                month,
                label,
                depositsEnding: [],
                totalAmount: 0,
            });

            month++;
            if (month > 11) {
                month = 0;
                year++;
            }
        }

        this.currentMonthIndex = this.months.findIndex(
            (m) => m.year === currentYear && m.month === currentMonth
        );
        if (this.currentMonthIndex === -1) {
            this.currentMonthIndex = Math.floor(this.months.length / 2);
        }

        for (const deposit of this.deposits) {
            const endDate = new Date(deposit.endDate);
            const startDate = new Date(deposit.startDate);

            const monthIndex = this.months.findIndex(
                (m) => m.year === endDate.getFullYear() && m.month === endDate.getMonth()
            );

            if (monthIndex !== -1) {
                this.months[monthIndex].depositsEnding.push(deposit);
                this.months[monthIndex].totalAmount += deposit.amount;
            }

            const startMonthIndex = this.months.findIndex(
                (m) => m.year === startDate.getFullYear() && m.month === startDate.getMonth()
            );

            if (startMonthIndex !== -1) {
                const endMonthIndex = monthIndex !== -1 ? monthIndex : this.months.length - 1;
                const span = endMonthIndex - startMonthIndex + 1;
                const tags = (deposit as any)['tags'] ?? [];

                this.timelineDeposits.push({
                    deposit,
                    tags,
                    startMonthIndex,
                    endMonthIndex,
                    span,
                });
            }
        }

        this.timelineDeposits.sort((a, b) => {
            const dateA = new Date(a.deposit.endDate).getTime();
            const dateB = new Date(b.deposit.endDate).getTime();
            return dateA - dateB;
        });
    }

    private addMonths(date: Date, months: number): Date {
        const result = new Date(date);
        result.setMonth(result.getMonth() + months);
        return result;
    }

    private scheduleScrollToNearestDeposit(): void {
        if (this.months.length === 0) return;

        const now = new Date();
        let nearestMonthIndex = this.currentMonthIndex;

        for (const timelineDeposit of this.timelineDeposits) {
            const endDate = new Date(timelineDeposit.deposit.endDate);
            if (endDate >= now) {
                const monthIdx = this.months.findIndex(
                    (m) => m.year === endDate.getFullYear() && m.month === endDate.getMonth()
                );
                if (monthIdx !== -1 && monthIdx >= this.currentMonthIndex) {
                    nearestMonthIndex = monthIdx;
                    break;
                }
            }
        }

        setTimeout(() => {
            const container = this.viewport?.nativeElement?.querySelector('.timeline__grid-header');
            if (container) {
                const monthWidth = (container as HTMLElement).children[0]?.clientWidth ?? 100;
                const scrollTarget = nearestMonthIndex * monthWidth - (container as HTMLElement).parentElement!.clientWidth / 2 + monthWidth / 2;
                (container as HTMLElement).parentElement!.scrollLeft = Math.max(0, scrollTarget);
            }
        }, 200);
    }

    public isCurrentMonth(month: ITimelineMonth): boolean {
        return month.year === this.currentYear && month.month === this.currentMonth;
    }

    public onMonthClick(month: ITimelineMonth): void {
        // Тултип уже показывается при ховере
    }

    public onDepositClick(deposit: IDeposit): void {
        void this.router.navigate(['/deposit', 'edit', deposit.id]);
    }

    public formatCurrency(amount: number): string {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    }

    public getDepositBarStyle(deposit: ITimelineDeposit): Record<string, string> {
        const startPercent = (deposit.startMonthIndex / this.months.length) * 100;
        const widthPercent = (deposit.span / this.months.length) * 100;
        return {
            left: `${startPercent}%`,
            width: `${widthPercent}%`,
        };
    }

    public getDepositBarColor(deposit: IDeposit): string {
        const hash = deposit.id.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const colors = [
            '#1976D2',
            '#7C4DFF',
            '#00C853',
            '#FF6D00',
            '#E91E63',
            '#00BFA5',
            '#FFD600',
            '#304FFE',
        ];
        return colors[hash % colors.length];
    }

    public getChipTextColor(color: string): string {
        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.5 ? '#000000' : '#FFFFFF';
    }

    public get depositCount(): number {
        return this.deposits.length;
    }

    public get totalAmount(): number {
        return this.deposits.reduce((sum, d) => sum + d.amount, 0);
    }
}
