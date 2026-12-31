# Sunrice Tickets: specification

Status: approved. The build order and the security review are in the plan beside it.

## 1. Summary

`sunrice/tickets` adds support tickets to an app on `sunrice/saas`. A customer asks something in the customer panel, staff answer in the staff panel, and both get a mail that says so without the text.

- **Optional and modular.** An app adds two plugins. Staff turn tickets on and off in settings. `sunrice/saas` doesn't know about it.
- **Refused unless declared.** A ticket is found through one rule, and everything the customer panel shows or takes goes through it. What is not found answers 404, whatever the reason.
- **Nothing is deleted.** Tickets close, and stay. Only when a person is anonymized or deleted do texts and files go. The rows stay.
- **Small.** Three tables, one settings page, three permissions, one scheduled command.

Code is cited as `path:line`, for `sunrice/saas` at commit `17c6517`. `admin:` is `sunrice/admin` 0.8.26 and `account:` is `sunrice/account` 0.3.16. "Tried" means that it ran in a throwaway test, of which nothing was kept.

### What the code changed in the first decisions

| Decided before | What the code says | Now |
|---|---|---|
| The owner of a workspace gives a member "all tickets" through the Access page | That page belongs to **staff**, is about all customers at once, and its list is fixed (`src/Staff/AccessForm.php:24`, `src/Limits/AccessSettings.php:15`). Owners have no page with permissions, only the roles member and admin | Not in version 1. Section 9 has the way to add it later, without a change in saas |
| The owner sees all tickets of the workspace | After a transfer the new owner would read what the owner before wrote about their own invoices. Saas never shows those to anybody else | The owner sees the tickets that were opened **while they were the owner** (section 3) |
| A ticket belongs to a workspace | People without one can open the panel (`src/CustomerPanelProvider.php:78`), and a plan and its invoices are about a person | A ticket is about a workspace **or about the person's own account** |
| Staff permissions view, answer and manage | A settings section gets its own permission from Sunrice Admin (`admin:src/Panel.php:809`) | "Manage" is that one. It covers the settings and nothing else |
| A mail has no text of the ticket "by default" | The list of settings has no switch for it | Never, in version 1 |

## 2. Words

| Word | Meaning |
|---|---|
| Ticket | One question with its conversation. Its number is its id |
| Opener | Who opened it |
| Owner | Who owned the workspace when it was opened, kept with the ticket |
| Own ticket | One without a workspace: about the person's account |
| Message | From the customer's side, from staff, or an internal note |

**States**

| State | Whose turn | Customers read | Staff read |
|---|---|---|---|
| `open` | Staff | Waiting for us · *Menunggu balasan kami* | To answer · *Perlu dibalas* |
| `answered` | Customer | Answered · *Sudah dibalas* | Waiting for the customer · *Menunggu pelanggan* |
| `closed` | Nobody | Closed · *Selesai* | Closed · *Selesai* |

## 3. Who sees what

**The rule.** Somebody sees a ticket in the customer panel when they may be a customer now (verified, not locked, multi-tenant) and one of these is true:

1. They opened it, and it is an own ticket.
2. They opened it, and they belong to its workspace now, in any role.
3. They own its workspace now, and owned it when it was opened (`owner_id` of the ticket is theirs too).

It is asked again at every request, for every page, file and write, and again when a mail is sent. Nothing is kept in a session. Removal and leaving send no event (tried: leaving sends none at all), so nothing may wait for one. No event is needed: the next request finds nothing.

**Who may do what**

| | Opener who belongs there | Owner | Workspace admin, other member | Removed, left, stranger, other workspace | Staff `tickets.view` | Staff `tickets.answer` | Staff `tickets.settings.tickets` |
|---|---|---|---|---|---|---|---|
| Know that it exists, read it, open its files | yes | yes | **404** | **404** | yes | yes | no |
| Reply, add files, close | yes | yes | 404 | 404 | no | yes | no |
| Reopen by replying, within the days | yes | yes | 404 | 404 | no | yes, always | no |
| See or write internal notes | **never** | **never** | never | never | see | see and write | no |
| See priority, assignee, or that there are notes | **never** | **never** | never | never | yes | yes | no |
| Set category, priority, assignee | the category, when opening | no | no | no | no | yes | no |
| Change the subject, the workspace or a message that was sent | no | no | no | no | no | no | no |
| Settings | no | no | no | no | no | no | yes |

