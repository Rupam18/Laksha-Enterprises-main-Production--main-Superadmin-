# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Application Overview

Laksha Enterprises Frontend is a React (CRA) single‑page app with modular pages for authentication, dashboard analytics, vendors, purchases, vehicles, and more. It uses a shared component library, custom form system with validation, and service layer to communicate with the backend.

### Key Features Completed

- Authentication
  - Modern login page with validation for email/username and password
  - Auth context stores user and tokens; redirects via protected/public routes
  - Sign out from header profile menu clears tokens and returns to login
- Dashboard
  - Loads summary KPIs and recent transactions from APIs (no static data)
  - Quick actions for common flows (new purchase, new sale, etc.)
- Vendors
  - Vendor list with filters, basic stats, outstanding balance summary
  - Vendor detail/edit/create forms (essential fields ready)
  - Delete and navigation actions in table
- Purchases
  - Full purchase create/edit form with live calculations
  - Vehicle selection via dropdown (add vehicle inline in modal)
  - Payment status supported (Pending/Partial/Completed/Overdue)
- Vehicles
  - Manage vehicles with number, driver and meta; used in purchases
- UI/UX
  - Responsive navigation layout, header, sidebar, cards, tables, inputs
  - Shared form and validation utilities across modules

### Functional Flow Highlights

- Login/Signout
  - Users authenticate through `EnhancedLoginPage`. The form validates the identifier (email or username) and password. On success, users are redirected to the dashboard. Signout is available in the header and clears auth state and local storage.

- Dashboard
  - Summary KPIs and recent transactions are loaded from API endpoints. If certain metrics are missing, safe defaults are used. No static figures are shown.

- Vendors
  - The vendor list is loaded from the backend. For each vendor, a purchases summary API is queried to compute totals and outstanding balances. Filters allow quick searching.

- Purchases
  - The purchase form captures vendor, date, transport details, and quantities/prices. It auto‑calculates average weight, total amount, and balance as the user types. Vehicles are selected from a dropdown; an inline modal lets you add a new vehicle without leaving the form.

## Vendor Payment Terms and Payment Model

### Payment Terms (Vendors)

Payment terms describe when the vendor expects payment (e.g., COD, Net 15, Net 30). The UI includes term presets and can be extended to support custom terms. These terms inform the due date and expected payment schedule but do not themselves post financial entries.

Recommended behavior (supported by the current model and easy to extend):

- Store a vendor’s `paymentTerms` (e.g., Net 30) as metadata on the vendor.
- When a purchase is created, derive an expected due date based on the vendor’s terms.
- Use the due date and amounts paid to determine the purchase payment status (Pending, Partial, Completed, Overdue).

### How Vendor Payments Are Represented

There is no separate "vendor payment" entity in the UI right now. Instead, payments are reflected via purchase amounts:

- Each purchase has `totalAmount`, `paidAmount`, and a derived `balanceAmount`.
- The vendor list shows `outstandingBalance`, computed from backend purchase summaries per vendor: `outstanding = totalAmount - paidAmount` (never below zero).
- Payment status per purchase is set to one of: Pending, Partial, Completed, Overdue.

This design keeps the UI simple while still surfacing what matters for operations: how much is owed to each vendor and which purchases need payment follow‑up. If you add a dedicated "Vendor Payments" screen later, it can post payments that update `paidAmount` on related purchases.

### How Purchases Work End‑to‑End

- Select vendor and date.
- Enter transport details. Vehicle is selected from a dropdown; the free‑text vehicle number field has been removed to avoid duplication.
- Enter quantity and total weight. The form auto‑calculates average weight.
- Enter rate per unit; the form calculates total amount.
- Enter any paid amount; balance is auto‑calculated.
- Choose payment status (Pending/Partial/Completed/Overdue) and add optional notes/attachments.
- Submit to create or update the purchase. Lists and vendor summaries reflect the new totals.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
