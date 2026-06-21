# 🌌 NexStore | Shop the Future

NexStore is a premium, full-stack e-commerce web application built using **React 18 (Vite)** and **Supabase (PostgreSQL + Auth)**. It features a dark-themed glassmorphic design system, robust cart state management, order placement, timeline tracking, and a comprehensive administrator panel for inventory, order fulfillment, and user role management.

---

## 🛠️ Technology Stack

| Layer | Technologies | Description |
| --- | --- | --- |
| **Frontend Core** | React 18, React Router v7 | Modern spa architecture with clean declarative routing |
| **Styling** | Vanilla CSS (Premium Dark Theme) | Harmonious colors, glassmorphism, smooth animations, fully responsive |
| **Icons** | Lucide React | Clean, scalable vector iconography |
| **Database & Auth** | Supabase (PostgreSQL) | Secure backend, real-time sync, Row Level Security (RLS) |
| **Notifications** | React Hot Toast | Responsive micro-interaction alerts |

---

## 📦 Project Structure

```
E-Commerce/
├── src/
│   ├── components/       # Reusable UI widgets (Navbar, CartDrawer, ProtectedRoute...)
│   ├── context/          # Global State providers (AuthContext, CartContext)
│   ├── lib/              # Client SDK initialization (Supabase Client)
│   ├── pages/            # Core views (Home, Products, ProductDetail, Cart, Checkout, Orders...)
│   │   └── admin/        # Admin portal pages (Dashboard, Products, Orders, Users)
│   ├── index.css         # Global CSS design tokens and core component styles
│   ├── App.jsx           # App routing and Provider bindings
│   └── main.jsx          # Entrypoint rendering
├── supabase_migration.sql # Database schema, RLS policies, and Seed data script
└── .env                  # Environment configuration
```

---

## 🚀 Setup & Installation Instructions

Follow these simple steps to set up and run NexStore locally.

### Step 1: Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### Step 2: Configure Environment Variables
Verify your `.env` file exists in the root directory and contains the correct Supabase keys:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-api-key
```

### Step 3: Run Database Migrations
Since Supabase runs PostgreSQL in the cloud, you must run the schema migrations to create the tables, RLS policies, and seed products:
1. Open the [Supabase Dashboard](https://supabase.com/dashboard).
2. Select your project: `dclujbnqrffqbraxnmnp`.
3. Go to the **SQL Editor** tab on the left sidebar.
4. Click **New Query** -> **Blank Query**.
5. Copy the entire contents of the `supabase_migration.sql` file in this repository and paste it into the editor.
6. Click **Run** at the bottom right. This will create all 6 tables (`profiles`, `categories`, `products`, `cart_items`, `orders`, `order_items`), set up secure RLS policies, and seed the store with initial products.

### Step 4: Run the Development Server
Launch the local development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## 🔑 Setting Up an Admin User

By default, any new user who signs up through the frontend is assigned the `'user'` role. To access the **Admin Panel** (`/admin`):
1. Register a new account on the NexStore sign-up page (`/login`).
2. Open the **SQL Editor** on your Supabase dashboard.
3. Create a new query, paste the SQL below (replace with your account's email), and run it:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'your_registered_email@example.com';
   ```
4. Refresh the web application. You will now see the **Admin Panel** link in your navigation dropdown menu and can manage products, fulfill orders, and promote other users.

---

## 💎 Design & Visual Highlights

- **Vibrant Modern Accents**: Sleek HSL electric-violet primary gradients combined with neon cyan.
- **Glassmorphism**: Translucent card panels with premium backdrop blurs and subtle borders.
- **Responsive Layout**: Fluid grids automatically adapting from mobile viewports to widescreen desktops.
- **Smooth Animations**: Animated order timeline tracker, bounce-in modal forms, and hover states.