- `tickets.answer` does nothing without `tickets.view`. Server and page both ask for it. The settings have the permission that Sunrice Admin gives every section, and need no other: of tickets that page has only how many are not closed.
- An own ticket is seen by its opener and by staff, and by nobody else in any workspace.
- **Workspace admins see only their own**, like members. A ticket can be about money, and saas shows admins none of that (saas SPEC 8.2).
- Permissions of staff do nothing in the customer panel. A super admin is a stranger there.
- **The form says who will read it**: "Ana, the owner of Studio, can read this too." Who doesn't want that chooses "My account".
- A guest is sent to sign in, an unverified person to verify, and a locked one is signed out: the panel does that already (section 10).
- Opening is for everyone in the panel, whatever their plan or invoices, and also in a workspace that is not in use. Who lost something needs help most. Staff lock an account to stop a person.
- **Impersonating** (`Impersonation::active()`): reading only, in both panels. One middleware on every route that writes says so, and not each controller. In the customer panel a real impersonation doesn't arrive by itself. That panel has a sign-in of its own, which Sunrice Admin insists on (`admin:src/Panels.php:77`), and impersonating ends every sign-in of the browser. So staff who act as a colleague are sent to sign in there. When they do that, with the password, the impersonation is still on, and then they can only look (tried).

**The answer never tells.** "Not found" is one page for what is missing, forbidden, switched off or in another workspace. It is never a 403, because Sunrice Admin keeps the address of those. Ids go up by one, so a customer can guess how many tickets there are in all. Saas accepts that for its own ids too.

**What customers are sent** is a list written by hand of what may leave: number, subject, state, whether they can reply, and of each message the side, the name, the text, the time and its files. The query selects those columns only, and messages by "is `customer` or `staff`", never by "is not a note". So a new column or kind stays inside until somebody lets it out.

- Of staff they read the brand of the panel and no name of a colleague. A member can take any name, also that of the brand. So what staff wrote has the label "Our team" in both panels, which goes by the side of the message and never by a name.
- No id of a message is sent: a gap would show that there is a note.
- The list goes by `turned_at`, which notes, priority and assignment never touch. `updated_at` is never sent, and no list goes by it.

### Optional fields supplied by an app

An app may register optional selectors through `TicketSelect`. The form offers only the choices allowed to the current person for their account or for each accessible workspace. Changing workspace clears the selection. At opening, after locking the person and workspace, `Conversation` checks each registered choice against fresh options for that person, workspace and owner. Unknown fields are ignored. A missing or forbidden option gives the same field error and saves nothing.

The choice stays fixed. Only the detail pages may show its current label and value as plain text, after finding the ticket. Customers see only values still in their own options for the ticket's original scope. Staff need `tickets.view` and the app must authorize the value for that viewer. A deleted or inaccessible service disappears without a placeholder. No stored keys leave on detail pages, lists or mail. Removing the opener clears the choices.

## 4. What happens when

| | From | To |
|---|---|---|
| A customer opens one | | `open` |
| A customer replies | `open` | `open`, and the time they wait since stays |
| | `answered` | `open`, waiting from now |
| | `closed` for no longer than the days to reopen | `open` |
| | `closed` for longer | Refused. The page offers a new ticket |
| Staff answer | any | `answered`, and the days begin again |
| Staff write a note, or set something | any | The same |
| Either side closes it | `open`, `answered` | `closed` |
| `tickets:tick`, when the days are over | `answered` | `closed` |

**Closing by itself.** Two days before the end the customer gets a mail, once. A ticket is closed only when that mail is two to four days old and the days are over by the setting of now. A new answer of staff clears the mail, and the count begins again. If it is older, the command didn't run for a while: tickets were off, the app was single tenant, or the scheduler stood still. Then the customer is warned again and has two more days. When the mail can't be queued, it counts as not sent, and the next run tries again. The command asks both once more with the ticket locked, so two at once, or a reply at that moment, do no harm. So turning something off for a month closes nothing without a warning, and no date has to be kept or moved for it.

**The rest, with the reason**

