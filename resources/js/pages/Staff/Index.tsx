import { t } from '@imajiner/admin-sdk';
import { Card, PageHeader, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import { Pager, type Listing } from '../../list';
import { about, address, Priority, Turn, type Filters, type Ticket } from '../../staff';
import { day, since, subject } from '../../ticket';

interface Props {
    url: string;
    query: Required<Filters> & { search: string; state: string };
    tickets: Listing<Ticket>;
    /** All that wait, whatever the filters say. `since`: who waits longest. */
    waiting: { count: number; since: string | null };
    categories: string[];
}

/** Who waits longest is on top. A table, and below 1024px rows with a few lines. */
export default function StaffIndex({ url, query, tickets, waiting, categories }: Props) {
    useBreadcrumbs([{ label: t('Tickets') }]);
    const { search, state, ...filters } = query;
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        // To answer is what the page shows by itself, and all when somebody searches.
        const itself = next.search === '' ? 'open' : 'all';
        router.get(address(url, { ...next, state: next.state === itself ? null : next.state }), {}, { preserveState: true, replace: true });
    };
    const any = ' any'; // No category begins with a space, so none can be this.
    const choices: { label: string; name: 'state' | keyof Filters; all: string | null; options: [string, string][] }[] = [
        { label: t('State'), name: 'state', all: null, options: [['open', t('To answer')], ['answered', t('Waiting for the customer')], ['closed', t('Closed')], ['all', t('All tickets')]] },
        { label: t('Handled by'), name: 'who', all: t('Any colleague'), options: [['me', t('My tickets')], ['nobody', t('Not taken yet')]] },
        ...(categories.length > 0 || query.category ? [{ label: t('Category'), name: 'category' as const, all: t('All categories'), options: [...new Set([...categories, ...(query.category ? [query.category] : [])])].map((name): [string, string] => [name, name]) }] : []),
        { label: t('Priority'), name: 'priority', all: t('Any priority'), options: [['1', t('High priority')], ['0', t('Normal priority')], ['-1', t('Low priority')]] },
    ];
    const filtered = search !== '' || Object.values(filters).some((filter) => filter !== null);

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={t('Tickets')} />
            <PageHeader title={t('Tickets')} description={waiting.since === null ? t('Nobody waits for an answer.') : t('To answer: :count. The longest waits for :time.', { count: waiting.count, time: since(waiting.since) })} />
            <div className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2">
                <div className="tickets:max-sm:col-span-2 tickets:sm:w-72"><SearchInput value={search} onSearch={(typed) => visit({ search: typed, state: typed === '' ? 'open' : 'all' })} placeholder={t('Number, subject or customer…')} /></div>
                {choices.map(({ label, name, all, options }) => (
                    <Select key={name} value={query[name] ?? any} onValueChange={(value: string) => visit({ [name]: value === any ? null : value })}>
                        <SelectTrigger className="tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto" aria-label={label}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {all !== null && <SelectItem value={any}>{all}</SelectItem>}
                            {options.map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
                        </SelectContent>
                    </Select>
                ))}
            </div>
            <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
                <Table>
                    <TableHeader className="tickets:bg-muted/60 tickets:max-lg:hidden">
                        <TableRow>
                            <TableHead className="tickets:pl-6">{t('Subject')}</TableHead>
                            <TableHead>{t('Customer')}</TableHead>
                            <TableHead>{t('Handled by')}</TableHead>
                            <TableHead className="tickets:pr-6">{state === 'open' ? t('Waiting time') : t('State')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="tickets:max-lg:block">
                        {tickets.rows.map((ticket) => (
                            <TableRow key={ticket.id} className="ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3">
                                <TableCell className="tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!">
                                    {/* All of the row is the link. */}
                                    <Link href={address(`${url}/${ticket.id}`, filters)} className="tickets:line-clamp-2 tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]">{subject(ticket)}</Link>
                                    <div className="tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]">
                                        <span>#{ticket.id}<span className="tickets:lg:hidden"> · {ticket.customer} · {about(ticket)}</span>{ticket.category && ` · ${ticket.category}`}</span>
                                        <Priority of={ticket.priority} />
                                        <span className="tickets:inline-flex tickets:items-center tickets:gap-1 tickets:lg:hidden">
                                            <UserRound aria-hidden="true" className="tickets:size-3.5 tickets:shrink-0" />
                                            <span className="tickets:sr-only">{t('Handled by')} </span>{ticket.assignee ?? t('Not taken yet')}
                                        </span>
                                    </div>
                                    <div className="tickets:mt-1.5 tickets:text-[0.8125rem] tickets:lg:hidden">
                                        <When ticket={ticket} />
                                    </div>
                                </TableCell>
                                <TableCell className="tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]">{ticket.customer}<div className="tickets:text-[0.8125rem] tickets:text-muted-foreground">{about(ticket)}</div></TableCell>
                                <TableCell className="tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden">{ticket.assignee ?? <span className="tickets:text-muted-foreground">{t('Not taken yet')}</span>}</TableCell>
                                <TableCell className="tickets:pr-6 tickets:max-lg:hidden"><When ticket={ticket} /></TableCell>
                            </TableRow>
                        ))}
                        {tickets.rows.length === 0 && (
                            <TableRow className="tickets:max-lg:block">
                                <TableCell colSpan={4} className="tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8">{filtered ? t('No ticket matches this.') : state === 'open' ? t('Nobody waits for an answer.') : t('No tickets yet.')}</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <Pager list={tickets} />
            </Card>
        </div>
    );
}

/** The current turn and how long it has lasted, including in the default queue. */
function When({ ticket }: { ticket: Ticket }) {
    return (
        <span className="tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-lg:w-full tickets:max-lg:justify-between">
            <Turn state={ticket.state} />
            {ticket.state === 'open'
                ? <span className="tickets:font-medium">{since(ticket.turned)}</span>
                : <span className="tickets:text-muted-foreground">{day(ticket.turned)}</span>}
        </span>
    );
}
