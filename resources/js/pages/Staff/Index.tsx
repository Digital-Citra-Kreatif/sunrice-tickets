import { t } from '@imajiner/admin-sdk';
import {
    Badge, Button, Card, formatDate, Label, NothingMatches, PageHeader, Popover, PopoverContent, PopoverTrigger, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Tabs, TabsList, TabsTrigger, useBreadcrumbs,
} from '@imajiner/admin-sdk/ui';
import { Head, Link, router } from '@inertiajs/react';
import { ListFilter, X } from 'lucide-react';
import { List, type Listing } from '../../list';
import { about, address, Priority, Turn, waits, type Filters, type Ticket } from '../../staff';
import { count, since, subject } from '../../ticket';

interface Props {
    url: string;
    query: Required<Filters> & { search: string; state: Tab };
    tickets: Listing<Ticket>;
    /** How many there are behind each tab, with this search and these filters. */
    counts: Record<Tab, number>;
    /** All that wait, whatever the filters say. `since`: who waits longest. */
    waiting: { count: number; since: string | null };
    categories: string[];
}

type Tab = Ticket['state'] | 'all';

/** Who waits longest is on top. */
export default function StaffIndex({ url, query, tickets, counts, waiting, categories }: Props) {
    useBreadcrumbs([{ label: t('Tickets') }]);
    const { search, state, ...filters } = query;
    const visit = (change: Partial<Props['query']>) => {
        const next = { ...query, ...change };
        // To answer is what the page shows by itself, and all when somebody searches.
        const itself = next.search === '' ? 'open' : 'all';
        router.get(address(url, { ...next, state: next.state === itself ? null : next.state }), {}, { preserveState: true, replace: true });
    };
    const find = (typed: string) => visit({ search: typed, state: typed === '' ? 'open' : 'all' });
    const tabs: [Tab, string][] = [['open', t('To answer')], ['answered', t('Waiting for the customer')], ['closed', t('Closed')], ['all', t('All')]];
    const any = ' any'; // No category begins with a space, so none can be this.
    const choices: { label: string; name: keyof Filters; options: [string, string][] }[] = [
        { label: t('Handled by'), name: 'who', options: [['me', t('My tickets')], ['nobody', t('Not taken yet')]] },
        ...(categories.length > 0 || query.category ? [{ label: t('Category'), name: 'category' as const, options: [...new Set([...categories, ...(query.category ? [query.category] : [])])].map((name): [string, string] => [name, name]) }] : []),
        { label: t('Priority'), name: 'priority', options: [['1', t('High priority')], ['0', t('Normal priority')], ['-1', t('Low priority')]] },
    ];
    const chosen = Object.values(filters).filter((filter) => filter !== null).length;
    const filtered = search !== '' || chosen > 0;
    // The tab stays, unless the search had chosen it.
    const clear = () => visit({ search: '', state: search === '' ? state : 'open', who: null, category: null, priority: null });

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={t('Tickets')} />
            <PageHeader title={t('Tickets')} description={waiting.since === null ? t('Nobody waits for an answer.') : t('To answer: :count. The longest waits for :time.', { count: count(waiting.count), time: since(waiting.since) })} />
            <div className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2">
                <SearchInput value={search} onSearch={find} placeholder={t('Number, subject or customer…')} />
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline"><ListFilter aria-hidden="true" />{t('Filters')}{chosen > 0 && <Badge variant="secondary">{chosen}</Badge>}</Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="tickets:flex tickets:w-80 tickets:flex-col tickets:gap-3">
                        {choices.map(({ label, name, options }) => (
                            <div key={name} className="tickets:flex tickets:flex-col tickets:gap-2">
                                <Label htmlFor={`filter-${name}`}>{label}</Label>
                                <Select value={query[name] ?? any} onValueChange={(value: string) => visit({ [name]: value === any ? null : value })}>
                                    <SelectTrigger id={`filter-${name}`} className="tickets:w-full"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={any}>{t(':filter: all', { filter: label })}</SelectItem>
                                        {options.map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        ))}
                    </PopoverContent>
                </Popover>
                {filtered && <Button variant="ghost" size="sm" onClick={clear}><X aria-hidden="true" />{t('Clear filters')}</Button>}
            </div>
            <Tabs value={state} onValueChange={(value: string) => visit({ state: value as Tab })}>
                <TabsList className="tickets:flex-wrap tickets:justify-start tickets:data-[orientation=horizontal]:h-auto">
                    {tabs.map(([tab, label]) => <TabsTrigger key={tab} value={tab} className="tickets:h-8">{label} <span className="tickets:text-muted-foreground">{count(counts[tab])}</span></TabsTrigger>)}
                </TabsList>
            </Tabs>
            <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
                <List list={tickets} empty={filtered ? <NothingMatches onClear={clear} /> : state === 'open' ? t('Nobody waits for an answer.') : counts.all > 0 ? t('No tickets here.') : t('No tickets yet.')} columns={[
                    {
                        label: t('Subject'), cell: (ticket) => (
                            <>
                                <Link href={address(`${url}/${ticket.id}`, filters)} className="tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:hover:underline">{subject(ticket)}</Link>
                                <div className="tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground">#{ticket.id}<Priority of={ticket.priority} /></div>
                            </>
                        ),
                    },
                    { label: t('Customer'), cell: (ticket) => <>{ticket.customer}<div className="tickets:text-[0.8125rem] tickets:text-muted-foreground">{about(ticket)}</div></> },
                    ...(categories.length > 0 || tickets.rows.some(({ category }) => category !== null) ? [{ label: t('Category'), cell: (ticket: Ticket) => ticket.category ?? '—' }] : []),
                    { label: t('Handled by'), cell: (ticket) => ticket.assignee ?? <span className="tickets:text-muted-foreground">{t('Not taken yet')}</span> },
                    { label: state === 'open' ? t('Waiting time') : t('State'), cell: (ticket) => <When ticket={ticket} queue={state === 'open'} /> },
                ]} />
            </Card>
        </div>
    );
}

/** Whose turn it is, and since when. The queue is only of those that wait, so there the time says it all. */
function When({ ticket, queue }: { ticket: Ticket; queue: boolean }) {
    if (queue) return since(ticket.turned);

    return (
        <div className="tickets:flex tickets:flex-col tickets:items-start tickets:gap-1 tickets:max-lg:items-end">
            <Turn state={ticket.state} />
            <span className="tickets:text-[0.8125rem] tickets:text-muted-foreground">{ticket.state === 'open' ? waits(ticket) : formatDate(ticket.turned)}</span>
        </div>
    );
}