| Case | What happens | Why |
|---|---|---|
| The workspace is transferred | Openers keep seeing their own while they are members. The new owner sees tickets opened from then on, and staff all of them. If it goes back, the first owner sees theirs again | It may be about the money of the owner before. A copy of the owner in the ticket decides it, with no event and nothing to move |
| The workspace is not in use | Nothing changes. Tickets can be opened and answered | Asking why is the first thing somebody does then |
| The workspace is deleted | The owner may, also with tickets. Those stay for staff, and no customer sees them | Saas asks only whether the entities are gone. **No foreign key**: with one the owner gets an error 500 (tried) |
| The opener is removed or leaves | They see nothing from the next request. The owner of then still sees it. When they come back, they see it again | The rule says "while they are a member" |
| Nobody on the customer's side can see it any more | Staff read that above the ticket, and can close it but not answer | An answer to nobody looks like help and isn't |
| Tickets are off, or the app is single tenant | The rows stay, all pages answer 404, no mail goes out and nothing closes. The command still runs, only to finish what a removal left behind. Mail that waits in the queue is not sent | Off never loses data |
| Two staff answer at once | The form carries the id of the last message it showed. The ticket is locked, and if there is a newer one, also of the customer, nothing is sent. The page shows what is new, keeps the text, and a second click sends it. A note counts as something new too, and closing asks the same | Nobody answers or closes what they haven't read. The customer never gets two answers that contradict each other |
| A customer writes while staff do | Theirs always goes in, and is told nothing about staff | They can't know, and mustn't |
| Staff are customers too | They may answer their own ticket | An answer gives nobody anything, unlike a limit |

**A person without a workspace** opens a ticket about their account. Staff see the name, the address, since when they have the account, "No workspace", and their own plan if they have one.

**Anonymizing and deleting a person.** Of tickets they opened, the subject, all messages, notes and answers included, and all files go: staff write names too. Of tickets that others opened, only what they wrote **as a customer** goes: the answers of a colleague who leaves are of the company, and somebody still needs them. What was running closes, for good: no reply, answer or note comes in it any more. The page then says "Removed". It happens in the transaction of Sunrice Account, so it is undone when that is refused (tried), and the files go after the commit. The folder of each ticket they opened goes whole, so also a file that no row knows of, since a process died while it saved. A file that the disk keeps is tried again by the command. So is a removal that failed, or that nobody heard of: every hour the command looks for texts of somebody who isn't there any more, by the different authors and not by every message. It empties them once that person was missing in every run for a day, and does nothing while the table of people is empty: rows are also missing for a moment while a backup is put back, and emptying can't be undone. Since when is in the cache. One that forgot it starts the day again. Putting a user away (soft delete) removes nothing: they can come back. Deleting the user does the same. Both work in single tenant and with tickets off: a right to be forgotten doesn't wait for a switch.

## 5. Writing: one class

`Conversation` is the only class that writes tickets, messages and files, as `StaffChanges` is in saas. A customer's write is one transaction, tried three times:

1. Look at the texts, then count the limits (section 7). Refuse before a file is read. What is refused after that counts too, also a reply to a ticket they can't see, so nobody can try many ids for free, and a typing mistake doesn't count. Only files for which there is no room count for nothing: none of them was opened.
2. Read and draw the files again, before the transaction: it is slow.
3. **Lock the rows of the person and the workspace, before anything is read.** Removing somebody locks the same workspace, so one waits for the other. Locking or anonymizing an account changes the row of the person, and an own ticket has no workspace to wait for. Then ask `Workspace::roleOf()`. Tried on MariaDB 10.11: a transaction that locks first sees that the member is gone. One that read something first still sees them, also after the lock.
4. Lock the ticket, ask the rule again, look at the state, write.
   When the database refuses it, the error says so with the code only. That of the database has the whole query in it, with what somebody wrote, and would go to the error log.
5. Mail after the commit, and never a reason to fail: who reads an error sends it all again. A file is stored just before the commit, and removed again when that fails.

The order of locks is that of saas, with the ticket last: users, workspace, ticket. `workspace_id` of a new ticket is looked up among those they belong to, and never changes. `owner_id`, state, side and author never come from a request: sent anyway, they are ignored.

## 6. Data

