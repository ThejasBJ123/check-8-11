# AgriGenius AI
#############################################
Welcome to AgriGenius AI, a modern web application designed to empower farmers with AI-driven tools and insights.

## 🚀 Getting Started

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

### Prerequisites

- Node.js (v18 or newer)
- npm, pnpm, or yarn

### Environment Variables

The application uses Genkit for its AI features, which requires a Google AI API key.

1.  Create a file named `.env` in the root of the project.
2.  Add your Google AI API key to this file:

```
GOOGLE_API_KEY=your_google_ai_api_key_here
```

### Installation

Install the project dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

### Running the Development Server

To run the main application:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

### User Credentials

The application has three user roles with pre-configured credentials for demonstration purposes:

-   **Admin**
    -   **Email:** `admin@gmail.com`
    -   **Password:** `123456`
-   **Agent**
    -   **Email:** `agent@gmail.com`
    -   **Password:** `123456`
-   **Farmer**
    -   You can create a new farmer account through the **Register** page.

## ✨ Features

-   **Role-Based Authentication**: Secure access for Farmers, Agents, and Administrators.
-   **AI-Powered Tools**:
    -   **Crop Recommendation**: Get suggestions for the best crops to plant based on your location.
    -   **Smart Farming Suggestions**: Receive AI-driven advice on irrigation, fertilization, and pest control.
-   **Dashboards**: Customized dashboards for each user role to manage their activities.
-   **Responsive Design**: A modern, professional interface that works on all devices.

## 🛠️ Built With

-   **Framework**: [Next.js](https://nextjs.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [ShadCN/UI](https://ui.shadcn.com/)
-   **AI**: [Google Genkit](https://firebase.google.com/docs/genkit)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Forms**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
addd 