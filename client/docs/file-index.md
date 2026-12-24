# File Index

This index describes how the project keeps responsibilities modular: API routes and transport are separated from feature-facing API methods, reusable UI is composed from focused components, and shared state and behavior live in hooks, providers, libraries, and utilities.

## docs

### docs/file-index.md

A one-line architectural reference describing the purpose of each file in the project's modular structure.

---

## api

### api/client/authClientApi.js

Defines browser-side authentication and user lookup methods using the shared client API middleware.

### api/client/productClientApi.js

Defines browser-side product retrieval methods, including paginated and searchable listing.


### api/clientMiddleware.js

Provides the browser fetch client abstraction to use with JSON handling, cookie credentials, normalized responses, and retry support.

### api/endpoints/authEndpoints.js

Centralizes URL paths used by authentication API methods.

### api/endpoints/productEndpoints.js

Centralizes URL paths used by product API methods.

### api/endpoints/userEndpoints.js

Centralizes URL paths used by user API methods.

### api/server/authServerApi.js

Defines server-side authentication and user lookup methods with cached reads where applicable.

### api/server/productServerApi.js

Defines server-side product retrieval methods and cached product listing.


### api/serverMiddleware.js

Provides server-side fetch abstraction with incoming cookie forwarding, normalized responses, caching options, deduplication, and retry support.

---

## components

### components/common/Pagination.jsx

Renders reusable pagination controls for callback-based or URL-based navigation.

### components/common/ThemeSelector.jsx

Lets users explicitly select the system, light, or dark theme.

### components/common/ThemeToggle.jsx

Toggles between light and dark themes.

### components/common/button/Button.jsx

Provides a reusable button with configurable visual variants and sizes.

### components/common/button/index.js

Re-exports the shared Button component from its component folder.

### components/common/card/Card.jsx

Provides the base semantic container for composed cards.

### components/common/card/CardContent.jsx

Renders the padded content area within a card.

### components/common/card/CardFooter.jsx

Renders an optional action or footer area within a card.

### components/common/card/CardHeader.jsx

Renders a card's title, description, badge, and optional warning.

### components/common/card/CardImage.jsx

Renders a consistently styled image within a card.

### components/common/card/index.js

Re-exports the card container and its composable subcomponents.

### components/common/dialog/confirmationDialog.jsx

Composes a modal into a confirmation dialog with configurable confirm and cancel actions.

### components/common/dialog/warningDialog.jsx

Composes a modal into an informational warning dialog without action buttons.

### components/common/dropdown/Dropdown.jsx

Implements a composable dropdown menu with controlled state, outside-click handling, and Escape dismissal.

### components/common/dropdown/index.js

Re-exports the dropdown container, trigger, content, and item components.

### components/common/filter/Filter.jsx

Provides a reusable filter-panel layout while leaving filtering behavior to its consumer.

### components/common/filter/index.js

Re-exports the shared Filter component.

### components/common/form/FormDescription.jsx

Renders supporting descriptive text for a form control.

### components/common/form/FormField.jsx

Groups a form control with its label, description, and validation message.

### components/common/form/FormLabel.jsx

Renders a consistently styled label associated with a form control.

### components/common/form/FormMessage.jsx

Renders an accessible validation or error message when provided.

### components/common/form/Select.jsx

Implements a reusable controlled or uncontrolled select with keyboard navigation and typeahead.

### components/common/form/index.js

Re-exports the shared form primitives and Select component.

### components/common/layout/Footer.jsx

Provides a reusable page-footer shell with a centered content container.

### components/common/layout/Header.jsx

Provides a reusable header shell for arranging page-level content.

### components/common/layout/Sidebar.jsx

Provides a simple reusable aside container with a content wrapper.

### components/common/loading/Progress.jsx

Renders an accessible progress bar with optional percentage display.

### components/common/loading/Spinner.jsx

Renders a reusable loading spinner with configurable sizing.

### components/common/loading/index.js

Re-exports the shared Progress and Spinner components.

### components/common/modal/Modal.jsx

Provides a configurable modal shell with optional header, warning, body, and action footer.

### components/common/modal/index.js

Re-exports the shared Modal component.

### components/common/search/Search.jsx

Provides a reusable search input with optional clear control while leaving search behavior to its consumer.

### components/common/search/index.js

Re-exports the shared Search component.

### components/common/sidebar/Sidebar.jsx

Provides responsive, collapsible sidebar state and context for nested sidebar components.

### components/common/sidebar/SidebarItem.jsx

Renders a sidebar link or nested navigation item according to expanded, collapsed, or popup mode.

### components/common/sidebar/SidebarNavigation.jsx

