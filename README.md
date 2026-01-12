# TravelBlueprint

TravelBlueprint is a marketplace for digital travel guides for destinations in India. This project is built with a "free-first" model, allowing users to download free guides and later purchase paid guides.

## Next Steps

Now that the repository is set up, you can proceed with the following steps to get your application running:

1.  **Install dependencies**
2.  **Set up Supabase**
3.  **Set up Cloudinary**
4.  **Set up environment variables**
5.  **Set the admin user**
6.  **Run the development server**

*Scroll down for detailed instructions on each of these steps.*


## Tech Stack

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database & Auth**: Supabase (PostgreSQL + Email/Password Auth)
- **Storage**: Cloudinary (for PDFs and images)
- **Hosting**: Vercel

## Features

### Phase 1: Free-First MVP

- **User Authentication**: Sign up, login, and session management.
- **Admin Role**: A single admin user can manage guides.
- **Admin Panel**:
  - Upload new guides (title, destination, category, price, cover image, PDF, description).
  - Edit, delete, publish, and unpublish guides.
- **User Features**:
  - Browse and filter guides.
  - View guide details.
  - Download free guides after logging in.
  - A dashboard to view downloaded guides and profile details.
- **Security**:
  - Supabase Row Level Security (RLS).
  - Admin-only permissions for guide management.
  - Protected routes for the dashboard and admin panel.

### Phase 2: Paid Guides (Future)

- **Payments**: Razorpay integration for paid guides.
- **Secure Purchase Flow**: Create Razorpay orders, verify payments, and record purchases.
- **Updated User Dashboard**: View purchased guides and download them anytime.
- **Updated Admin Dashboard**: View purchase history and revenue.

## Project Structure

```
/
├── src/
│   ├── app/
│   │   ├── (auth)/         # Auth pages (signin, signup)
│   │   ├── admin/          # Admin panel pages
│   │   ├── dashboard/      # User dashboard
│   │   ├── guides/         # Guide detail pages
│   │   ├── api/            # API routes (upload, download, payment)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── lib/                # Helper files (Supabase, Cloudinary)
│   └── middleware.ts       # Route protection middleware
├── supabase/
│   └── schema.sql          # Supabase DB schema and RLS policies
├── .env.local.example      # Environment variable template
├── next.config.js
├── package.json
└── tsconfig.json
```

## Setup and Installation

*The code for the TravelBlueprint application has been generated in the current directory. The following steps will guide you through setting up the project and deploying it.*

1. **Initialize a Git repository and push the code:**

   - Create a new repository on a Git hosting service (like GitHub, GitLab, or Bitbucket).
   - Initialize a Git repository in the current directory and push the code to your new repository:
     ```bash
     git init -b main
     git add .
     git commit -m "Initial commit"
     git remote add origin https://github.com/your-username/your-repository-name.git
     git push -u origin main
     ```
     *(Note: Replace `your-username` and `your-repository-name` with your actual details.)*
     
     **If the `git push` command fails**, it's likely because your remote repository was created with a default file (like a `README` or `LICENSE`). For this initial push, you can safely overwrite the remote repository with your local project by using the `--force` flag:
     ```bash
     git push -u origin main --force
     ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    *Note: If you are using the Gemini CLI, the dependencies may have been pre-installed.*

3.  **Set up Supabase:**
    - Go to [supabase.com](https://supabase.com) and create a new project.
    - In your project, go to the "SQL Editor" and run the queries from `supabase/schema.sql`.
    - Go to "Project Settings" > "API" and get your Project URL and `anon` public key.

4.  **Set up Cloudinary:**
    - Go to [cloudinary.com](https://cloudinary.com) and create a free account.
    - Find your Cloud Name, API Key, and API Secret in your dashboard.

5.  **Set up environment variables:**
    - Rename `.env.local.example` to `.env.local`.
    - Fill in the values for your Supabase, Cloudinary, and admin credentials.
    - For Phase 2, you will also need to add your Razorpay keys.

    ```env
    NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
    ADMIN_EMAIL=your-admin-email@example.com
    CLOUDINARY_CLOUD_NAME=YOUR_CLOUDINARY_CLOUD_NAME
    CLOUDINARY_API_KEY=YOUR_CLOUDINARY_API_KEY
    CLOUDINARY_API_SECRET=YOUR_CLOUDINARY_API_SECRET
    RAZORPAY_KEY_ID=YOUR_RAZORPAY_KEY_ID
    RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_KEY_SECRET
    ```

6.  **Set the admin user:**
    - After signing up with your admin email, you need to manually set the role to `admin` in the Supabase `users` table. You can do this in the Supabase table editor.

7.  **Run the development server:**
    ```bash
    npm run dev
    ```

## Deployment

This project is designed to be deployed on Vercel.

1.  **Push your code to a Git repository** (GitHub, GitLab, Bitbucket).

2.  **Import the project into Vercel.**

3.  **Configure environment variables:**
    - In your Vercel project settings, add all the environment variables from your `.env.local` file.

4.  **Deploy.** Vercel will automatically detect the Next.js framework and build your project.

## Migration from Free to Paid

The migration to support paid guides is designed to be straightforward.

1.  **Enable Razorpay**:
    - Add your Razorpay keys to the environment variables.

2.  **Update the UI**:
    - The "Buy Guide" button on the guide details page (`src/app/guides/[id]/page.tsx`) is already present but commented out. You will need to implement the client-side logic to call the `/api/payment/order` route and handle the Razorpay checkout process.

3.  **Update Download Logic**:
    - The download API route (`src/app/api/download/[id]/route.ts`) needs to be updated to check the `purchases` table for non-free guides.

4.  **Update User Dashboard**:
    - The user dashboard (`src/app/dashboard/page.tsx`) should be updated to show a list of purchased guides from the `purchases` table.