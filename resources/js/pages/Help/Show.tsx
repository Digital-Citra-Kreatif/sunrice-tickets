import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardFooter, PageHeader, Textarea, useBreadcrumbs, useConfirm, useUnsavedChanges } from '@imajiner/admin-sdk/ui';
import { Head, Link, useForm, type InertiaFormProps } from '@inertiajs/react';
import { CircleCheck, Send } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { Conversation, type Message } from '../../conversation';
import { Files, problem, type FileLimits } from '../../files';
import { Field, OnlyLooking, showRefused } from '../../form';
import { State, Details, subject, type Ticket } from '../../ticket';

interface Props { details?: { label: string; text: string }[]; url: string; ticket: Ticket & { takesReplies: boolean }; messages: Message[]; older: number | null; limits: { body: number; files: FileLimits | null }; impersonating: boolean }

export default function HelpShow({ url, ticket, details, messages, older, limits, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Help'), href: url }, { label: `#${ticket.id}` }]);
    const closing = useForm({});
    const reply = useForm<Typed>({ body: '', files: [] });
    const [confirm, confirmDialog] = useConfirm();
    const close = () => closing.post(`${url}/${ticket.id}/close`, { preserveScroll: true });
    // The box for a reply can go away with it, and what is typed in it too.
    const finish = () => (reply.isDirty ? confirm(t('Your reply isn\'t sent yet. Mark this ticket as done without sending it?'), close, { label: t('Mark as done') }) : close());

    return (
        <div className="tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6">
            {confirmDialog}
            <Head title={`#${ticket.id} ${subject(ticket)}`} />
            <PageHeader title={<span className="tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]">{subject(ticket)}</span>} back={{ href: url, label: t('Back to :resource', { resource: t('Help').toLowerCase() }) }}
                description={<span className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2">#{ticket.id} <State state={ticket.state} /></span>}
                actions={ticket.state !== 'closed' && (
                    <Button variant="outline" disabled={closing.processing || impersonating} onClick={finish}><CircleCheck aria-hidden="true" />{t('Mark as done')}</Button>
                )} />
            <Details items={details} />
            {impersonating && <OnlyLooking />}
            <Conversation messages={messages} older={older} files={`${url}/${ticket.id}/files`} />
            {ticket.takesReplies
                ? <Reply form={reply} url={`${url}/${ticket.id}/reply`} closed={ticket.state === 'closed'} limits={limits} disabled={impersonating} />
                : (
                    <div className="tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground">
                        <p>{t('This ticket is closed. Do you still need help?')}</p>
                        <Button asChild><Link href={`${url}/new`}>{t('Open a new ticket')}</Link></Button>
                    </div>
                )}
        </div>
    );
}

interface Typed { body: string; files: File[] }

function Reply({ form, url, closed, limits, disabled }: { form: InertiaFormProps<Typed>; url: string; closed: boolean; limits: Props['limits']; disabled: boolean }) {
    useUnsavedChanges(form.isDirty);
    const send = (event: FormEvent) => {
        event.preventDefault();
        form.post(url, { preserveScroll: true, onError: showRefused, onSuccess: () => form.reset() });
    };

    return (
        <form noValidate onSubmit={send}>
            <Card>
                <CardContent className="tickets:grid tickets:gap-5">
                    <Field id="body" label={t('Your reply')} required error={form.errors.body} help={closed && t('This ticket is closed. Your reply opens it again.')}>
                        {(control) => <Textarea {...control} rows={5} maxLength={limits.body} value={form.data.body} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => form.setData('body', e.target.value)} />}
                    </Field>
                    <Files form={form} limits={limits.files} />
                </CardContent>
                <CardFooter><Button type="submit" className="tickets:max-sm:w-full" disabled={form.processing || disabled || problem(form.data.files, limits.files) !== undefined}><Send aria-hidden="true" />{t('Send reply')}</Button></CardFooter>
            </Card>
        </form>
    );
}
