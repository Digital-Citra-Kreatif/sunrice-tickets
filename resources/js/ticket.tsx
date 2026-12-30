import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';
import { CircleCheck, Clock3, MessageSquareReply } from 'lucide-react';

/** What a customer is told of a ticket (PHP: Http\CustomerTicketsController::row()). The subject is null once it was removed. */
export interface Ticket { id: number; subject: string | null; state: 'open' | 'answered' | 'closed'; /** Since when it has this state. */ turned: string }

export const subject = (ticket: Ticket) => ticket.subject ?? t('Removed');

/** The same state has a different label on each side of the conversation. Only what waits for staff stands out. */
export function Status({ state, label }: { state: Ticket['state']; label: string }) {
    const styles = {
        open: { Icon: Clock3, variant: 'warning' },
        answered: { Icon: MessageSquareReply, variant: 'secondary' },
        closed: { Icon: CircleCheck, variant: 'secondary' },
    } as const;
    const { Icon, variant } = styles[state];

    return <Badge variant={variant}><Icon aria-hidden="true" />{label}</Badge>;
}

export function State({ state }: { state: Ticket['state'] }) {
    return <Status state={state} label={{ open: t('Waiting for us'), answered: t('Answered'), closed: t('Closed') }[state]} />;
}

const language = () => document.documentElement.lang || undefined;

/** "1,250", and "1.250" in Indonesian. */
export const count = (number: number) => new Intl.NumberFormat(language()).format(number);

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
