# TokenSphere Frontend

Welcome to **TokenSphere** - a modern social networking platform that blends community features, private messaging, and a gamified credit system. This repository contains the source code for the **frontend** of TokenSphere, built with **React 18**, **Vite**, **Tailwind CSS**, and **shadcn/ui** components. It provides users with a polished interface to interact with the TokenSphere ecosystem and communicates with the backend API via a simple apiFetch helper.

## 🧭 Overview

TokenSphere aims to be more than just another social network. It lets people create and join **communities**, share posts, create polls and events, chat privately, and transfer internal credits. Admins can monitor activity, manage users and communities, and enforce platform policies. Credits are platform-only points used for rewards and engagement - they **are not a blockchain token**, cannot be traded externally, and have no real-world value.

### ✨ Key Features

#### For General Users

- **Secure Authentication** - Sign up or log in using an email and password. Sessions persist via localStorage so you stay logged in across refreshes.
- **Profile Management** - Edit your display name, avatar, bio and privacy settings from the Settings page.
- **Social Feed** - Post text content (with optional media), delete your own posts, like or unlike posts, and see a personal feed of recent activity.
- **Communities** - Create new communities, join or leave existing ones, and view a community‑specific feed. Communities can require a minimum credit balance to join (the balance isn't deducted).
- **Polls & Events** - Within a community you can create polls (with multiple options and durations) and schedule events (with title, description, date/time, duration and location).
- **Private Messaging** - Start one‑on‑one conversations, search your contacts, and see message history. Messages are delivered instantly and marked by sender/receiver.
- **In‑Chat Credits** - From within a chat you can **send** or **request** credits using a tabbed dialog. Validation prevents negative amounts or sending more than your balance.
- **Internal Wallet** - Each account has a balance of internal credits (called _TokenSphere Tokens_). View your current balance, total tokens sent and received, and the full transaction history. Use the _Send Tokens_ dialog to transfer credits to other users.

#### For Admins

Administrators have an extra dashboard accessible only to accounts with the admin role. Admins can:

- View global statistics (total users, posts, communities and transactions).
- See lists of recent users and recently created communities.
- Navigate to **Users** and **Communities** management pages to view, suspend or ban accounts, and lock or disable communities. Private messages remain end‑to‑end encrypted - there is _no_ UI or API to view message content.

## ⚙️ Technology Stack

| Technology          | Purpose                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| **React 18**        | The main UI library for building components and managing state                        |
| **Vite**            | Lightweight build tool and dev server for instant reloads                             |
| **Tailwind CSS**    | Utility‑first CSS framework for rapid styling and responsive layouts                  |
| **shadcn/ui**       | Opinionated set of pre‑built React components used throughout the UI                  |
| **lucide-react**    | Icon library for consistent, beautiful SVG icons                                      |
| **Sonner**          | Notification/toast library used to provide instant feedback to the user               |
| **date-fns**        | Helper library for formatting dates and computing relative times                      |
| **apiFetch helper** | Wraps the native fetch to add a base URL, parse JSON responses and throw clear errors |

## 🛠 Getting Started

These instructions assume you've already cloned this repository and have [Node.js](https://nodejs.org/) installed.

- **Install dependencies**

\# in the project root  
npm install

- **Set environment variables**

Create a .env file in the root of the project and define the following variables:

\# base URL for the backend API (e.g. <http://localhost:5000>)  
VITE_API_BASE_URL=<http://localhost:5000>  
<br/>\# optional: API key for the quote‑of‑the‑day feature on the home page  
VITE_API_NINJAS_KEY=&lt;your_api_ninjas_key&gt;

The VITE_API_BASE_URL tells the frontend where to send API requests. The quote‑of‑the‑day integration uses an external service; without a key the component simply displays an error message.

- **Run the development server**

npm run dev

Vite will start on localhost:5173 by default and automatically reload when you edit files. Make sure your backend API is running at VITE_API_BASE_URL so the frontend can authenticate users and fetch data.

- **Build for production**

npm run build

The build command creates an optimized production bundle in the dist/ folder. You can preview it locally using npm run preview.

## 🧑‍💼 Roles and Flows

### 👤 Regular User Flow

- **Sign Up or Log In** - New users register with a unique email and password. On sign up they choose a user or admin role (admin accounts should be created carefully on the backend). After logging in, a token is stored in localStorage to persist the session.
- **Create or Join Communities** - Users can browse communities, join those that match their interests (subject to any credit requirements), or create new ones with custom names, descriptions and optional minimum credit thresholds.
- **Share and Interact** - Within communities, users post updates, create polls, schedule events, like others' posts and comment on content (if implemented on the backend). The dashboard aggregates a personalized feed.
- **Chat Privately** - The messaging interface lists contacts, supports search and displays conversation history. Users can send messages and (optionally) send or request credits directly in the chat.
- **Manage Credits** - Users view their current credit balance and transaction history in the Wallet page. They can send credits to friends or request credits, subject to sufficient balance and validation rules enforced by the backend.

### 👨‍💼 Admin Flow

Admins access an **Admin Dashboard** with extra tabs:

- **Overview** - Summary cards show total users, posts, communities and transactions. Recent user and community creation is listed below.
- **Users Management** - Admins can view all user accounts, temporarily suspend accounts or ban them permanently.
- **Communities Management** - Admins can lock or remove communities. Private messages remain inaccessible even to administrators to preserve user privacy.

## 📁 Project Structure

The frontend source lives in the src/ directory. Notable folders include:

- **components/** - Reusable components such as app-sidebar, community-content, messages-interface, forms and dialogs. UI primitives live in components/ui/ as part of the shadcn/ui library.
- **pages/** - Top‑level pages that map to routes (e.g. Home.jsx, Dashboard.jsx, Communities.jsx, CommunityPage.jsx, Messages.jsx, Profile.jsx, Settings.jsx, Wallet.jsx, and admin pages under pages/admin/).
- **hooks/** - Custom hooks like use-toast (deprecated in favour of Sonner toasts) and any other stateful utilities.
- **lib/** - Contains helper functions such as api.js, which configures the API base URL and wraps fetch with JSON parsing and error handling.
- **assets/** - Static assets such as SVG icons.

To see the full page hierarchy, examine the /src/pages directory. Each page uses the AppSidebar component to provide a consistent navigation layout with a collapsible sidebar.

## 📜 Requirements Coverage

The application implements the functional requirements defined in the specification:

- **FR‑U1-U4 (Accounts & Identity)** - Users create accounts, authenticate, reset passwords (backend required), and edit their profile photo, username and bio.
- **FR‑U5-U8 (Social Content)** - Users can create, view and delete posts; see a feed; and like/unlike content.
- **FR‑U9-U12 (Communities)** - Communities can be created, joined/left, and browsed. Members can post, poll and schedule events within communities.
- **FR‑U13-U14 (Private Messaging)** - Direct messaging with message history is available, though encryption is handled server‑side.
- **FR‑U15-U20 (Internal Credits)** - Each user has a wallet with a balance. Users can transfer credits to others (or request credits) and view a detailed transaction history. Transfers validate balances and are also integrated into the chat UI via send/request buttons.
- **Admin Requirements** - Admins have screens to view statistics, see and manage user accounts, and lock or close communities, but cannot read private messages.

## 📢 Notes

- **Backend Required** - This frontend relies on a running backend API that exposes the routes used throughout the code (e.g. /api/users, /api/communities, /api/posts, /api/wallet). See the backend repository for implementation details.
- **Quote API** - The optional quote‑of‑the‑day feature on the home page fetches from [API Ninjas](https://api-ninjas.com/api/quotes) using an API key specified in VITE_API_NINJAS_KEY. Without a key the component will display an error message.
- **Tailwind & shadcn/ui** - Tailwind classes and shadcn/ui components work together to create a responsive, accessible interface. You can further customize the design via Tailwind configuration or by extending shadcn/ui primitives.

Feel free to open issues or discussions for questions, bug reports, or feature requests.
