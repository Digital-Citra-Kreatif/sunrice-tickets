import { t } from '@imajiner/admin-sdk';
import { Badge } from '@imajiner/admin-sdk/ui';
import { since, Status, type Ticket as Shown } from './ticket';

/** What staff see of a ticket (PHP: Http\StaffTicketsController::rows()). */
export interface Ticket extends Shown { category: string | null; priority: number; customer: string; /** Null: it is about their own account. */ workspace: string | null; /** Null: nobody. */ assignee: string | null }

/** Which list somebody works through. It goes along to each ticket, for the next one. */
export interface Filters { who?: string | null; category?: string | null; priority?: string | null }

export function address(url: string, query: object): string {
    const said = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== null && value !== undefined && value !== '').map(([name, value]) => [name, String(value)])).toString();

    return said === '' ? url : `${url}?${said}`;
}

export const about = (ticket: Ticket) => ticket.workspace ?? t('Own account');

/** What is to be done stands out. */
export function Turn({ state }: { state: Ticket['state'] }) {
    return <Status state={state} label={{ open: t('To answer'), answered: t('Waiting for the customer'), closed: t('Closed') }[state]} />;
}

/** Most have the normal one, so that says nothing. */
export function Priority({ of }: { of: number }) {
    return of === 0 ? null : <Badge variant={of > 0 ? 'destructive' : 'outline'}>{of > 0 ? t('High priority') : t('Low priority')}</Badge>;
}

export const waits = (ticket: Ticket) => t('Waits for :time', { time: since(ticket.turned) });
