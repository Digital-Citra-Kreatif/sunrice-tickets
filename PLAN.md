# Sunrice Tickets: plan

Five pull requests. The first is in `sunrice/saas`, the others are in the new package. Each is reviewed and merged before the next one is finished, and `main` works after each. Section numbers are those of the specification.

| | Pull request | Where | Needs |
|---|---|---|---|
| 1 | Four public extension points | `sunrice/saas` | approval of the spec |
| 2 | Tables, the rule, the customer's pages | `sunrice/tickets` | 1 released |
| 3 | Staff: list, answers, notes, permissions, settings | `sunrice/tickets` | 2 |
| 4 | Files, mails, closing, removing a person | `sunrice/tickets` | 3 |
| 5 | Security review, phones, languages, README, release | `sunrice/tickets` | 4 |

Until the last one is merged there is no release, and tickets are off by default. So nobody uses half of it.

## 1. Four public extension points in `sunrice/saas`

What section 10 lists as missing: `Saas::isCustomer()`, `Allowance::planName()`, `Support\PrivateFiles`, and `CustomerMail` as public. No word about tickets in code, text or test.

**Accepted when**

- [ ] The customer panel and `isCustomer()` ask the same code. It says no to a guest, an unverified person, a locked person, and everybody in single tenant.
- [ ] `planName()` gives the name of the plan that counts now, the free one included, and null when there is none.
- [ ] `ProofFiles` uses `PrivateFiles`. Its own tests pass **without a change**. The caller gives the field for the error and the size. A public disk is refused.
- [ ] A test has a mail and a file of a made-up package that uses only what is public.
- [ ] README and changelog name the four. Static analysis passes.

## 2. Tables, the rule and the customer's pages

The three tables with their indexes, the one class with the rule, `Conversation` for the customer's writes, the customer plugin with list, form, ticket, reply and close, the limits per person, and the middleware for impersonation. The settings exist, and nothing in the app can turn tickets on until their page is there: only tests do. No files yet.

**Accepted when**

- [x] All tests of "Isolation" below that are about pages and writes pass, on every route. A new route without a case fails.
- [x] The rule is in one class. No other query on tickets in the customer's code: a test reads the source for it.
- [x] A real impersonation doesn't arrive in the customer panel. Who signs in there meanwhile reads and can't write. This was not tried for the spec, so it is the first test.
- [x] Workspace transferred, not in use, deleted, opener removed and invited again: each does what section 4 says.
- [x] A person without a workspace, one whose plan is over and one who owes money can open a ticket.
- [x] Reopening on the last day works, and a day later it is refused and offers a new ticket.
- [x] On MariaDB: a reply that meets a removal is either there before it or refused. Checked with two connections, both orders.
- [x] On MariaDB: the list of a customer uses the indexes with 200,000 tickets (`EXPLAIN` once, in the pull request, not in the suite).
- [x] Single tenant, off, and before `migrate`: 404, and the rest of the app works.
- [x] English and Indonesian from the start.

## 3. Staff: list, answers, notes, permissions, settings

`Tickets::staff()`, the list with filters and search, one ticket with answer and note, category, priority, assignee, close, the notice on the dashboard, the settings page, the activity log.

**Accepted when**

- [x] Every cell of the staff side of the matrix in section 3 has a test, with the server asked directly and not only the button hidden.
- [x] No role has a permission by itself. In single tenant the plugin is left out, and roles keep their permissions after a sync.
- [x] The list starts with who waits longest. Notes, priority and assignment don't move a ticket. A second message of a waiting customer doesn't either.
- [x] Two answers from the same page: one goes in, the other keeps its text and shows what is new. On MariaDB with two connections once.
- [x] A note that says a secret word: the word is in no page prop, list, search or error of the customer panel, and nothing of the ticket there changes, the order of the list included.
- [x] The name of the plan is that of the owner, or of the person for an own ticket. Links to saas pages only with the permission of saas.
- [x] A ticket nobody can read any more says so and takes no answer.
- [x] The activity log has no subject and no text.
- [x] Turning it off asks nothing to be deleted, and turning it on again shows everything.

## 4. Files, mails, closing, removing a person

Files on both sides with the route that sends them, the five mails, `tickets:tick`, and the listeners for anonymizing and deleting. The three settings that go with them.

**Accepted when**

- [x] A picture is drawn again: what was hidden in it is gone. A PDF leaves only as a download. SVG, HTML and a script named `.jpg` are refused.
- [x] A file is found only through its ticket. The id of a file of another ticket with an own ticket in front answers 404.
- [x] Each file answers with `nosniff`, the sandbox policy and `no-store`. A public disk is refused.
- [x] A transaction that fails leaves no file behind.
- [x] No mail has the subject, text, category or workspace. The test looks for secret words in the HTML, the plain text and the subject line.
- [x] Staff get the mail about a new ticket. In a request of the customer panel nobody has a permission of staff (Sunrice Admin sees to that), so who gets it is decided in the job, not there.
- [x] A mail that waits while the person is removed, locked or loses the permission is not sent.
- [x] A mail to an Indonesian customer is Indonesian when an English colleague answers.
- [x] Closing: the mail first, two days later closed, once each, also when the command runs twice. After a month without the command the customer is warned again before anything closes.
- [x] Anonymizing, in both modes and with tickets off: texts and files are gone, the rows stay. When the account refuses it, nothing is gone, files included.

## 5. Security review, phones, languages, README, release

The review below by somebody who built none of it, and its fixes. Then the README, screenshots, changelog and version 0.1.0. Creating a public repository and publishing wait for the owner's word.

