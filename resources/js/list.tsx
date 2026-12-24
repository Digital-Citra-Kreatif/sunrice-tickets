import { t } from '@imajiner/admin-sdk';
import { Button } from '@imajiner/admin-sdk/ui';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

/** One page of a list. */
export interface Listing<T> { rows: T[]; total: number; page: number; pages: number; previous: string | null; next: string | null }

/** Under a list that has more pages than this one. */
export function Pager({ list }: { list: Listing<unknown> }) {
    return list.pages > 1 && (
        <div className="tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6">
            <span>{t(':count in total', { count: list.total })}</span>
            <div className="tickets:flex tickets:items-center tickets:gap-2">
                <span>{t('Page :page of :pages', { page: list.page, pages: list.pages })}</span>
                <Turn href={list.previous} label={t('Previous page')}><ChevronLeft /></Turn>
                <Turn href={list.next} label={t('Next page')}><ChevronRight /></Turn>
            </div>
        </div>
    );
}

function Turn({ href, label, children }: { href: string | null; label: string; children: ReactNode }) {
    return href === null
        ? <Button variant="outline" size="icon" className="tickets:size-8" disabled aria-label={label}>{children}</Button>
        : <Button variant="outline" size="icon" className="tickets:size-8" asChild><Link href={href} aria-label={label}>{children}</Link></Button>;
}