Three tables. The prefix is `support_`, since an app can have tickets of its own to sell. Times are in UTC.

**`support_tickets`**

| Column | Notes |
|---|---|
| `workspace_id` | null: about the person's account. No foreign key. An id that is gone gives nobody access |
| `owner_id` | the owner when it was opened. null without a workspace |
| `opener_id` | |
| `locale` | the language the customer last wrote in, for mails to them |
| `subject` | 150 characters. null once removed |
| `category` | the text as it was chosen, so that changing the list changes no ticket. Or null |
| `fields` | Nullable JSON map from registered names to choice keys. No labels or copies of records |
| `state`, `turned_at` | since when it has this state, and with `answered` the last answer. This one date gives who waits longest, when it closes and until when it reopens |
| `warned_at` | when the mail before closing went out |
| `priority` | -1, 0, 1 |
| `assignee_id` | or null |
| timestamps | |

**`support_messages`**: `ticket_id`, `author_id`, `kind` (`customer`, `staff`, `note`), `body` (null once removed), `created_at`. A message is never edited.

**`support_files`**: `message_id`, `path`, `kind` (`jpg`, `pdf`), `bytes`. Not the name the file had: it is one more text of a stranger, and "Attachment 1" will do. A note has no files.

**No foreign keys to users or workspaces.** They would stop an owner from deleting a workspace. Clearing the id would be worse: a ticket whose `workspace_id` became null would look like an own ticket, and somebody who was removed would see it again. Ids are not used twice. Between the three tables there are foreign keys, with restrict.

**Indexes**, measured with 200,000 tickets and 20,000 workspaces on MariaDB 10.11:

| Index | For |
|---|---|
| (`state`, `turned_at`) | The list of staff in its order, the command, the notice |
| (`assignee_id`, `state`, `turned_at`) | "Mine" |
| (`opener_id`) and (`workspace_id`, `owner_id`) | The rule for customers |
| messages (`ticket_id`, `id`), files (`message_id`) | One ticket |
| messages (`author_id`, `kind`) | Removing what somebody wrote |

**How the rule is asked matters.** With the workspaces as subqueries inside one `or`, the database walked through all tickets for somebody who has few: 0.3 seconds, and 2.3 written as `id in (… union …)`. With the ids of their workspaces read first and put in, it took about 0.01 and used both indexes. So: first `Workspace::query()->accessibleTo($user)->get(['id', 'owner_id'])`, then the tickets.

## 7. Texts, files and limits

- **Text only.** Kept as typed, without control characters and the ones that turn text around. Names of people and workspaces are shown without them too. A text with only characters that nobody sees counts as empty; next to others they stay, because the flag of Scotland is made of them. Shown by React as text, with its line breaks. An address in it is text and no link, on both sides. No Markdown, no preview. A message has 10,000 characters at most.
- **Pictures** (JPG, PNG, WebP) are drawn again, as a proof of payment is, and kept as JPG. **A PDF** is kept as it was sent and only ever leaves as a download. The bytes say what it is, not the name. Anything else is refused.
- **Private disk**, set in config, `local` by default. A public one is refused. The path is `support/{ticket}/{random}.jpg`.
- **Sending a file** goes through the panel, `tickets/{ticket}/files/{file}`: the rule for the ticket, then the file by its ticket and by a message that customers may see. No signed link and nothing in a public folder. With `nosniff`, a sandbox policy, `no-store`, and a name of ours: `ticket-12-31.pdf`, with the number of the file.
- **Limits for one person**, counted before anything else: 5 new tickets, 30 messages and 10 files an hour. 5 files with one message, 5 MB each. The numbers of an hour are constants: nobody has asked for more. Disk and size are config. Staff have no limit in an hour, and the same one for a message. The page says what is too much before anything is sent, by what PHP takes too.

**Settings** (Settings → Tickets)

| Setting | Default | Notes |
|---|---|---|
| Tickets | off | The page says how many are open before you turn it off |
| Categories | none | One per line, 100 characters each. Without any, the form doesn't ask |
| Days until an answered ticket closes | 7 | 3 to 90. From the next run |
| Days to reopen | 14 | 0 to 90 |
| Files | on | Off: no new ones, also from a page that was open: that is said, and not left out in silence. Those that are there stay |
| Address for new tickets | none | Without one, the dashboard still says it |
| Text above the form | none | Plain text, 500 characters |

