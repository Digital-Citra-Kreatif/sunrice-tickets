import { t } from '@imajiner/admin-sdk';
import { Label } from '@imajiner/admin-sdk/ui';
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

/** What the control of a field gets, so its label, help and error are said with it. */
interface Control { id: string; 'aria-required': true | undefined; 'aria-invalid': boolean; 'aria-describedby': string | undefined }

export function Field({ id, label, required = false, help, error, children }: { id: string; label: ReactNode; required?: boolean; help?: ReactNode; error?: string; children: (control: Control) => ReactNode }) {
    const said = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ');

    return (
        <div className="tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:scroll-my-20 tickets:gap-2">
            <Label htmlFor={id}><span className="tickets:inline-flex tickets:items-center tickets:gap-1">{label}{required && <span aria-hidden="true" className="tickets:text-destructive">*</span>}</span></Label>
            {children({ id, 'aria-required': required || undefined, 'aria-invalid': !!error, 'aria-describedby': said || undefined })}
            {help && <p id={`${id}-help`} className="tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]">{help}</p>}
            {error && <p id={`${id}-error`} role="alert" className="tickets:text-sm tickets:text-destructive">{error}</p>}
        </div>
    );
}

/** Give it to `onError`: brings the first field that was refused into view, once its error is shown. */
export const showRefused = () => window.setTimeout(() => {
    const control = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
    control?.focus({ preventScroll: true });
    control?.parentElement?.scrollIntoView({ block: 'nearest' }); // With its label, and not behind the header of the panel.
});

/** `alert`: it came just now, because of what somebody did. */
export function Warning({ alert = false, children }: { alert?: boolean; children: ReactNode }) {
    return (
        <div role={alert ? 'alert' : 'status'} className="tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-lg tickets:border tickets:border-amber-500/40 tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-900 tickets:dark:text-amber-200">
            <TriangleAlert aria-hidden="true" className="tickets:mt-0.5 tickets:size-4 tickets:shrink-0" />
            <div>{children}</div>
        </div>
    );
}

/** Above a page of somebody who acts as another. */
export function OnlyLooking() {
    return <Warning>{t('You are using the panel as someone else, so you can only look.')}</Warning>;
}
