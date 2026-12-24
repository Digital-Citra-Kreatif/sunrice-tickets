import { t } from '@imajiner/admin-sdk';
import { Button, Card, PageHeader, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { day, State, subject, type Ticket } from '../../ticket';

interface Props {
    /** Where the pages are: an app can put them elsewhere. */
    url: string;
    tickets: { rows: Ticket[]; total: number; page: number; pages: number; previous: string | null; next: string | null };
}

/** A table, and below 1024px rows with two lines. */
export default function HelpIndex({ url, tickets }: Props) {
    useBreadcrumbs([{ label: t('Help') }]);

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={t('Help')} />
            <PageHeader title={t('Help')} description={t('Ask us anything. You read our answers here.')}
                primary={<Button asChild><Link href={`${url}/new`}><Plus aria-hidden="true" />{t('New ticket')}</Link></Button>} />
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
                            <TableRow key={ticket.id} className="tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3">
                                <TableCell className="tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden">#{ticket.id}</TableCell>
                                <TableCell className="tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!">
                                    {/* All of the row is the link. */}
                                    <Link href={`${url}/${ticket.id}`} className="tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2">{subject(ticket)}</Link>
                                    <div className="tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden">
                                        <span>#{ticket.id} · {day(ticket.turned)}</span>
                                        <State state={ticket.state} />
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
                {tickets.pages > 1 && (
                    <div className="tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6">
                        <span>{t(':count in total', { count: tickets.total })}</span>
                        <div className="tickets:flex tickets:items-center tickets:gap-2">
                            <span>{t('Page :page of :pages', { page: tickets.page, pages: tickets.pages })}</span>
                            <Turn href={tickets.previous} label={t('Previous page')}><ChevronLeft /></Turn>
                            <Turn href={tickets.next} label={t('Next page')}><ChevronRight /></Turn>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}

function Turn({ href, label, children }: { href: string | null; label: string; children: ReactNode }) {
    return href === null
        ? <Button variant="outline" size="icon" className="tickets:size-8" disabled aria-label={label}>{children}</Button>
        : <Button variant="outline" size="icon" className="tickets:size-8" asChild><Link href={href} aria-label={label}>{children}</Link></Button>;
}
