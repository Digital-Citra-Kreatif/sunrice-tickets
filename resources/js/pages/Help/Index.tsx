import { t } from '@imajiner/admin-sdk';
import { Button, Card, PageHeader, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Pager, type Listing } from '../../list';
import { day, State, subject, type Ticket } from '../../ticket';

interface Props {
    /** Where the pages are: an app can put them elsewhere. */
    url: string;
    tickets: Listing<Ticket>;
}

/** A table, and below 1024px rows with two lines. */
export default function HelpIndex({ url, tickets }: Props) {
    useBreadcrumbs([{ label: t('Help') }]);

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={t('Help')} />
            <PageHeader title={t('Help')} description={t('Ask us anything. You read our answers here.')}
                primary={<Button className="ticket-action" asChild><Link href={`${url}/new`}><Plus aria-hidden="true" />{t('New ticket')}</Link></Button>} />
            <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
                <Table>
                    <TableHeader className="tickets:bg-muted/60 tickets:max-lg:hidden">
                        <TableRow>
                            <TableHead className="tickets:w-24 tickets:pl-6">{t('Number')}</TableHead>
                            <TableHead>{t('Subject')}</TableHead>
                            <TableHead>{t('State')}</TableHead>
                            <TableHead className="tickets:pr-6">{t('Since')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="tickets:max-lg:block">
                        {tickets.rows.map((ticket) => (
                            <TableRow key={ticket.id} className="ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3">
                                <TableCell className="tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden">#{ticket.id}</TableCell>
                                <TableCell className="tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!">
                                    {/* All of the row is the link. */}
                                    <Link href={`${url}/${ticket.id}`} className="tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2">
                                        <span className="tickets:mr-2 tickets:font-normal tickets:text-muted-foreground tickets:lg:hidden">#{ticket.id}</span>{subject(ticket)}
                                    </Link>
                                    <div className="tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden">
                                        <State state={ticket.state} />
                                        <span>{day(ticket.turned)}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="tickets:max-lg:hidden"><State state={ticket.state} /></TableCell>
                                <TableCell className="tickets:pr-6 tickets:max-lg:hidden">{day(ticket.turned)}</TableCell>
                            </TableRow>
                        ))}
                        {tickets.rows.length === 0 && (
                            <TableRow className="tickets:max-lg:block">
                                <TableCell colSpan={4} className="tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8">{t('No tickets yet.')}</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <Pager list={tickets} />
            </Card>
        </div>
    );
}
