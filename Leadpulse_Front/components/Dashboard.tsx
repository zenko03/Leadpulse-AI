// This file has been refactored into a modular architecture
// The new Dashboard is located in ./Dashboard/DashboardMain.tsx
// 
// Old structure: 2006 lines in a single file
// New structure: Separated into:
// - Custom hooks for state management (leads, campaigns, analytics, scraping, email)
// - Separate view components (Overview, Leads, Campaigns, Analytics)
// - Shared components (Sidebar, Header)
//
// This maintains backward compatibility by re-exporting the new Dashboard

import DashboardComponent from './Dashboard/DashboardMain';

export default DashboardComponent;
