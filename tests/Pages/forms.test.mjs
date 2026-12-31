// The pages as the browser gets them, drawn with a stand-in for the panel and for Inertia.
import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

globalThis.document = { documentElement: { lang: 'en' } };

const stand = {
    name: 'stand-in',
    enforce: 'pre',
    resolveId: (id) => (/^@imajiner\/admin-sdk(\/ui)?$|^@inertiajs\/react$/.test(id) ? `\0${id}` : null),
    load(id) {
        if (id === '\0@imajiner/admin-sdk') return 'export const t = (text, values = {}) => Object.entries(values).reduce((said, [name, value]) => said.replaceAll(`:${name}`, value), text);';
        if (id === '\0@inertiajs/react') return `
            export const Head = () => null, Link = 'a', router = { get: (url) => globalThis.page.visited.push(url) };
            export const useForm = (empty) => {
                const typed = Object.fromEntries(Object.entries(globalThis.page.typed).filter(([name]) => name in empty));
                return { data: { ...empty, ...typed }, isDirty: Object.keys(typed).length > 0, errors: globalThis.page.errors, post: (url) => globalThis.page.posted.push(url), processing: false, progress: null };
            };`;
        if (id === '\0@imajiner/admin-sdk/ui') return `
            import { createElement } from 'react';
            const as = (tag) => ({ asChild, variant, size, title, description, actions, onValueChange, ...props }) => createElement(tag, props);
            export const Badge = ({ variant, children }) => createElement('b', { 'data-badge': variant }, children), Card = as('div'), CardContent = as('div'), CardFooter = as('div'), CardHeader = as('div'), CardTitle = as('div'), PageHeader = ({ actions, back, description, primary }) => createElement('div', null, back && createElement('a', { href: back.href, 'data-back': back.label }), description, actions, primary);
            export const Select = as('div'), SelectContent = as('div'), SelectItem = as('div'), SelectValue = () => null, SelectTrigger = as('button');
            export const Popover = as('div'), PopoverTrigger = as('div'), PopoverContent = (props) => createElement('section', null, props.children), SearchInput = () => null;
            export const Table = as('table'), TableHeader = as('thead'), TableBody = as('tbody'), TableRow = as('tr'), TableHead = as('th'), TableCell = as('td');
            export const Tabs = as('nav'), TabsList = as('div'), TabsTrigger = as('button');
            export const ListFooter = ({ from, to, total }) => createElement('footer', null, from + '–' + to + '/' + total);
            export const NothingMatches = ({ onClear }) => { globalThis.page.clear = onClear; return 'Nothing matches.'; };
            export const formatDate = (value) => 'day ' + value, formatDateTime = (value) => 'moment ' + value;
            export const Button = (props) => { globalThis.page.buttons.push(props); return as('button')(props); };
            export const Input = as('input'), Label = as('label'), Textarea = as('textarea');
            export const useBreadcrumbs = () => {};
            export const useConfirm = () => [(question, run) => globalThis.page.asked.push({ question, run }), null];
            export const useUnsavedChanges = (dirty, save) => globalThis.page.guards.push({ dirty, save });`;
        return null;
    },
};
const vite = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, ssr: { noExternal: ['@imajiner/admin-sdk', '@inertiajs/react'] }, plugins: [stand, react()] });
after(() => vite.close());

