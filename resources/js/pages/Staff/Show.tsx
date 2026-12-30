import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle, formatDate, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea, useBreadcrumbs, useUnsavedChanges } from '@imajiner/admin-sdk/ui';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowRight, CircleCheck, LockKeyhole } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Conversation, type Message } from '../../conversation';
import { Files, problem, type FileLimits } from '../../files';
import { Field, OnlyLooking, showRefused, Warning } from '../../form';
import { about, address, Priority, Turn, waits, type Filters, type Ticket } from '../../staff';
import { Details, subject } from '../../ticket';

interface Person { name: string; email: string; since: string | null; /** Their page, for who may open it. */ url: string | null }
type Said = Message & { id: number };

interface Props {
    details?: { label: string; text: string }[];
    url: string;
    filters: Filters;
    ticket: Ticket & { assigneeId: number | null };
    messages: Said[];
    older: number | null;
    /** Null: the account is gone. */
    customer: Person | null;
    workspace: { name: string; url: string | null } | null;
    /** Of the workspace, when that is somebody else. */
    owner: Person | null;
    plan: string | null;
    /** Who gets to read an answer. */
    readers: string[];
    others: Ticket[];
    next: number | null;
    colleagues: { id: number; name: string; you: boolean }[];
    categories: string[];
    limits: { body: number; files: FileLimits | null };
    /** Who opened it is gone, and the texts with them. */
    removed: boolean;
    may: { answer: boolean };
    impersonating: boolean;
}

const latest = (messages: Said[]) => messages.at(-1)?.id ?? 0;

/** By ticket: what was typed for one customer is never still there with the next one. */
export default function StaffShow(props: Props) {
    return <Desk key={props.ticket.id} {...props} />;
}

