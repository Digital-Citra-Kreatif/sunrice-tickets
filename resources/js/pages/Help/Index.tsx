import { t } from '@imajiner/admin-sdk';
import { Button, Card, formatDate, PageHeader, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { List, type Listing } from '../../list';
import { State, subject, type Ticket } from '../../ticket';

interface Props {
    /** Where the pages are: an app can put them elsewhere. */
    url: string;
    tickets: Listing<Ticket>;
}

export default function HelpIndex({ url, tickets }: Props) {
    useBreadcrumbs([{ label: t('Help') }]);

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={t('Help')} />
            <PageHeader title={t('Help')} description={t('Ask us anything. You read our answers here.')}
                primary={<Button asChild><Link href={`${url}/new`}><Plus aria-hidden="true" />{t('New ticket')}</Link></Button>} />
            <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
                <List list={tickets} empty={t('No tickets yet.')} columns={[
                    {
                        label: t('Subject'), cell: (ticket) => (
                            <>
                                <Link href={`${url}/${ticket.id}`} className="tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:hover:underline">{subject(ticket)}</Link>
                                <div className="tickets:text-[0.8125rem] tickets:text-muted-foreground">#{ticket.id}</div>
                            </>
                        ),
                    },
                    { label: t('State'), cell: (ticket) => <State state={ticket.state} /> },
                    { label: t('Since'), cell: (ticket) => formatDate(ticket.turned) },
                ]} />
            </Card>
        </div>
    );
}
