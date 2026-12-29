<?php

declare(strict_types=1);

return [
    // Stable field name => class implementing TicketSelect.
    'fields' => [],

    /*
     * Where the files in tickets are kept: a disk that the web server can't
     * hand out by itself, and how large one can be. PHP has limits of its own
     * (upload_max_filesize, post_max_size), and the smallest counts.
     */
    'files' => ['disk' => 'local', 'max_kilobytes' => 5120],
];