Maps navigation item data into a reusable sidebar navigation list.

### components/common/sidebar/SidebarNavigationContext.jsx

Shares the current sidebar navigation rendering mode with nested items.

### components/common/sidebar/SidebarPopup.jsx

Displays nested sidebar content in a popup that responds to desktop hover and mobile clicks.

### components/common/sidebar/SidebarResponsiveContext.jsx

Detects the viewport mode from the shared breakpoint and exposes it through context.

### components/common/sidebar/SidebarSubmenu.jsx

Renders nested sidebar items under the appropriate navigation mode.

### components/common/sidebar/SidebarToggle.jsx

Provides a button for expanding or collapsing the containing sidebar.

### components/common/skeleton/Skeleton.jsx

Renders a reusable animated placeholder for loading content.

### components/common/table/Table.jsx

Composes table headers and rows from column and data definitions, with optional row selection.

### components/common/table/TableBody.jsx

Maps table data into reusable table rows and passes through selection state.

### components/common/table/TableCell.jsx

Provides a shared table cell that can render either a header cell or a data cell.

### components/common/table/TableHeader.jsx

Maps column definitions into styled table header cells.

### components/common/table/TableRow.jsx

Renders one data row, its cells, and an optional selection control.

### components/common/toast/toast.js

Exposes the application-level toast API by delegating notifications to the configured toast adapter.

### components/layout/CompanyPortalLayout.jsx

Composes the company portal sidebar, shared header, theme controls, and page content.

### components/layout/CompanySidebar.jsx

Defines company portal navigation using the shared collapsible sidebar components.

### components/layout/GovPortalLayout.jsx

Composes the government portal sidebar, header, and page content with layout-level sidebar state.

### components/layout/GovSidebar.jsx

Defines government portal navigation, active-route styling, collapse behavior, and role actions.

### components/map/LocationSearch.jsx

Wraps MapTiler geocoding as a location-search component that reports selected coordinates.

---

## constants

### constants/breakpoints.js

Centralizes the mobile viewport breakpoint used by responsive components.

---

## hooks

### hooks/use-MapRoute.js

Fetches and stores a route from the application route endpoint.

### hooks/use-MapTiler.js

Initializes and manages a MapTiler map with start and destination geocoding controls.

### hooks/use-currentLocation.js

Reads the browser's current geolocation and exposes coordinates or an error.

### hooks/use-cursor-pagination.js

Manages cursor-based pagination state and next/previous navigation.

### hooks/use-debouncer.js

Returns a value after it remains unchanged for the configured delay.

### hooks/use-mobile.js

Tracks whether the viewport is below the shared mobile breakpoint.

### hooks/use-native-toast.js

Manages in-memory toast state, subscriptions, dismissal, and delayed removal.

### hooks/use-offset-pagination.js

Manages page-and-limit pagination state, page navigation, and visible item ranges.

### hooks/use-selection.js

Provides reusable item selection state and single-item or select-all actions.

### hooks/use-socket.js

Exposes the Socket.IO connection and event helpers supplied by SocketProvider.

---

## lib

### lib/apiCollection.js

Collects authentication and user endpoint paths under a centralized API registry.

### lib/role-context.jsx

Provides shared user-role state, role predicates, and role update helpers.

### lib/socket/socket-client.js

Creates isolated Socket.IO connections and manages the optional shared connection.

### lib/socket/socket-events.js

Centralizes example event names for collaborative-editor socket communication.

### lib/toast/adapters/react-hot-toast.js

Adapts the React Hot Toast API to the application's common toast interface.

### lib/toast/adapters/sonner.js

Adapts the Sonner API to the application's common toast interface.

### lib/toast/config.js

Selects and registers the configured toast-library adapter.

### lib/toast/index.js

Exposes the toast API and adapter registration and lookup functions.

### lib/toast/toast-adapter.js

Stores and returns the active toast adapter through a shared adapter registry.

### lib/utils.js

Combines conditional class-name construction with Tailwind class conflict merging.

---

## providers

### providers/socket-provider.jsx

Creates and distributes a Socket.IO connection and its connection status to child components.

### providers/theme-provider.jsx

Wraps next-themes to make theme state and theme switching available to client components.

---

## utils

### utils/DateTimeFormat.js

Provides date, date-time, and relative-time formatting helpers.

### utils/mapMarker.js

Adds or replaces a keyed MapTiler marker on a map.

### utils/mapRoute.js

Draws or updates a GeoJSON route layer and fits the map to its bounds.

### utils/retry.js

Provides configurable exponential-backoff retries and helpers for retryable methods and response statuses.
