import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';

/** What a customer is told of a ticket (PHP: Http\CustomerTicketsController::row()). The subject is null once it was removed. */
export interface Ticket { id: number; subject: string | null; state: 'open' | 'answered' | 'closed'; /** Since when it has this state. */ turned: string }

export const subject = (ticket: Ticket) => ticket.subject ?? t('Removed');

/** An answer is what a customer looks for, so it stands out. */
export function State({ state }: { state: Ticket['state'] }) {
    switch (state) {
        case 'open': return <Badge variant="secondary">{t('Waiting for us')}</Badge>;
        case 'answered': return <Badge variant="success">{t('Answered')}</Badge>;
        case 'closed': return <Badge variant="outline">{t('Closed')}</Badge>;
    }
}

const language = () => document.documentElement.lang || undefined;

/** "31 Mar 2027", where the reader is. */
export const day = (moment: string) => new Date(moment).toLocaleDateString(language(), { dateStyle: 'medium' });

/** "31 Mar 2027, 14:30" */
export const time = (moment: string) => new Date(moment).toLocaleString(language(), { dateStyle: 'medium', timeStyle: 'short' });

const units: [Intl.NumberFormatOptions['unit'], number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];

/** "3 days", from then until now, in the largest unit that fits. */
export function since(moment: string): string {
    const seconds = Math.max(60, (Date.now() - new Date(moment).getTime()) / 1000);
    const [unit, size] = units.find(([, length]) => seconds >= length) ?? ['minute', 60];

    return new Intl.NumberFormat(language(), { style: 'unit', unit, unitDisplay: 'long' }).format(Math.floor(seconds / size));
}

export function Details({ items }: { items?: { label: string; text: string }[] }) {
    if (!items?.length) return null;

    return (
        <dl className="tickets:grid tickets:gap-2 tickets:text-sm tickets:[overflow-wrap:anywhere]">
            {items.map(({ label, text }, index) => (
                <div key={index} className="tickets:flex tickets:flex-wrap tickets:gap-x-3">
                    <dt className="tickets:text-muted-foreground">{label}</dt>
                    <dd className="tickets:font-medium">{text}</dd>
                </div>
            ))}
        </dl>
    );
}