function Desk({ url, filters, ticket, details, messages, older, customer, workspace, owner, plan, readers, others, next, colleagues, categories, limits, removed, may, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Tickets'), href: address(url, filters) }, { label: `#${ticket.id}` }]);
    const at = (page: string) => address(`${url}/${ticket.id}${page}`, filters);
    // What was there when they began to read. What came later is marked, and has to be shown once before an answer goes out.
    const [read, setRead] = useState(latest(messages));
    const [warned, setWarned] = useState(false);
    const seen = warned ? latest(messages) : read;
    const [unsaved, setUnsaved] = useState(false);
    const answer = useForm<{ body: string; files: File[] }>({ body: '', files: [] });
    const note = useForm({ note: '' });
    const closing = useForm({});
    const problems = { ...answer.errors, ...closing.errors } as Record<string, string | undefined>;
    const disabled = !may.answer || impersonating;
    const unready = answer.processing || disabled || problem(answer.data.files, limits.files) !== undefined;
    useUnsavedChanges(answer.data.body.trim() !== '' || answer.data.files.length > 0 || note.data.note.trim() !== '');

    const refused = (errors: Record<string, string>) => {
        setWarned(errors.seen !== undefined);
        showRefused();
    };
    const caughtUp = (page: { props: object }) => {
        const { messages } = page.props as Partial<Props>;
        if (messages === undefined) return; // It went on to the list.
        setRead(latest(messages));
        setWarned(false);
    };
    const send = (goOn: boolean) => {
        if (note.data.note.trim() !== '') {
            return setUnsaved(true);
        }
        closing.clearErrors();
        answer.transform((data) => ({ ...data, seen, next: goOn }));
        answer.post(at('/answer'), { preserveScroll: !goOn, onError: refused, onSuccess: (page) => { answer.reset(); caughtUp(page); } });
    };
    const keep = (event: FormEvent) => {
        event.preventDefault();
        answer.clearErrors('body');
        note.post(at('/note'), {
            preserveScroll: true,
            onError: showRefused,
            onSuccess: (page) => {
                note.reset();
                setUnsaved(false);
                // Only when nothing else came in with it.
                if ((page.props as unknown as Props).messages.filter((message) => message.id > read).length === 1) caughtUp(page);
            },
        });
    };
    const close = () => {
        answer.clearErrors();
        closing.transform(() => ({ seen }));
        closing.post(at('/close'), { preserveScroll: true, onError: refused, onSuccess: caughtUp });
    };

    return (
        <div className="tickets:flex tickets:flex-col tickets:gap-6">
            <Head title={`#${ticket.id} ${subject(ticket)}`} />
            <PageHeader title={<span className="tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]">{subject(ticket)}</span>} back={{ href: address(url, filters), label: t('Back to :resource', { resource: t('Tickets').toLowerCase() }) }}
                description={(
                    <span className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2">
                        #{ticket.id} <Turn state={ticket.state} /><Priority of={ticket.priority} />{ticket.state === 'open' && waits(ticket)}
                    </span>
                )}
                actions={(
                    <>
                        {may.answer && ticket.state !== 'closed' && <Button variant="outline" disabled={closing.processing || disabled} onClick={close}><CircleCheck aria-hidden="true" />{t('Mark as done')}</Button>}
                        {next !== null && <Button variant="outline" asChild><Link href={address(`${url}/${next}`, filters)}>{t('Next ticket')}<ArrowRight aria-hidden="true" /></Link></Button>}
                    </>
                )} />
            <Details items={details} />
            {impersonating && <OnlyLooking />}
            <div className="tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6">
                    <Conversation messages={messages} older={older} files={`${url}/${ticket.id}/files`} isNew={({ id = 0 }) => id > read} />
                    {problems.seen && <Warning alert>{problems.seen}</Warning>}
                    {removed && <Warning>{t('What was in this ticket is removed, so nothing can be added.')}</Warning>}
                    {!removed && readers.length === 0 && <Warning>{t('Nobody of the customer\'s side can read this ticket any more, so it can\'t be answered.')}</Warning>}
                    {may.answer && !removed && readers.length > 0 && (
                        <form noValidate onSubmit={(event) => { event.preventDefault(); send(next !== null); }}>
                            <Card>
                                <CardContent className="tickets:grid tickets:gap-5">
                                    <Field id="body" label={t('Answer to the customer')} required error={answer.errors.body} help={t('Can be read by: :names', { names: readers.join(', ') })}>
                                        {(control) => <Textarea {...control} rows={6} maxLength={limits.body} value={answer.data.body} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => answer.setData('body', e.target.value)} />}
                                    </Field>
                                    <Files form={answer} limits={limits.files} />
                                </CardContent>
                                <CardFooter className="tickets:flex-wrap tickets:gap-2">
                                    {next !== null && <Button type="submit" className="tickets:max-sm:w-full" disabled={unready}>{t('Send, then the next one')}<ArrowRight aria-hidden="true" /></Button>}
                                    <Button type={next === null ? 'submit' : 'button'} variant={next === null ? 'default' : 'outline'} className="tickets:max-sm:w-full" disabled={unready} onClick={next === null ? undefined : () => send(false)}>{t('Send answer')}</Button>
                                </CardFooter>
                            </Card>
                        </form>
                    )}
                    {may.answer && !removed && (
                        <form noValidate onSubmit={keep}>
                            {/* It has the colour of the notes above, so nobody takes it for the answer. */}
                            <Card className="tickets:border-amber-500/40 tickets:bg-amber-500/10">
                                <CardContent>
                                    <Field id="note" label={<><LockKeyhole aria-hidden="true" className="tickets:size-3.5" />{t('Internal note')}</>} required error={note.errors.note ?? (unsaved ? t('This note isn\'t saved yet. Save or empty it, and then send your answer.') : undefined)} help={t('Only for your colleagues. Customers never see it.')}>
                                        {(control) => <Textarea {...control} rows={2} maxLength={limits.body} className="tickets:bg-card" value={note.data.note} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => { note.setData('note', e.target.value); setUnsaved(false); }} />}
                                    </Field>
                                </CardContent>
                                <CardFooter><Button type="submit" variant="outline" className="tickets:max-sm:w-full" disabled={note.processing || disabled}><LockKeyhole aria-hidden="true" />{t('Save note')}</Button></CardFooter>
                            </Card>
                        </form>
                    )}
                </div>

                <div className="tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1">
                    <Arrange {...{ ticket, colleagues, categories, disabled }} url={at('')} />
                    <Card>
                        <CardHeader><CardTitle>{t('Customer')}</CardTitle></CardHeader>
                        <CardContent>
                            <dl className="tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]">
                                <Fact label={t('Opened by')}>{customer === null ? ticket.customer : <Who {...customer} />}{customer?.since && <div className="tickets:text-muted-foreground">{t('Account since :day', { day: formatDate(customer.since) })}</div>}</Fact>
                                <Fact label={t('Is about')}>{workspace?.url ? <To href={workspace.url}>{workspace.name}</To> : about(ticket)}</Fact>
                                {owner !== null && <Fact label={t('Owner')}><Who {...owner} /></Fact>}
                                <Fact label={t('Plan')}>{plan ?? t('No plan')}</Fact>
                            </dl>
                        </CardContent>
                    </Card>
                    {others.length > 0 && (
                        <Card>
                            <CardHeader><CardTitle>{t('Other tickets')}</CardTitle></CardHeader>
                            <CardContent>
                                <ul className="tickets:grid tickets:gap-4 tickets:text-sm">
                                    {others.map((other) => (
                                        <li key={other.id} className="tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]">
                                            <To href={`${url}/${other.id}`}>{subject(other)}</To>
                                            <span className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground"><Turn state={other.state} />{formatDate(other.turned)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}

/** What staff keep for themselves, saved as it is chosen. */
function Arrange({ url, ticket, colleagues, categories, disabled }: { url: string; ticket: Props['ticket']; colleagues: Props['colleagues']; categories: string[]; disabled: boolean }) {
    const [busy, setBusy] = useState(false);
    const none = ' none'; // No category begins with a space, so none can be this.
    const save = (name: string, value: string | null) => router.patch(url, { [name]: value }, { preserveScroll: true, preserveState: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) });
    const choices: { id: string; label: string; value: string; options: [string, string][] }[] = [
        { id: 'assignee_id', label: t('Handled by'), value: ticket.assigneeId?.toString() ?? none, options: [[none, t('Not taken yet')], ...[...colleagues].sort((a, b) => Number(b.you) - Number(a.you)).map(({ id, name, you }): [string, string] => [id.toString(), you ? `${name} (${t('you')})` : name])] },
        { id: 'priority', label: t('Priority'), value: ticket.priority.toString(), options: [['1', t('High priority')], ['0', t('Normal priority')], ['-1', t('Low priority')]] },
        ...(categories.length > 0 ? [{ id: 'category', label: t('Category'), value: ticket.category ?? none, options: [[none, t('Without a category')], ...categories.map((name): [string, string] => [name, name])] as [string, string][] }] : []),
    ];

    return (
        <Card>
            <CardContent className="tickets:grid tickets:gap-5">
                {choices.map(({ id, label, value, options }) => (
                    <Field key={id} id={id} label={label}>
                        {(control) => <Select value={value} disabled={disabled || busy} onValueChange={(chosen: string) => save(id, chosen === none ? null : chosen)}>
                            <SelectTrigger {...control} className="tickets:w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>{options.map(([option, text]) => <SelectItem key={option} value={option}>{text}</SelectItem>)}</SelectContent>
                        </Select>}
                    </Field>
                ))}
            </CardContent>
        </Card>
    );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
    return <div className="tickets:min-w-0"><dt className="tickets:text-muted-foreground">{label}</dt><dd className="tickets:mt-0.5">{children}</dd></div>;
}

function Who({ name, email, url }: Person) {
    return <>{url ? <To href={url}>{name}</To> : <span className="tickets:font-medium">{name}</span>}<div className="tickets:text-muted-foreground">{email}</div></>;
}

function To({ href, children }: { href: string; children: ReactNode }) {
    return <Link href={href} className="tickets:font-medium tickets:underline-offset-4 tickets:hover:underline">{children}</Link>;
}