**Accepted when**

- [ ] Every point of the review has an answer: tried, what happened, fixed with a test or accepted with a reason.
- [x] All pages at 360 pixels, tablet and wide, light and dark, in both languages, with a long name, a long word, no tickets and many. Nothing is cut off and nothing scrolls sideways. All can be done with the keyboard.
- [ ] The Indonesian texts are read aloud by somebody who speaks it, next to the voice guide.
- [x] A new app gets it running with the README alone. That tells about `covered: ['tickets.*']` in `Isolation::panel()`, the scheduler, the queue and the disk.
- [x] One full run on SQLite and one on MariaDB on the final code, static analysis, and the frontend build.

**Later**

- A file can stay on the disk after its ticket was emptied, or without a ticket, when the disk refuses at that moment or the process stops there. No page reaches it. The command could look for folders that no ticket needs any more, and remove them.

## Isolation

One table of people and one of requests, each with each. It is written in pull request 2 and grows with 3 and 4. Answers are compared as a whole: page, props, and headers that say something.

**People**

| Who | Sees |
|---|---|
| Opener, member now | own ticket and the one in the workspace |
| Owner, owner when it was opened | those of the workspace, and not the opener's own ticket |
| New owner after a transfer | only tickets since then |
| Owner before, now workspace admin | only what they opened |
| Owner again, after a transfer and back | those from when they were the owner, and not those from between |
| Workspace admin, other member | nothing |
| Opener who was removed; who left; who was invited again and hasn't accepted | nothing of the workspace. Their own ticket stays theirs |
| Opener who is a member again | theirs |
| Owner and member of another workspace; person without a workspace | nothing |
| Staff with all permissions, and a super admin, in the customer panel | nothing |
| Guest, unverified, locked | the answer of the panel, and no ticket |

**Requests**: list, form, open, read, reply, close, and file once there are files, each for a workspace ticket, an own ticket, one of a deleted workspace, and an id that doesn't exist.

**What must be true**

1. Who sees nothing gets the same 404 for a ticket that exists and one that doesn't.
2. Removal works at the next request of a session that is open, and for a form that was open before it.
3. A `workspace_id` of others in the form is refused as one that doesn't exist. `owner_id`, `opener_id`, `state`, `priority`, `assignee_id`, `kind` and `author_id` in a request change nothing.
4. The props of each customer page are compared with a fixed list of keys. One more key fails the test.
5. Notes: with and without one, the customer's list, ticket and mails are the same.
6. The form offers only workspaces they belong to.
7. A route of the plugin without a case fails, as in `Isolation::panel()`.
8. A test that must fail: the rule is taken out in a copy, and the table has to notice.

## For a separate security reviewer

They get the spec, the code and a running app, and not the opinion of who built it. They try at least this:

- **Other customers.** Every id in every address and form, changed to one of somebody else, one that is gone, 0, -1, a very long number, an array, `1abc`. Compare status, length and time of the answers.
- **Access that ends.** Be removed, leave, get locked, lose the workspace by transfer and by deletion, while a page, a form, a file and a queued mail are open. Try the browser's back button and its cache.
- **A workspace that becomes null.** Any way to turn a ticket of a workspace into an own ticket.
- **Transfer.** What the new owner can learn of the owner before, and the other way round.
- **Notes.** Find one from the customer's side: props, partial reloads, order, times, counts, error texts, mails, file ids, the answer when staff and customer write at once.
- **Two panels in one browser.** Signed in as staff and as customer. Impersonate and write through every route, also with a request made by hand.
- **Staff with too little.** Only `tickets.view`: answer, note, assign, close by hand. Only `tickets.answer`, only the settings. What `tickets.view` shows of plan, owner and address, and whether that is agreed.
- **Texts.** HTML, scripts, `javascript:` addresses, characters that turn the direction, a word of 10,000 letters, in subject, message, category, name of a person and of a workspace. In both panels, in mails and in the log.
- **Files.** A picture that is also HTML or a PDF, a huge one in few bytes, SVG, a broken one, a false type and name, `../` in the name, many at once. Open a PDF inside the page. Look for a public address.
- **Limits.** Many requests at once, over several accounts, by a refused request, with files that are refused. What a stranger can fill: disk, queue, the mailbox of staff.
- **Mails.** Send a mail to somebody else by changing an address. Put a line break or a link in a name. Look at links after access ended.
- **Races.** Reply and removal, reply and closing, answer and answer, `tickets:tick` twice, anonymizing and reply.
- **Off and single tenant.** Every route, the command and the queue. Then on again: nothing lost and nothing closed without a warning.
- **Traces.** Error log, activity log, failed jobs and the frontend bundle: no text of a ticket, and no names in what a customer downloads.

## Rules for who builds it

- **Databases.** Migrate once per process and roll back per test. No test makes or drops a database. The tests with two connections can't roll back: they clean up their own rows, and are in one group.
- **SQLite for nearly everything.** MariaDB for the races and locks only, and once for the whole suite at the end.
- **Short runs.** While building, only the tests of what changed. One full run at the end of a pull request and not after each fix. One test process at a time on a busy machine. Slow commands in the background.
- **Fixes together.** Push them at once, and go on while the checks run.
- **Every check that is named here is still done once on the final code.**
- A bug gets its test first. Tests ask what a person sees or may do, and not how a class is made.
- No new dependency. No AI tool, public address or permission that the spec doesn't have. When the code shows that the spec is wrong, change the spec in the same pull request and say so.
- Never read or print an `.env`. No clients, private repositories, live sites or local paths in code, documents, commits or pull requests.
