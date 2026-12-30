import { t } from '@imajiner/admin-sdk';
import { Button, Card, CardContent, CardFooter, Input, PageHeader, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea, useBreadcrumbs, useUnsavedChanges } from '@imajiner/admin-sdk/ui';
import { Head, useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Files, problem, type FileLimits } from '../../files';
import { Field, OnlyLooking, showRefused } from '../../form';

interface Props {
    url: string;
    /** `reader` is the owner, who reads it too. Null when that is who writes. */
    workspaces: { id: number; name: string; reader: string | null }[];
    categories: string[];
    fields?: Record<string, { name: string; label: string; options: { value: string; label: string }[] }[]>;
    /** What staff say above the form. */
    intro: string;
    limits: { subject: number; body: number; files: FileLimits | null };
    impersonating: boolean;
}

/** In the list beside the ids of workspaces. For the server it is null. */
const ACCOUNT = 'account';

export default function HelpNew({ url, workspaces, fields, categories, intro, limits, impersonating }: Props) {
    useBreadcrumbs([{ label: t('Help'), href: url }, { label: t('New ticket') }]);
    // Who has a workspace chooses, since that says who can read it. Until then it is undefined, and not sent.
    const form = useForm<{ workspace_id?: string | null; fields: Record<string, string>; category: string; subject: string; body: string; files: File[] }>({ workspace_id: workspaces.length === 0 ? null : undefined, fields: {}, category: '', subject: '', body: '', files: [] });
    useUnsavedChanges(form.isDirty);
    const about = form.data.workspace_id;
    const workspace = workspaces.find(({ id }) => String(id) === about);
    const choices = about === undefined ? [] : fields?.[about ?? ACCOUNT] ?? [];
    const send = (event: FormEvent) => {
        event.preventDefault();
        // With files everything is sent as text, and what isn't chosen yet would arrive as "my account".
        form.transform(({ workspace_id, ...data }) => (workspace_id === undefined ? data : { ...data, workspace_id }));
        form.post(url, {
            preserveScroll: 'errors',
            onError(errors) {
                // The last option may have gone away, leaving no selector to clear.
                const kept = { ...form.data.fields };
                for (const name in kept) {
                    if (errors[`fields.${name}`]) delete kept[name];
                }
                form.setData('fields', kept);
                showRefused();
            },
        });
    };

    return (
        <div className="tickets:flex tickets:max-w-5xl tickets:flex-col tickets:gap-6">
            <Head title={t('New ticket')} />
            <PageHeader title={t('New ticket')} back={{ href: url, label: t('Back to :resource', { resource: t('Help').toLowerCase() }) }} />
            {impersonating && <OnlyLooking />}
            {intro !== '' && <p className="tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]">{intro}</p>}
            <form noValidate onSubmit={send}>
                <Card>
                    <CardContent className="tickets:grid tickets:gap-5">
                        {workspaces.length > 0 && (
                            <Field id="workspace" label={t('What is it about?')} required error={form.errors.workspace_id} help={reader()}>
                                {(control) => <Select value={about === null ? ACCOUNT : about ?? ''} onValueChange={(value: string) => {
                                    form.setData({ ...form.data, workspace_id: value === ACCOUNT ? null : value, fields: {} });
                                    form.clearErrors('workspace_id', 'fields', ...Object.keys(form.data.fields).map(name => `fields.${name}` as const));
                                }}>
                                    <SelectTrigger {...control} className="tickets:w-full"><SelectValue placeholder={t('Choose…')} /></SelectTrigger>
                                    <SelectContent>
                                        {workspaces.map(({ id, name }) => <SelectItem key={id} value={String(id)}>{name}</SelectItem>)}
                                        <SelectItem value={ACCOUNT}>{t('My account')}</SelectItem>
                                    </SelectContent>
                                </Select>}
                            </Field>
                        )}
                        {Object.entries(form.errors).map(([key, error]) => key.startsWith('fields.') && !choices.some(field => key === `fields.${field.name}`) && (
                            <p key={key} role="alert" className="tickets:text-sm tickets:text-destructive">{error}</p>
                        ))}
                        {choices.map(({ name, label, options }) => (
                            <Field key={name} id={`field-${name}`} label={label} error={form.errors[`fields.${name}`]}>
                                {(control) => <Select value={form.data.fields[name] ? `key-${form.data.fields[name]}` : 'none'} onValueChange={(value: string) => {
                                    form.setData('fields', { ...form.data.fields, [name]: value === 'none' ? '' : value.slice(4) });
                                    form.clearErrors(`fields.${name}`);
                                }}>
                                    <SelectTrigger {...control} className="tickets:w-full"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">{t('No selection')}</SelectItem>
                                        {options.map(option => <SelectItem key={option.value} value={`key-${option.value}`}>{option.label}</SelectItem>)}
                                    </SelectContent>
                                </Select>}
                            </Field>
                        ))}
                        {categories.length > 0 && (
                            <Field id="category" label={t('Category')} required error={form.errors.category}>
                                {(control) => <Select value={form.data.category} onValueChange={(value: string) => form.setData('category', value)}>
                                    <SelectTrigger {...control} className="tickets:w-full"><SelectValue placeholder={t('Choose…')} /></SelectTrigger>
                                    <SelectContent>{categories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent>
                                </Select>}
                            </Field>
                        )}
                        <Field id="subject" label={t('Subject')} required error={form.errors.subject}>
                            {(control) => <Input {...control} maxLength={limits.subject} autoComplete="off" value={form.data.subject} onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('subject', e.target.value)} />}
                        </Field>
                        <Field id="body" label={t('Your message')} required error={form.errors.body} help={t('Tell us what you did, and what you expected to happen.')}>
                            {(control) => <Textarea {...control} rows={8} maxLength={limits.body} value={form.data.body} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => form.setData('body', e.target.value)} />}
                        </Field>
                        <Files form={form} limits={limits.files} />
                    </CardContent>
                    <CardFooter><Button type="submit" className="tickets:max-sm:w-full" disabled={form.processing || impersonating || problem(form.data.files, limits.files) !== undefined}>{t('Send ticket')}</Button></CardFooter>
                </Card>
            </form>
        </div>
    );

    function reader(): string | undefined {
        if (about === undefined) return undefined;

        return workspace?.reader ? t(':name, the owner of :workspace, can read this too.', { name: workspace.reader, workspace: workspace.name }) : t('Nobody else in your workspaces can read this.');
    }
}
