import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardFooter, PageHeader, Textarea, useBreadcrumbs } from '@imajiner/admin-sdk/ui';
import { Head, Link, useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { Field, OnlyLooking } from '../../form';
import { State, subject, time, type Ticket } from '../../ticket';

interface Message { side: 'customer' | 'staff'; name: string; /** Null once it was removed. */ body: string | null; at: string }

interface Props { url: string; ticket: Ticket & { takesReplies: boolean }; messages: Message[]; limits: { body: number }; impersonating: boolean }

export default function HelpShow({ url, ticket, messages, limits, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Help'), href: url }, { label: `#${ticket.id}` }]);
    const closing = useForm({});

    return (
        <div className="tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6">
            <Head title={`#${ticket.id} ${subject(ticket)}`} />
            <PageHeader title={<span className="tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]">{subject(ticket)}</span>} description={<span className="tickets:flex tickets:items-center tickets:gap-2">#{ticket.id} <State state={ticket.state} /></span>}
                actions={ticket.state !== 'closed' && (
                    <Button variant="outline" disabled={closing.processing || impersonating} onClick={() => closing.post(`${url}/${ticket.id}/close`, { preserveScroll: true })}><Check aria-hidden="true" />{t('Mark as done')}</Button>
                )} />
            {impersonating && <OnlyLooking />}
            <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
                <ol className="tickets:divide-y tickets:divide-border">
                    {messages.map((message, index) => (
                        <li key={index} className={`tickets:px-4 tickets:py-4 tickets:sm:px-6 ${message.side === 'staff' ? 'tickets:bg-muted/60' : ''}`}>
                            <div className="tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:text-sm">
                                <span className="tickets:font-medium tickets:[overflow-wrap:anywhere]">{message.name}</span>
                                <time dateTime={message.at} className="tickets:text-[0.8125rem] tickets:text-muted-foreground">{time(message.at)}</time>
                            </div>
                            {/* Text, whatever is typed: an address in it is no link. */}
                            {message.body === null
                                ? <p className="tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic">{t('Removed')}</p>
                                : <p dir="auto" className="tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]">{message.body}</p>}
                        </li>
                    ))}
                </ol>
            </Card>
            {ticket.takesReplies
                ? <Reply url={`${url}/${ticket.id}/reply`} closed={ticket.state === 'closed'} most={limits.body} disabled={impersonating} />
                : (
                    <div className="tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground">
                        <p>{t('This ticket was closed a while ago. Do you still need help?')}</p>
                        <Button variant="outline" asChild><Link href={`${url}/new`}>{t('Open a new ticket')}</Link></Button>
                    </div>
                )}
        </div>
    );
}

function Reply({ url, closed, most, disabled }: { url: string; closed: boolean; most: number; disabled: boolean }) {
    const form = useForm({ body: '' });
    const send = (event: FormEvent) => {
        event.preventDefault();
        form.post(url, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={send}>
            <Card>
                <CardContent>
                    <Field id="body" label={t('Your reply')} error={form.errors.body} help={closed && t('This ticket is closed. Your reply opens it again.')}>
                        <Textarea id="body" required rows={5} maxLength={most} value={form.data.body} aria-invalid={form.errors.body !== undefined} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => form.setData('body', e.target.value)} />
                    </Field>
                </CardContent>
                <CardFooter><Button type="submit" className="tickets:max-sm:w-full" disabled={form.processing || disabled}>{t('Send reply')}</Button></CardFooter>
            </Card>
        </form>
    );
}
