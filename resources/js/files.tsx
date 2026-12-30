import { t } from '@imajiner/admin-sdk';
import { Button } from '@imajiner/admin-sdk/ui';
import { FileText, Paperclip, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** What the server takes (PHP: TicketFiles::limits()). `total`: of all together, when PHP has a limit. */
export interface FileLimits { count: number; kilobytes: number; total: number | null }

/** The part of useForm() that is needed here. */
interface Form { data: { files: File[] }; setData: (name: 'files', files: File[]) => void; errors: object; clearErrors(...fields: string[]): void; processing: boolean; progress: { percentage?: number } | null }

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const megabytes = (kilobytes: number) => Math.max(0.1, Math.round(kilobytes / 102.4) / 10).toLocaleString(document.documentElement.lang || 'en');
/** Which one it is about, when there are more. */
const about = (file: File | undefined, files: File[], why: string) => (file && files.length > 1 ? `${file.name}: ${why}` : why);

/** Why these can't be sent. The server says the same: this only says it before a long upload. */
export function problem(files: File[], limits: FileLimits | null): string | undefined {
    if (files.length === 0) return undefined;
    if (limits === null) return t('You can\'t send files now. Send your message without them.');
    if (files.length > limits.count) return t('Send :count files at most.', { count: limits.count });
    const other = files.find(({ type }) => type !== '' && !TYPES.includes(type));
    if (other) return about(other, files, t('Choose a JPG, PNG, WebP or PDF.'));
    const large = files.find(({ size }) => size / 1024 > limits.kilobytes);
    if (large) return about(large, files, t('This file is too large. It can have :size MB at most.', { size: megabytes(limits.kilobytes) }));
    // With room for the texts beside them.
    if (limits.total !== null && files.reduce((sum, { size }) => sum + size / 1024, 100) > limits.total) return t('These files are too large together. Send them in more than one message.');

    return undefined;
}

export function Files({ form, limits }: { form: Form; limits: FileLimits | null }) {
    const input = useRef<HTMLInputElement>(null);
    const place = useRef<HTMLDivElement>(null);
    const { files } = form.data;
    // Switched off while somebody was writing: what they chose can still be taken out.
    if (limits === null && files.length === 0) return null;
    const refused = Object.entries(form.errors as Record<string, string>).filter(([field]) => field.startsWith('files'));
    const now = problem(files, limits);
    const wrong = now !== undefined || refused.length > 0;
    const set = (chosen: File[]) => {
        if (refused.length > 0) form.clearErrors(...refused.map(([field]) => field)); // Without a name it would clear those of the texts too.
        form.setData('files', chosen);
    };

    // The button that takes a file out goes with it: the keyboard goes on from here.
    return (
        <div ref={place} tabIndex={-1} className="tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none">
            {files.length > 0 && (
                <ul className="tickets:grid tickets:gap-2">
                    {files.map((file, at) => (
                        <li key={`${file.name}-${file.lastModified}-${at}`} className="tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm">
                            <Preview file={file} />
                            <span className="tickets:min-w-0 tickets:flex-1 tickets:truncate">{file.name}</span>
                            <span className="tickets:shrink-0 tickets:text-muted-foreground">{t(':size MB', { size: megabytes(file.size / 1024) })}</span>
                            <Button type="button" variant="ghost" size="icon" className="tickets:size-8 tickets:shrink-0" disabled={form.processing} aria-label={t('Take out :name', { name: file.name })} onClick={() => { set(files.filter((_, other) => other !== at)); place.current?.focus(); }}><X aria-hidden="true" /></Button>
                        </li>
                    ))}
                </ul>
            )}
            {wrong && (
                <div id="files-error" role="alert" className="tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]">
                    {now ?? refused.map(([field, why]) => <p key={field}>{about(files[Number(field.split('.')[1])], files, why)}</p>)}
                </div>
            )}
            {limits !== null && <div className="tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground">
                <input ref={input} type="file" multiple accept={TYPES.join(',')} hidden onChange={({ target }) => { set([...files, ...(target.files ?? [])]); target.value = ''; }} />
                <Button type="button" variant="outline" size="sm" disabled={form.processing || files.length >= limits.count} aria-describedby={wrong ? 'files-help files-error' : 'files-help'} onClick={() => input.current?.click()}><Paperclip aria-hidden="true" />{t('Attach files')}</Button>
                <span id="files-help">{form.processing && files.length > 0 ? t('Sending: :percent%', { percent: Math.round(form.progress?.percentage ?? 0) }) : t('JPG, PNG, WebP or PDF, :size MB at most.', { size: megabytes(limits.kilobytes) })}</span>
            </div>}
        </div>
    );
}

function Preview({ file }: { file: File }) {
    const [picture, setPicture] = useState<string | null>(null);
    useEffect(() => {
        const shown = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
        setPicture(shown);
        return () => { if (shown) URL.revokeObjectURL(shown); };
    }, [file]);

    return picture
        ? <img src={picture} alt="" onError={() => setPicture(null)} className="tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" />
        : <span className="tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center"><FileText aria-hidden="true" className="tickets:size-5 tickets:text-muted-foreground" /></span>;
}
