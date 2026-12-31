import { ListFooter, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@imajiner/admin-sdk/ui';
import type { ReactNode } from 'react';

/** One page of a list. */
export interface Listing<T> { rows: T[]; from: number | null; to: number | null; total: number; page: number; pages: number; previous: string | null; next: string | null }

export interface Column<T> { label: string; cell: (row: T) => ReactNode }

/** The panel's list: a table, and below 1024px a row of lines that say what they are. The first column names the row. */
export function List<T extends { id: number }>({ list, columns, empty }: { list: Listing<T>; columns: Column<T>[]; empty: ReactNode }) {
    return (
        <>
            <Table className="sunrice-resource-table" role="table">
                <TableHeader className="tickets:bg-muted/60" role="rowgroup">
                    <TableRow className="tickets:hover:bg-transparent" role="row">
                        {columns.map(({ label }) => <TableHead key={label} role="columnheader">{label}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody role="rowgroup">
                    {list.rows.map((row) => (
                        <TableRow key={row.id} role="row">
                            {columns.map(({ label, cell }, index) => (
                                <TableCell key={label} role="cell" className="tickets:whitespace-normal" {...(index === 0 ? { 'data-col': 'title' } : { 'data-col': 'field', 'data-label': label })}>
                                    <div className="tickets:min-w-0 tickets:[overflow-wrap:anywhere] tickets:lg:min-w-24">{cell(row)}</div>
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                    {list.rows.length === 0 && (
                        <TableRow className="tickets:hover:bg-transparent" role="row">
                            <TableCell role="cell" data-col="empty" colSpan={columns.length} className="tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground">{empty}</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            {list.total > 0 && <ListFooter from={list.from} to={list.to} total={list.total} page={list.page} pages={list.pages} prevUrl={list.previous} nextUrl={list.next} />}
        </>
    );
}
