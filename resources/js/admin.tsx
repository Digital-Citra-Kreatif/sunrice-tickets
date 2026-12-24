import { definePlugin } from '@imajiner/admin-sdk';
import '../css/admin.css';
import HelpIndex from './pages/Help/Index';
import HelpNew from './pages/Help/New';
import HelpShow from './pages/Help/Show';

definePlugin({
    pages: {
        // Customers
        'Tickets/Help/Index': HelpIndex,
        'Tickets/Help/New': HelpNew,
        'Tickets/Help/Show': HelpShow,
    },
});