It is a normal settings section of Sunrice Admin. So changes are in its log, and an AI agent of staff can change them only with this permission.

## 8. Mails

| Mail | To | Says |
|---|---|---|
| New ticket | The address in settings | Number, and a button |
| The customer replied: only when the turn changes, so ten messages are one mail | The assignee if they may still answer, else the address. As on the pages, a ticket of who no longer may is nobody's | The same |
| Assigned to you by a colleague | The assignee | The same |
| Answered: when the turn changes, or the answer before is more than an hour old | Everybody of the customer's side who wrote in it and may see it now. If nobody, the owner, if they may | The same |
| Closes in two days | The same people | The day in the text, and a button |
| Closed by staff or the scheduler, only with an explicit rule | The same people | The number and how to get help again |

Sunrice Notifications registers these six events for the staff editor and the queue. The first five are on by default. The two-day reminder is locked because automatic closing depends on it. The only available values are the ticket number and, for the reminder, the day. A rule can never add a recipient, a role or a file. A customer marking a ticket done gets no confirmation mail. After commit each occurrence has at most one delivery per tenant and destination, including retries. A change of recipient or loss of access cancels that delivery. A customer reply or closure cancels pending mail through the last staff answer seen under the ticket lock. The worker compares message numbers even when jobs are queued out of order. The cancellation takes effect after commit and lasts a day, independently of the answer counter. Pending mail from 0.1.x checks its own counter. A new answer or a customer marking the answer seen supersedes it. A failure to cancel never undoes a saved reply or its files.

During an upgrade the panels wait for the fields migration. Account removal still clears existing ticket content. A worker with a custom notification context cannot use the old mail queue while waiting for the notification tables. The notification editor requires explicit permissions and refuses writes during impersonation.

- **One mail for a turn.** Three answers in five minutes are one. An answer more than an hour after the last one has a mail of its own, although the turn is the same: "we look into it" is often followed by "it works now", and nobody would know.
- **Of replies in a ticket staff get one mail in ten minutes.** Closing and replying in turn would else send one each time. The first goes at once. The next one waits until the ten minutes are over and isn't left out, unless staff answered meanwhile.
- **A newer mail takes the place of one that still waits** about the same in the same ticket. Else a slow queue would send two after an answer, a reply and an answer, or to somebody who got a ticket twice.
- No subject, text, category or name of a workspace: a mailbox is read by others, and mail stays when access ends.
- A button is the normal address of the page. It opens nothing by itself: they sign in, and the rule is asked.
- **Whether they may see it is asked when the mail is sent**, not when it is queued. A colleague is asked for `tickets.answer` then. Nor is it sent when the ticket went on meanwhile: when it was answered, replied to, given to another or closed.
- **The mail about an answer is also sent when staff closed the ticket since**: the mail about closing is optional, so without it the customer never hears that there is an answer. It then says that the ticket is closed, and how to go on: write in it, or open a new one when the days to reopen are over. When the customer closed it, or wrote after the answer, they have been there, and it isn't sent.
- To customers in the language they last wrote in, to staff in the default of the panel. Without this an Indonesian customer gets an English mail when an English colleague answers: a mail takes the language of who causes it (`src/Mail/CustomerMail.php:39`, tried), and a job can't read what a customer chose in their panel (tried).
- Signed with the name of the panel of who gets it: that of customers for an answer and the end that comes, that of staff for the others.
- Who answers such a mail reaches nobody here. It says so in one line.

## 9. Screens

Both use the components of Sunrice Admin, so they look like the panels, dark mode included. Both panels show the state with a label and an icon, amber when staff have to answer and grey otherwise, and keep replying separate from marking a ticket done. Everything works on a phone 360 pixels wide: a list becomes rows with a line and its name for each column, and the form stays under the conversation.

**What is typed isn't lost.** Following a link, reloading or closing the page with something typed or a file chosen asks first, on both sides, and never after it was sent. So does a customer's **Mark as done**, since the box for a reply goes away with it when a closed ticket can't be opened again. For staff what is typed stays. No shortcut sends a message: that can't be undone. The server checks a form, and its answers stand at the fields. What was typed and chosen stays.

