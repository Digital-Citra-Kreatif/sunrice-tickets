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
        if (id === '\0@imajiner/admin-sdk') return 'export const t = (text) => text;';
        if (id === '\0@inertiajs/react') return `
            export const Head = () => null, Link = 'a', router = {};
            export const useForm = (empty) => {
                const typed = Object.fromEntries(Object.entries(globalThis.page.typed).filter(([name]) => name in empty));
                return { data: { ...empty, ...typed }, isDirty: Object.keys(typed).length > 0, errors: globalThis.page.errors, post: (url) => globalThis.page.posted.push(url), processing: false, progress: null };
            };`;
        if (id === '\0@imajiner/admin-sdk/ui') return `
            import { createElement } from 'react';
            const as = (tag) => ({ asChild, variant, size, title, description, actions, onValueChange, ...props }) => createElement(tag, props);
            export const Badge = as('div'), Card = as('div'), CardContent = as('div'), CardFooter = as('div'), CardHeader = as('div'), CardTitle = as('div'), PageHeader = ({ actions }) => createElement('div', null, actions);
            export const Select = as('div'), SelectContent = as('div'), SelectItem = as('div'), SelectValue = () => null, SelectTrigger = as('button');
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
const conversation = { url: '/tickets', ticket, messages: [], older: null, limits: { body: 100, files }, impersonating: false };
const pages = {
    'Help/New': { fields: ['workspace', 'category', 'subject', 'body'], props: { url: '/tickets', workspaces: [{ id: 1, name: 'Acme', reader: null }], categories: ['Billing'], intro: '', limits: { subject: 100, body: 100, files }, impersonating: false } },
    'Help/Show': { fields: ['body'], props: conversation },
    'Staff/Show': { fields: ['body', 'note'], props: { ...conversation, filters: {}, customer: null, workspace: null, owner: null, plan: null, readers: ['Ana'], others: [], next: 2, colleagues: [], categories: [], removed: false, may: { answer: true } } },
};
const draw = async (name, { typed = {}, errors = {} } = {}) => {
    Object.assign(globalThis.page, { typed, errors, guards: [], buttons: [], asked: [], posted: [] });
    const { default: Page } = await vite.ssrLoadModule(`/resources/js/pages/${name}.tsx`);

    return renderToStaticMarkup(createElement(Page, pages[name].props));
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
