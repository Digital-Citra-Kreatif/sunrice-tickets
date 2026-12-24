import { definePlugin } from '@imajiner/admin-sdk';
import '../css/admin.css';
import HelpIndex from './pages/Help/Index';
import HelpNew from './pages/Help/New';
import HelpShow from './pages/Help/Show';
import StaffIndex from './pages/Staff/Index';
import StaffShow from './pages/Staff/Show';

definePlugin({
    pages: {
        // Customers
        'Tickets/Help/Index': HelpIndex,
        'Tickets/Help/New': HelpNew,
        'Tickets/Help/Show': HelpShow,
        // Staff
        'Tickets/Staff/Index': StaffIndex,
        'Tickets/Staff/Show': StaffShow,
    },
});