const files = { count: 5, kilobytes: 1024, total: null };
const ticket = { id: 1, subject: 'Export fails', state: 'open', turned: '2026-01-01T00:00:00Z', takesReplies: true, assigneeId: null, category: null, priority: 0, customer: 'Ana', workspace: null, assignee: null };
const list = (rows) => ({ rows, from: rows.length ? 1 : null, to: rows.length || null, total: rows.length, page: 1, pages: 1, previous: null, next: null });
const nothing = { search: '', state: 'open', who: null, category: null, priority: null };
const conversation = { url: '/tickets', ticket, messages: [], older: null, limits: { body: 100, files }, impersonating: false };
const pages = {
    'Help/New': { fields: ['workspace', 'category', 'subject', 'body'], props: { url: '/tickets', workspaces: [{ id: 1, name: 'Acme', reader: null }], categories: ['Billing'], intro: '', limits: { subject: 100, body: 100, files }, impersonating: false } },
    'Help/Show': { fields: ['body'], props: conversation },
    'Staff/Show': { fields: ['body', 'note'], props: { ...conversation, filters: {}, customer: null, workspace: null, owner: null, plan: null, readers: ['Ana'], others: [], next: 2, colleagues: [], categories: [], removed: false, may: { answer: true } } },
};
const lists = {
    'Help/Index': { props: { url: '/tickets', tickets: list([ticket]) } },
    'Staff/Index': { props: { url: '/tickets', query: nothing, tickets: list([{ ...ticket, category: 'Billing', priority: 1 }]), counts: { open: 1, answered: 2, closed: 1250, all: 1253 }, waiting: { count: 1, since: ticket.turned }, categories: ['Billing'] } },
};
const draw = async (name, { typed = {}, errors = {}, props = {} } = {}) => {
    Object.assign(globalThis.page, { typed, errors, guards: [], buttons: [], asked: [], posted: [], visited: [] });
    const { default: Page } = await vite.ssrLoadModule(`/resources/js/pages/${name}.tsx`);

    return renderToStaticMarkup(createElement(Page, { ...(pages[name] ?? lists[name]).props, ...props }));
};
const control = (html, id) => html.match(new RegExp(`<(?:input|textarea|button) [^>]*\\bid="${id}"[^>]*>`))?.[0] ?? assert.fail(`There is no ${id}.`);

beforeEach(() => { globalThis.page = {}; });

for (const [name, { fields }] of Object.entries(pages)) {
    test(`${name} asks before somebody leaves what they typed, and no shortcut sends it`, async () => {
        await draw(name);
        assert.deepEqual(globalThis.page.guards, [{ dirty: false, save: undefined }]);

        for (const typed of [{ body: 'Half a' }, { files: [new File(['x'], 'screen.png', { type: 'image/png' })] }]) {
            await draw(name, { typed });
            assert.deepEqual(globalThis.page.guards, [{ dirty: true, save: undefined }]);
        }
    });

    test(`${name} says what is wrong at the field, and not in the browser's bubble`, async () => {
        const empty = await draw(name);
        assert.doesNotMatch(empty, /<form(?![^>]*novalidate)|\srequired=/i);
        assert.doesNotMatch(empty, /<button[^>]*type="submit"[^>]*disabled/);

        const html = await draw(name, { errors: { workspace_id: 'Why.', category: 'Why.', subject: 'Why.', body: 'Why.', note: 'Why.' } });
        for (const id of fields) {
            assert.match(control(empty, id), /aria-required="true"[^>]*aria-invalid="false"/);
            assert.match(control(html, id), new RegExp(`aria-invalid="true" aria-describedby="[^"]*\\b${id}-error"`));
            assert.match(html, new RegExp(`<p id="${id}-error" role="alert"[^>]*>Why\\.</p>`));
        }
        assert.equal(html.match(/aria-hidden="true"[^>]*>\*</g).length, fields.length);
    });
}

test('a customer is asked before a ticket is done with a reply that isn\'t sent', async () => {
    const finish = () => globalThis.page.buttons.find(({ children }) => [children].flat().includes('Mark as done')).onClick();

    await draw('Help/Show');
    finish();
    assert.deepEqual([globalThis.page.asked.length, globalThis.page.posted], [0, ['/tickets/1/close']]);

    for (const typed of [{ body: 'Half a' }, { files: [new File(['x'], 'screen.png', { type: 'image/png' })] }]) {
        await draw('Help/Show', { typed });
        finish();
        assert.deepEqual([globalThis.page.asked.length, globalThis.page.posted], [1, []]);
        globalThis.page.asked[0].run();
        assert.deepEqual(globalThis.page.posted, ['/tickets/1/close']);
    }
});