**A long ticket** shows its last 100 messages, and 100 more with each "Show older messages", on both sides. For customers only what they may read is counted, so nothing tells that there is a note.

**Customers: Help** (*Bantuan*), at `tickets` in the panel. The plugin takes another path. The list with subject, number, state and day. A form: about what (their workspaces and "My account"), category, subject, message, files. One ticket: the conversation, the reply, "Close".

**Staff: Tickets** (*Tiket*)

- *List*: a tab for each state and one for all, each with how many it has with this search and these filters. "To answer" first, who waits longest on top. The other filters are behind one button: mine, nobody's, category, priority. All of it is in the address. Search by number, subject, name and email address, not in messages: that would be slow, and would need an index of its own. Who searches finds tickets in every state. Above the list is how many wait, and how long the first one does, whatever the filters say.
- *One ticket*: the conversation with notes in another colour and with a label, two separate boxes for an answer and for a note, so nobody sends one as the other. While a note is typed and not saved, no answer goes out. Under the answer are the names of who can read it. Beside it: opener, workspace, its owner, **the name of the owner's plan**, assignee, category, priority, other tickets of this person. Links to the customer and the workspace only for who has those permissions of saas.
- *The next one*: an answer goes out alone, or goes on to the next ticket. That is who waits longest after this one, by the filters of the list, and then from the top. A ticket that a colleague has is left out, unless the list was filtered by who has it. What was typed never goes along.
- Who answers a ticket of nobody gets it. Only who may answer can be assigned. Somebody who lost that permission shows as nobody.
- *Dashboard*: a notice with how many wait, for `tickets.answer`.
- The activity log gets who did what with which number, and which of category, priority and assignee changed. No subject and no text.

**The plan.** `tickets.view` shows its name, and the text of the permission says so. Limits, dates and invoices stay on the page of the customer, behind its own permission. In a member's ticket it is the plan of the owner: it is never in a page of customers.

**Indonesian** follows the voice guide and word list of saas. It is written for the screen, as a good Indonesian product would say it, and not translated word by word: friendly, professional, short, the result first, one to three words on a button. Names: *Bantuan* (customers), *Tiket* (staff), *Buat tiket*, *Balas*, *Tandai selesai*, *Catatan internal*, *Ditangani oleh*, *Tiket saya*, *Belum ditangani*, *Lampiran*, *Prioritas: Tinggi, Normal, Rendah*, *Akun saya*. A test asks that every text has a line with the same placeholders. Another one asks that no line gives a text of the panels or of saas another meaning: all packages share one list of words, and "Message" is the text of a bank transfer there. For the same reason the words are only loaded when one of the two plugins is on a panel. An app that only installed the package keeps its own.

**Later, without a change in saas: "all tickets" for a member.** One table with one column, `member_id`, with a foreign key to `saas_members` that cascades, and a switch for the owner on the page Help. It ends with the membership and doesn't come back with a new invitation (tried). It earns its place when somebody asks.

## 10. What it needs from the other packages

### There, and enough

| Needs | Given by |
|---|---|
| Pages and a menu item in the customer panel | `Panel::plugin()` in the app's `configure()`: `src/CustomerPanelProvider.php:68`, `admin:src/Panel.php:476`. Their routes get the guard, the check for ready, for verified and for locked by themselves: `src/CustomerPanelProvider.php:67`, `admin:src/PanelRoutes.php:103`. Tried |
| Pages, permissions, settings and a notice for staff | `admin:src/Panel.php:770`, `:611`, `:809`, `:535` |
| No role has them by itself, and granting one sends an alert | `defaultRole('administrator', ['!tickets.*'])` and `privilegedPermissions()`: `admin:src/Panel.php:732`, `:974` |
| Permissions survive single tenant | Leave the plugin **out**, as `src/Saas.php:43` does. Added empty, the permissions are deleted from every role (`admin:src/Actions/Permissions/SyncPermissions.php:38`, tried). So `Tickets::staff($panel)` does the same |
| Staff things never in the customer panel | A named panel that has any doesn't start: `admin:src/Panel.php:1364` |
| Which workspaces somebody belongs to, and their role | `Workspace::accessibleTo()` and `roleOf()`: `src/Workspaces/Workspace.php:116`, `:124`. None for a locked or unverified person |
| Whether somebody impersonates | `admin:src/Users/Impersonation.php:55` |
| Anonymizing | The event `account:src/Events/Anonymized.php:19`, sent inside its transaction (`account:src/Profiles/Actions/AnonymizeAccount.php:90`) |
| Files without `fpassthru()`, and the log | `admin:src/Support/FileStream.php:35`, `admin:src/Activity/ActivityLog.php:63` |
| React pages in both panels | `admin:src/Panel.php:1085` |

