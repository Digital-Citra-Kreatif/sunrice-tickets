import { t } from '@imajiner/admin-sdk';
import { Label } from '@imajiner/admin-sdk/ui';
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

export function Field({ id, label, help, error, children }: { id: string; label: string; help?: ReactNode; error?: string; children: ReactNode }) {
    return (
        <div className="tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {help && <p className="tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]">{help}</p>}
            {error && <p role="alert" className="tickets:text-sm tickets:text-destructive">{error}</p>}
        </div>
    );
}

/** Above a page of somebody who acts as another. */
export function OnlyLooking() {
    return (
        <div role="status" className="tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300">
            <TriangleAlert aria-hidden="true" className="tickets:mt-0.5 tickets:size-4 tickets:shrink-0" />
            <div>{t('You are using the panel as someone else, so you can only look.')}</div>
        </div>
    );
}
