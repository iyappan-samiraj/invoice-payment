# Invoice-Payment Frontend (React + Tailwind CSS)

A React-based frontend application for managing invoices and payments, consuming the REST API provided by the `invoice-payment-backend`. It features CRUD operations, pagination, search, sort, and a responsive UI built with Tailwind CSS.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Technologies Used](#technologies-used)

## Features

*   **Invoice Management:** Create, read, update, delete, and list invoices.
*   **Payment Management:** Create, read, update, delete, and list payments.
*   **Invoice-Payment Linking:** Payments are linked to invoices, and invoice details can show related payments.
*   **List Endpoints:** Paginated, searchable, and sortable list views for both invoices and payments.
*   **Responsive UI:** Built with Tailwind CSS for a responsive design.
*   **Modals:** Create/edit forms are presented in modal popups.
*   **Tab Navigation:** Switch between Invoice and Payment views using tabs.
*   **API Integration:** Communicates with the backend API using Axios.
*   **Error Handling:** Displays API errors to the user.

## Prerequisites

*   **Node.js:** Version 18.x or higher.
*   **npm:** Version 8.x or higher (usually comes with Node.js).
*   **Backend API:** The `invoice-payment-backend` server must be running and accessible (e.g., `http://localhost:3001`).

## Installation

1.  **Clone the repository (if applicable) or ensure you have the project files:**
    ```bash
    # If you have a separate frontend repo:
    # git clone <frontend-repo-url>
    # cd invoice-payment-frontend-cdn
    # For this specific case, you likely already have the files from the previous steps.
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Configuration

1.  **Environment Variables:** Create a `.env` file in the project root (next to `package.json`) to specify the backend API URL.
    ```
    REACT_APP_API_BASE_URL=http://localhost:3001
    ```
    *   Replace `http://localhost:3001` with the actual URL where your backend server is running.
    *   This variable is used by `src/services/api.ts` to configure the base URL for API requests.

## Running the Application

1.  **Start the development server:**
    ```bash
    npm start
    ```
    The application should start on `http://localhost:3000` by default.

2.  **Access the Application:** Open your web browser and navigate to `http://localhost:3000`.

## Project Structure
```
invoice-payment/
├── public/
│ └── index.html # Main HTML file, includes Tailwind CSS via CDN
├── src/
│ ├── components/ # React UI components
│ │ ├── Invoice/
│ │ │ ├── InvoiceForm.tsx # Form for creating/editing invoices
│ │ │ ├── InvoiceList.tsx # List view for invoices with CRUD, pagination, search, sort
│ │ │ └── InvoiceModal.tsx # Modal wrapper for InvoiceForm
│ │ ├── Payment/
│ │ │ ├── PaymentForm.tsx # Form for creating/editing payments (pre-populates invoice currency)
│ │ │ ├── PaymentList.tsx # List view for payments with CRUD, pagination, search, sort
│ │ │ └── PaymentModal.tsx # Modal wrapper for PaymentForm
│ │ └── Layout.tsx # Main layout component (header, footer)
│ ├── services/ # API service layer
│ │ ├── api.ts # Axios instance configuration
│ │ ├── invoiceService.ts # Invoice API calls
│ │ └── paymentService.ts # Payment API calls
│ ├── types/ # TypeScript type definitions
│ │ ├── Invoice.ts # Invoice type interface
│ │ └── Payment.ts # Payment type interface
│ ├── App.tsx # Main application component (handles routing/tabs)
│ ├── index.tsx # Entry point, wraps App with Redux Provider (if Redux was used)
│ └── index.css # Main CSS file (minimal, Tailwind is via CDN)
├── package.json # Project metadata and dependencies
├── package-lock.json # Locked dependency versions
└── README.md # This file


## Technologies Used

*   **React:** JavaScript library for building user interfaces.
*   **TypeScript:** Superset of JavaScript that adds static typing.
*   **Tailwind CSS:** Utility-first CSS framework (loaded via CDN).
*   **Axios:** Promise-based HTTP client for making API requests.
*   **React Modal:** Library for managing modal dialogs (optional dependency added).