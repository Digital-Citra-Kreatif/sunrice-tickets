# Changelog

## 0.2.3 (2026-12-31)

Run `php artisan sunrice:assets` after updating. There is nothing to migrate.

- Customers see **Replied** (*Sudah dibalas*) when staff reply. The ticket keeps its `answered` state.
- In Indonesian, both panels show **Ditutup** for closed tickets and the new ticket form asks for **Pesan Anda**. These labels stay the same when other packages share the panel dictionary.

## 0.2.2 (2026-12-31)

Run `php artisan sunrice:assets` after updating. There is nothing to migrate.

- **The list of tickets has tabs with counts**: To answer, Waiting for the customer, Closed and All. The counts follow the search and the filters. Who handles it, the category and the priority are together under **Filters**. The tab, the search and the filters are in the address.
- When nothing matches, the list offers **Clear filters**, and its foot says which tickets of how many it shows.
- On a phone every value in a list has its label. The subject is the link and no longer the whole row, so text in a row can be selected. The category has a column of its own.
- Buttons follow the brand colour of the panel. High priority is amber instead of red, and answered and closed tickets are grey: amber is what waits for staff.
- Dates and times read "29 Dec 2026, 23:30" in English, as in the rest of the panel.
- A new ticket and the page of a ticket have a link back to the list. The form for a new ticket has the width of the panel's other forms.
- In Indonesian the subject is "Subjek" everywhere, also in **Settings → Email notifications**.

## 0.2.1 (2026-12-30)

Update with `composer update sunrice/tickets sunrice/notifications sunrice/admin`, then `php artisan sunrice:assets`. There is nothing to migrate.

- **A half-written ticket, reply, answer or note isn't lost by accident.** Following a link, reloading or closing the page with something typed or a file chosen asks first, for customers as it did for staff. After it was sent nothing is asked. **Mark as done** also asks a customer first when a reply is typed and not sent. This needs Sunrice Admin 0.8.31.
- **What is missing is said at the field**, in the panel's language and for all fields at once, instead of in a bubble of the browser. Required fields have a red `*`, the first one that was refused gets the focus, and the text and the chosen files stay.
- **Send answer** and **Send, then the next one** can be pressed while the answer is empty, and then say what is missing. Choosing a file no longer clears the errors of the other fields.
- **Settings → Email notifications** has names in the panel's language for the recipients and for the ticket number and closing date that a mail can have. When several active notifications use the same event, it says that only the first that matches is sent. Saved notifications keep their names. This needs Sunrice Notifications 0.1.2 or later in the 0.1 series.

## 0.2.0 (2026-12-29)

Pause queue workers, run `composer require sunrice/tickets:^0.2`, then run `php artisan migrate` and `php artisan sunrice:assets` before resuming traffic and restarting workers. Keep the application key unchanged and leave the cache intact. Pending answer mail from 0.1.x still uses its own counters.

- Apps can offer optional choices on the new ticket form. Both panels check access again before showing a selected value.
- Status badges now pair icons with text. The reply and completion actions are easier to tell apart in both panels.
- Ticket mail requires Sunrice Notifications 0.1.1 or later in the 0.1 series. The five existing notices stay on by default. Staff can enable a sixth notice for tickets closed by staff or the scheduler. Delivery checks access and the destination again, including on retry.

## 0.1.1 (2026-12-25)

Update with `composer update sunrice/tickets sunrice/account`, then `php artisan sunrice:assets`. There is nothing to migrate.

- **An answer is told also when staff close the ticket right after it.** The customer still gets the mail, which says that the ticket is closed and how to go on. When the customer closed it, or wrote again, there is none.
- **A long ticket** opens with its last 100 messages, and a button shows older ones, for customers and staff.
- `tickets:tick` and the list of colleagues read far fewer rows.
- A `config/sunrice-tickets.php` with only some of the keys keeps the defaults of the others.
- Composer refuses `sunrice/account` below 0.3.16.
- "Send, then the next one" can only be pressed when there is an answer, as "Send answer". Under the answer it now says "Can be read by", and the label of an internal note is easier to read.
- The README says how to remove the package.

## 0.1.0 (2026-12-25)

The first release: support tickets between the customers and the staff of an app on Sunrice SaaS.

- **Help** in the customer panel: the list, a new ticket about a workspace or the account, the conversation, a reply and closing. Who opened a ticket sees it while they belong to the workspace, and so does the owner of the workspace from when it was opened.
- **Tickets** in the staff panel: who waits longest first, search and filters, answers and internal notes, going on to the next one, category, priority and who does it, a label on what staff wrote that no customer can have, a notice on the dashboard and lines in the activity log. Two permissions, that no role gets by itself.
- **Files** with a message, from customers and staff: pictures are drawn again, a PDF only leaves as a download, and all are on a private disk.
- **Mails**, without anything of what is in the ticket: a new one, a reply, one that is given to you, an answer, and that it closes soon. One for a turn, in the language of who reads it and with the name of their panel. Of replies in the same ticket staff get one in ten minutes.
- **Closing by itself:** `tickets:tick`, every hour, closes what no customer replies to, and tells them two days before.
- **Removing a person:** when an account is anonymized or deleted, the texts and files of its tickets go and the rows stay. What failed, or was deleted by a query, is cleaned up after about a day.
- **Settings → Tickets:** the switch, categories, a text above the form, files, the address for new tickets, and the days to close and to reopen. Tickets are off until somebody turns them on.
- English and Indonesian.