test('each line of a ticket says what it is on a phone, and only the subject is the link', async () => {
    for (const [name, labels] of [['Staff/Index', ['Customer', 'Category', 'Handled by', 'Waiting time']], ['Help/Index', ['State', 'Since']]]) {
        const html = await draw(name);
        assert.match(html, /<table[^>]*class="sunrice-resource-table"[^>]*role="table"/);
        assert.deepEqual([...html.matchAll(/data-col="field" data-label="([^"]*)"/g)].map(([, label]) => label), labels);
        assert.deepEqual([...html.matchAll(/<a [^>]*href="\/tickets\/1"[^>]*>([^<]*)</g)].map(([, text]) => text), ['Export fails']);
        assert.doesNotMatch(html, /after:inset-0/);
        assert.match(html, /<footer>1–1\/1<\/footer>/);
    }
});

test('the queue has a tab with its number for each state, and the other filters are behind one button', async () => {
    const html = await draw('Staff/Index', { props: { query: { ...nothing, who: 'me', priority: '1' } } });
    const tabs = html.match(/<nav.*?<\/nav>/s)[0];
    assert.deepEqual([...tabs.matchAll(/<button[^>]*>([^<]*) <span[^>]*>([^<]*)</g)].map(([, label, count]) => [label, count]), [['To answer', '1'], ['Waiting for the customer', '2'], ['Closed', '1,250'], ['All', '1,253']]);
    assert.equal(html.match(/<section>.*?<\/section>/s)[0].match(/id="filter-/g).length, 3);
    assert.equal(html.match(/id="filter-/g).length, 3);
    assert.match(html, /Filters<b data-badge="secondary">2<\/b>/);
});

test('when nothing matches the filters go, and the tab stays unless the search chose it', async () => {
    const empty = { tickets: list([]), counts: { open: 0, answered: 0, closed: 0, all: 0 } };
    for (const [query, address] of [[{ state: 'closed', priority: '1' }, '/tickets?state=closed'], [{ search: 'x', state: 'all' }, '/tickets']]) {
        assert.match(await draw('Staff/Index', { props: { ...empty, query: { ...nothing, ...query } } }), /Nothing matches\./);
        globalThis.page.clear();
        assert.deepEqual(globalThis.page.visited, [address]);
    }
    assert.match(await draw('Staff/Index', { props: { ...empty, query: { ...nothing, state: 'closed' } } }), /No tickets yet\./);
    assert.match(await draw('Staff/Index', { props: { ...empty, counts: { ...empty.counts, open: 1, all: 1 }, query: { ...nothing, state: 'closed' } } }), /No tickets here\./);
});

test('amber is what waits for staff, and nothing else has a colour', async () => {
    const colour = async (name, props) => (await draw(name, { props })).match(/data-badge="(\w+)"/)[1];
    for (const [state, variant] of [['open', 'warning'], ['answered', 'secondary'], ['closed', 'secondary']]) {
        assert.equal(await colour('Help/Show', { ticket: { ...ticket, state } }), variant);
        assert.equal(await colour('Staff/Show', { ticket: { ...ticket, state } }), variant);
    }
    assert.match(await draw('Staff/Show', { props: { ticket: { ...ticket, priority: 1 } } }), /data-badge="warning">High priority/);
});

test('a page under a list has a way back to it, with the filters of staff', async () => {
    for (const name of ['Help/New', 'Help/Show']) assert.match(await draw(name), /href="\/tickets" data-back="Back to help"/);
    assert.match(await draw('Staff/Show', { props: { filters: { who: 'me' } } }), /href="\/tickets\?who=me" data-back="Back to tickets"/);
});

test('days and times are written by the panel', async () => {
    const message = { side: 'customer', name: 'Ana', body: 'Hello', files: [], at: ticket.turned };
    assert.match(await draw('Help/Index'), new RegExp(`day ${ticket.turned}`));
    for (const name of ['Help/Show', 'Staff/Show']) assert.match(await draw(name, { props: { messages: [message] } }), new RegExp(`moment ${ticket.turned}`));
});
