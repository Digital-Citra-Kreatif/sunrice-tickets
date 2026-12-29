import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';
import { CircleCheck, Clock3, MessageSquareReply } from 'lucide-react';

/** What a customer is told of a ticket (PHP: Http\CustomerTicketsController::row()). The subject is null once it was removed. */
export interface Ticket { id: number; subject: string | null; state: 'open' | 'answered' | 'closed'; /** Since when it has this state. */ turned: string }

export const subject = (ticket: Ticket) => ticket.subject ?? t('Removed');

/** The same state has a different label on each side of the conversation. */
export function Status({ state, label }: { state: Ticket['state']; label: string }) {
    const styles = {
        open: { Icon: Clock3, variant: 'warning', tone: 'tickets:text-amber-900! tickets:dark:text-amber-300!' },
        answered: { Icon: MessageSquareReply, variant: 'ghost', tone: 'tickets:bg-blue-500/10 tickets:text-blue-800! tickets:dark:text-blue-300!' },
        closed: { Icon: CircleCheck, variant: 'success', tone: 'tickets:text-emerald-800! tickets:dark:text-emerald-300!' },
    } as const;
    const { Icon, variant, tone } = styles[state];

    return (
        <Badge variant={variant} className={`tickets:gap-1.5 tickets:py-1 tickets:text-[0.8125rem] tickets:font-semibold ${tone}`}>
            <Icon aria-hidden="true" className="tickets:size-3.5!" />{label}
        </Badge>
    );
}

export function State({ state }: { state: Ticket['state'] }) {
    return <Status state={state} label={{ open: t('Waiting for us'), answered: t('Answered'), closed: t('Closed') }[state]} />;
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