### Missing, and the smallest change

All four are in `sunrice/saas`, add to it, and say nothing of tickets. Nothing is needed in `sunrice/admin` or `sunrice/account`.

| Missing | Today | Change |
|---|---|---|
| "May this person be a customer now?", outside a request and without a workspace | `Access::person()` is internal (`src/Workspaces/Access.php:31`), and `letsIn()` is private | `Saas::isCustomer(?Authenticatable $user): bool`, used by `letsIn()` too |
| The name of somebody's plan | `Subscription` and `Product` are internal (`src/Plans/Subscription.php:49`, `src/Plans/Product.php:30`). `Allowance` has limits only | `Allowance::planName(): ?string` |
| Pictures drawn again, a private disk, sending safely | `ProofFiles` is internal, says its errors about the field `proof`, reads the size for proofs, and stores and sends for an invoice (`src/Billing/ProofFiles.php:59`, `:186`, `:201`, `:224`) | Move what is not about proofs to a public `Support\PrivateFiles`, which a class for each kind of file extends: take, store, respond, delete. `ProofFiles` is one. A copy would mean fixing the next bad picture twice |
| The mail with the brand, names as text, and "is it still true?" | `CustomerMail` is internal (`src/Mail/CustomerMail.php`). A subclass from another package works (tried) | Mark it public. Not a line of code changes |

### Looked at and not used

| Way | Why not |
|---|---|
| A ticket as an entity (`Saas::entity()`) | It would count as something a plan limits: the second ticket was refused with "This workspace cannot take more" (tried). All members would see all, and the workspace could not be deleted |
| `CustomerResource` | It is a table and a form with routes for editing, export and bulk actions. A conversation needs none, and each would have to be closed. Its rule also needs a signed-in person, and a mail has none. Saas has pages of its own too, for plan and invoices |
| `CustomerLink` for files | It needs a resource, and its address can be used for a while. A page behind the sign-in asks each time |
| Edit locks of Admin | The check on the last message is enough, and needs no page that stays connected |
| Tools for AI agents | None in version 1, for either side. So no note can leave through one |

### The test of the app

`Isolation::panel()` fails for routes it has no case for (`src/Testing/PanelIsolation.php:873`). An app with tickets says `covered: ['tickets.*']` (tried: fails without, passes with). The package tests those pages itself, with its own list of people.

## 11. Adding it to an app

```php
// The staff panel
return Tickets::staff(Saas::staff($panel)->path('admin'));

// The customer panel, in configure()
$panel->path('app')->plugin(TicketsCustomerPlugin::make());
```

Then `migrate`, `sunrice:assets`, and turn it on in Settings → Tickets. The scheduler runs `tickets:tick` every hour. In single tenant it only finishes the removal of a person. Until `migrate` has run, the pages are not found and the rest of the app works.

## 12. Not in version 1

Chat, answers by mail, articles, scores, SLA clocks and a public API. Also: tools for AI agents, "all tickets" for a member (section 9), a ticket that staff open for a customer, joining two tickets, search in messages, fixed answers, a number beside the menu item (Sunrice Admin has none), and the text in mails.

## 13. Decided by the owner

1. Only the owner sees all tickets of a workspace. "All tickets" for a member is not in version 1.
2. A new owner doesn't see tickets from before the transfer.
3. A ticket can be about the person's own account, without a workspace.
4. Everybody with `tickets.view` sees the name of the plan.
5. Mails never have the text, and there is no switch for it.
6. Anonymizing or deleting a person empties the texts and files of their tickets, also what staff wrote there. The rows stay.
7. Customers read the brand as the sender, and no name of a colleague.
