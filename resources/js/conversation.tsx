import { t } from '@imajiner/admin-sdk';
import { Badge, Card } from '@imajiner/admin-sdk/ui';
import { LockKeyhole } from 'lucide-react';
import { time } from './ticket';

/** A customer is never sent a note, nor an id: a gap between two would show that there is one. */
export interface Message { id?: number; side: 'customer' | 'staff' | 'note'; name: string; /** Null once it was removed. */ body: string | null; at: string }

const colours = { customer: '', staff: 'tickets:bg-muted/60', note: 'tickets:bg-amber-500/10' };

/** The oldest first. `isNew`: what came in since the page was read. */
export function Conversation({ messages, isNew = () => false }: { messages: Message[]; isNew?: (message: Message) => boolean }) {
    return (
        <Card className="tickets:gap-0 tickets:overflow-hidden tickets:py-0">
            <ol className="tickets:divide-y tickets:divide-border">
                {messages.map((message, index) => (
                    <li key={message.id ?? index} className={`tickets:px-4 tickets:py-4 tickets:sm:px-6 ${colours[message.side]}`}>
                        <div className="tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm">
                            <span className="tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1">
                                <span className="tickets:font-medium tickets:[overflow-wrap:anywhere]">{message.name}</span>
                                {message.side === 'note' && <Badge variant="warning"><LockKeyhole aria-hidden="true" />{t('Internal note')}</Badge>}
                                {isNew(message) && <Badge>{t('New')}</Badge>}
                            </span>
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
    );
}
