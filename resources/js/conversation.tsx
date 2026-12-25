import { t } from '@imajiner/admin-sdk';
import { Badge, Button, Card } from '@imajiner/admin-sdk/ui';
import { router } from '@inertiajs/react';
import { FileText, Headset, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { time } from './ticket';

/** A customer is never sent a note, nor an id: a gap between two would show that there is one. */
export interface Message { id?: number; side: 'customer' | 'staff' | 'note'; name: string; /** Null once it was removed. */ body: string | null; files: { id: number; kind: 'jpg' | 'pdf' }[]; at: string }

const colours = { customer: '', staff: 'tickets:bg-muted/60', note: 'tickets:bg-amber-500/10' };

/**
 * What staff wrote says so, by the side: a customer can take any name, also that of the brand.
 *
 * The oldest first. `older`: how many to ask for to see older ones, null when these are all. `files`: the address where the files are. `isNew`: what came in since the page was read.
 */
export function Conversation({ messages, older, files, isNew = () => false }: { messages: Message[]; older: number | null; files: string; isNew?: (message: Message) => boolean }) {
    const [loading, setLoading] = useState(false);
    const load = () => router.reload({ data: { messages: older }, only: ['messages', 'older'], replace: true, onStart: () => setLoading(true), onFinish: () => setLoading(false) });

    return (
        <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
            {older !== null && (
                <div className="tickets:border-b tickets:border-border tickets:p-2 tickets:text-center"><Button variant="ghost" size="sm" disabled={loading} onClick={load}>{t('Show older messages')}</Button></div>
            )}
            <ol className="tickets:divide-y tickets:divide-border">
                {messages.map((message, index) => (
                    <li key={message.id ?? index} className={`tickets:px-4 tickets:py-4 tickets:sm:px-6 ${colours[message.side]}`}>
                        <div className="tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm">
                            <span className="tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1">
                                <span className="tickets:font-medium tickets:[overflow-wrap:anywhere]">{message.name}</span>
                                {message.side === 'staff' && <Badge variant="outline"><Headset aria-hidden="true" />{t('Our team')}</Badge>}
                                {message.side === 'note' && <Badge variant="warning" className="tickets:text-amber-800 tickets:dark:text-amber-300"><LockKeyhole aria-hidden="true" />{t('Internal note')}</Badge>}
                                {isNew(message) && <Badge>{t('New')}</Badge>}
                            </span>
                            <time dateTime={message.at} className="tickets:text-[0.8125rem] tickets:text-muted-foreground">{time(message.at)}</time>
                        </div>
                        {/* Text, whatever is typed: an address in it is no link. */}
                        {message.body === null
                            ? <p className="tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic">{t('Removed')}</p>
                            : <p dir="auto" className="tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]">{message.body}</p>}
                        {message.files.length > 0 && (
                            <ul className="tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2">
                                {message.files.map(({ id, kind }, at) => (
                                    <li key={id}>
                                        <a href={`${files}/${id}`} target="_blank" rel="noopener" className="tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40">
                                            {kind === 'jpg'
                                                ? <img src={`${files}/${id}`} alt={t('Attachment :number', { number: at + 1 })} loading="lazy" className="tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" />
                                                : <span className="tickets:flex tickets:items-center tickets:gap-2 tickets:px-4"><FileText aria-hidden="true" className="tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" />{t('Attachment :number', { number: at + 1 })} (PDF)</span>}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ol>
        </Card>
    );
}
