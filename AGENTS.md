# Working on Sunrice Tickets

Read [SPEC.md](SPEC.md) and [PLAN.md](PLAN.md) first. The spec is approved.

This repository becomes public. Never name clients, private repositories, live sites or local paths in code, documents, commits or pull requests, and never describe an unfixed weakness of a real site.

## The owner's rules

- Lean and robust, crafted like an artisan: the smallest clear design, idiomatic Laravel, no speculative abstractions. Challenge every table, setting and class in your own draft and cut what does not earn its place.
- Tests never construct and destroy a MySQL database per test: migrate once per process, roll back a transaction per test.
- A run of the tests stays short. A test that takes seconds says why, or gets faster.

## Never break these

- `CustomerTickets` is the rule. Every page, file, write and mail of customers finds a ticket through it, each time again. Nothing about access is kept in a session, and nothing waits for an event.
- What is missing, forbidden, switched off or of another workspace answers the same 404. Never a 403: Sunrice Admin keeps the address of those.
- `Conversation` is the only class that writes tickets, messages and files. It locks the person, then the workspace, then the ticket, and reads nothing before the first two.
- Everything of staff is in `src/Staff`, and nothing of customers uses it. `StaffTickets` finds any ticket and asks nobody: the routes have the permissions, `tickets.view` on each and `tickets.answer` on each that writes.
- An answer and closing take the id of the last message that was shown, and are refused when there is a newer one. A note has a field, a route and a box of its own.
- `owner_id`, `opener_id`, `state`, `kind` and `author_id` never come from a request. `workspace_id` is looked up among those they belong to, and never changes.
- What customers are sent is written out by hand: the columns, and the kinds of message by name (`Kind::forCustomers()`), never "not a note". No id of a message, no `updated_at`, no name of a colleague.
- No foreign key to people or workspaces, and no id that is cleared: a ticket whose workspace became null would be seen by who was removed.
- Nothing is deleted. Tickets close, and only after a mail that is two to four days old (`Closing`). The one exception is `Conversation::forget()`, for a person who is removed: it empties, and keeps the rows.
- A file is found through its ticket and never by its number alone. `TicketFiles` is the only way in and out, on top of `PrivateFiles` of Sunrice SaaS: no second one.
- Files are read before the transaction, stored as its last step, and removed when it fails. A mail goes out after it.
- A text of a customer is shown as text. An address in it is no link.
- No mail has the subject or the text of a ticket. `Recipients` is the only one that says who gets it, in the job and again when it is sent: in a request of a customer nobody has a permission of staff.
- Every text has a line in `lang/id.json`, with the same placeholders, unless Sunrice Admin or SaaS has it already with the same meaning.

## How to work

- One pull request per item in PLAN.md, with its acceptance checks as tests.
- What staff can do for themselves goes into `Walk::meanwhile()`: every page of a customer is the same before and after. Something new that must stay inside gets a planted fault in `IsolationTest`, as who gets a mail has in `MailsTest` and the days in `ClosingTest`.
- Plans, limits and invoices for a test come from `tests/Sales.php`, and nothing else uses those models.
- A new route of customers gets its case in `tests/Customer/Walk.php` in the same pull request, and a new kind of person too.
- Use only what Sunrice Admin, Account and SaaS mark `@api`. If something is missing, change it there in its own pull request. Tests may use more of SaaS to set something up.
- When behaviour changes, change SPEC.md in the same pull request.
- Never read or print an app's `.env`.
- Do not publish or create repositories unless the owner asks.

Until `sunrice/saas` 0.4.1 is released, `composer.json` takes its `dev-main`. For 0.1.0 of this package: remove `repositories`, and require `^0.4.1`.

## Indonesian

Write what a good Indonesian bank app or hosting panel would say on that screen, not a translation: read what the text does, put the English away, and change the order or drop what the screen says already. Friendly, professional and short. The result comes first, "Anda" only where it is needed, a button is one to three words with the verb first. No slang, no official language.

| English | Indonesian |
|---|---|
| Help (customers), Tickets (staff) | Bantuan, Tiket |
| new ticket, reply, mark as done | Buat tiket, Balas, Tandai selesai |
| waiting for us, answered, closed | Menunggu balasan kami, Sudah dibalas, Selesai |
| subject, message, file | judul, pesan, lampiran |
| workspace, member, owner, my account | workspace, anggota, pemilik, Akun saya |
| to answer, waiting for the customer | Perlu dibalas, Menunggu pelanggan |
| internal note, handled by, not taken yet | Catatan internal, Ditangani oleh, Belum ditangani |
| staff | tim kami (a customer reads it), admin (staff read it) |

## Commands

```bash
vendor/bin/pest tests/Customer/TicketTest.php   # While you work: only what you touch.
composer test                                   # Once, before you push: everything, on SQLite in memory.
composer lint                                   # Pint (test mode); composer format fixes
composer analyse                                # Larastan, level max
npm ci && npm run build                         # the pages, into dist/: commit both
```

For MySQL or MariaDB, set `DB_CONNECTION`, `DB_HOST`, `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD`. **Its tables are dropped once at the start**, so use a database of its own. With `--parallel` each process makes one beside it, once, and leaves it there. `tests/Concurrency` needs it: two real connections, that remove their own rows.
