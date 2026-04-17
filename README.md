# 🌐 ConnectX — A Full-Stack Professional Networking Platform

## Overview

**ConnectX** is a full-stack social networking application inspired by LinkedIn, built from the ground up as a modern, production-grade MERN-stack project. It enables users to register, build rich professional profiles, publish media-rich posts, engage through comments and likes, discover other professionals, and manage a connection network complete with request/accept workflows. The application also includes unique features like **auto-generated PDF resumes** from profile data and **real-time feed filtering** based on accepted connections.

The project is structured as a **monorepo** with two independent applications — a **Node.js/Express REST API** backend and a **Next.js 16 + React 19** frontend — communicating over HTTP via Axios and Redux Toolkit async thunks.

---

## 🏗️ Architecture at a Glance

```mermaid
graph TD
    subgraph Frontend ["Frontend — Next.js 16 / React 19"]
        Pages["Pages Router (SSR + CSR)"]
        Redux["Redux Toolkit Store"]
        Axios["Axios HTTP Client"]
        Layouts["Layout System (User / Dashboard / Admin)"]
    end

    subgraph Backend ["Backend — Express.js 5"]
        Routes["Express Router"]
        Controllers["Controllers (User + Post)"]
        Multer["Multer File Uploads"]
        PDFKit["PDFKit Resume Generator"]
    end

    subgraph Database ["Database — MongoDB"]
        Users["Users Collection"]
        Profiles["Profiles Collection"]
        Posts["Posts Collection"]
        Comments["Comments Collection"]
        Connections["Connections Collection"]
    end

    Pages --> Redux
    Redux --> Axios
    Axios -->|REST API| Routes
    Routes --> Controllers
    Controllers --> Multer
    Controllers --> PDFKit
    Controllers -->|Mongoose ODM| Users
    Controllers -->|Mongoose ODM| Profiles
    Controllers -->|Mongoose ODM| Posts
    Controllers -->|Mongoose ODM| Comments
    Controllers -->|Mongoose ODM| Connections
```

---

## 🛠️ Technology Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | — | JavaScript runtime |
| **Express.js** | v5.2 | Web framework & REST API |
| **MongoDB** | — | NoSQL database |
| **Mongoose** | v9.1 | ODM for schema modeling & queries |
| **bcrypt** | v6.0 | Password hashing (10 salt rounds) |
| **Multer** | v2.0 | Multipart file uploads (images, videos, CVs) |
| **PDFKit** | v0.17 | Dynamic PDF resume generation |
| **crypto** | — | Token generation (32-byte hex tokens) |
| **CORS** | v2.8 | Cross-Origin Resource Sharing |
| **dotenv** | v17.2 | Environment variable management |
| **nodemon** | — | Hot-reload dev server |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | v16.1 | React meta-framework (SSR, Pages Router) |
| **React** | v19.2 | UI component library |
| **TypeScript** | v5 | Type-safe JavaScript |
| **Redux Toolkit** | v2.11 | Global state management |
| **React-Redux** | v9.2 | React bindings for Redux |
| **Axios** | v1.13 | HTTP client for API calls |
| **Tailwind CSS** | v4.1 | Utility-first CSS framework |
| **PostCSS** | v8.5 | CSS processing pipeline |
| **ESLint** | v9 | Code linting & quality |

---

## ✨ Feature Breakdown

### 1. 🔐 Authentication System
- **Registration** with name, email, username, and password
- **bcrypt** password hashing with 10 salt rounds
- **Token-based authentication** — 32-byte random hex tokens generated via `crypto.randomBytes()`
- Tokens stored directly on the User document for stateless API auth
- Duplicate email and username validation on registration
- Auto-creation of an empty Profile document upon user registration

### 2. 👤 User Profile Management
- **Rich profile schema** with:
  - Bio & current position (headline)
  - Skills (stored as string array)
  - Past work experience (company, position, years) — embedded sub-documents
  - Education history (school, degree, field of study) — embedded sub-documents
  - Profile picture & background/cover image
  - Uploaded CV/resume file
- **Multi-file upload** via Multer — supports simultaneous profile picture, background image, and CV upload in a single request
- **Profile upsert endpoint** — unified create/update with Bearer token or body token support
- **Public profile viewing** by username (dynamic route `[username].jsx`)

### 3. 📝 Posts & Social Feed
- **Create posts** with text content and optional media (image or video) upload
- **Media-aware rendering** — the feed intelligently renders `<img>` or `<video>` elements based on the stored `fileType` field
- **Like system** — increment-based likes on posts
- **Comment system** — full CRUD for comments (create, read, delete) with author verification
- **Feed filtering** — the dashboard uses a smart algorithm that filters posts to show only:
  - Your own posts
  - Posts from accepted connections
- **Social sharing** — one-click share to Twitter/X with pre-filled text and URL
- **Post deletion** with ownership verification

### 4. 🤝 Connection/Networking System
- **Send connection requests** to other users
- **View incoming connection requests** with sender profile info
- **View sent connection requests** with recipient profile info
- **Accept or reject** connection requests (tri-state: `null` → pending, `true` → accepted, `false` → rejected)
- **View all accepted connections** with populated user data
- **Duplicate request prevention** — the API blocks sending multiple requests to the same user
- Connections directly influence the **feed algorithm** — only connected users' posts appear in your dashboard

### 5. 📄 Resume / CV System
- **Upload a custom CV** (PDF or other file) via Multer
- **Auto-generate a PDF resume** from profile data using PDFKit if no CV is uploaded, including:
  - Profile picture embedded in the PDF
  - Name, email, username
  - Bio, skills, current position
  - Full past work history
- **Download resume** endpoint that serves the uploaded CV or generates one on-the-fly

### 6. 🔍 Discover & Explore
- **Discover page** listing all user profiles on the platform
- Each profile card shows user info populated from the Profile + User models
- Click-through to view full user profiles

### 7. 📐 Layout System
The frontend uses a **multi-layout architecture**:
- **UserLayout** — wraps all pages with the global Navbar component
- **DashboardLayout** — adds a sidebar/dashboard shell for authenticated pages
- **AdminLayout** — reserved layout for admin-level pages

---

## 🗄️ Database Schema Design

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String username UK
        String email
        String password
        Boolean active
        String profilePicture
        String token
        Date createdAt
    }

    PROFILE {
        ObjectId _id PK
        ObjectId userId FK
        String bio
        String currentPost
        String cvFile
        String backgroundImage
        Array skills
    }

    PROFILE ||--o{ PASTWORK : contains
    PASTWORK {
        String company
        String position
        String years
    }

    PROFILE ||--o{ EDUCATION : contains
    EDUCATION {
        String school
        String degree
        String fieldofStudy
    }

    POST {
        ObjectId _id PK
        ObjectId userId FK
        String body
        Number likes
        String media
        String fileType
        Boolean active
        Date createdAt
        Date updatedAt
    }

    COMMENT {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId postId FK
        String body
    }

    CONNECTION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId connectionId FK
        Boolean status_accepted
    }

    USER ||--|| PROFILE : "has one"
    USER ||--o{ POST : "creates"
    USER ||--o{ COMMENT : "writes"
    USER ||--o{ CONNECTION : "sends"
    POST ||--o{ COMMENT : "has"
```

> **5 Mongoose models** with relationships managed through ObjectId references and Mongoose `populate()`.

---

## 🌍 REST API Surface

### User Routes (13 endpoints)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` | Register a new user + auto-create profile |
| `POST` | `/login` | Authenticate & receive a session token |
| `POST` | `/update_profile_picture` | Upload/update profile picture |
| `POST` | `/user/upsert_my_profile` | Multi-file profile update (picture, background, CV) |
| `POST` | `/user_update` | Update user account data (name, email, username) |
| `GET` | `/get_user_and_profile` | Get authenticated user's profile |
| `POST` | `/update_profile_data` | Update profile fields (bio, skills, etc.) |
| `GET` | `/user/get_all_user_profiles` | List all user profiles (for discover page) |
| `GET` | `/user/download_resume` | Download/generate resume PDF |
| `POST` | `/user/send_connection_request` | Send a connection request |
| `GET` | `/user/get_my_connection_requests` | Get incoming connection requests |
| `GET` | `/user/get_my_sent_connection_requests` | Get outgoing sent requests |
| `GET` | `/user/what_are_my_connections` | Get all accepted connections |
| `POST` | `/user/accept_connection_request` | Accept or reject a request |
| `GET` | `/user/get_profile_based_on_username` | Public profile lookup by username |

### Post Routes (7 endpoints)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/post` | Create a post with optional media upload |
| `GET` | `/posts` | Get all posts (populated with author info) |
| `DELETE` | `/delete_post` | Delete a post (owner only) |
| `POST` | `/increment-post_like` | Like a post |
| `POST` | `/comment` | Add a comment to a post |
| `GET` | `/get_comments` | Get all comments for a post |
| `DELETE` | `/delete_comment` | Delete a comment (author only) |

> **Total: 22 RESTful API endpoints** covering the full application lifecycle.

---

## 🖥️ Frontend Page Structure

| Route | File | Description |
|---|---|---|
| `/` | `pages/index.tsx` | Landing page with hero section and "Join Now" CTA |
| `/login` | `pages/login/index.jsx` | Registration & login forms |
| `/dashboard` | `pages/dashboard/index.jsx` | Main feed — create posts, view connection feed, like, comment, share |
| `/profile` | `pages/profile/index.jsx` | Own profile view & edit |
| `/profile/[username]` | `pages/profile/[username].jsx` | Dynamic profile page for any user |
| `/discover` | `pages/discover/index.jsx` | Browse all platform users |
| `/my_connections` | `pages/my_connections/index.jsx` | Manage connection requests & view connections |
| `/view_profile/[username]` | `pages/view_profile/[username].jsx` | Detailed public profile with resume download |
| `/blog` | `pages/blog/` | Blog section (placeholder) |

---

## 🔄 State Management (Redux Toolkit)

The frontend uses **Redux Toolkit** with two slices:

### `auth` Slice
- Manages user authentication state
- Stores logged-in user data and profile information
- Handles `getAboutUser` and `getAllUsers` async thunks
- Tracks `all_profiles_fetched` flag to avoid redundant API calls

### `posts` Slice
- Manages all post-related state
- Stores posts array, comments array, and active `postId` for comment modals
- Handles `getAllPosts`, `createPost`, `incrementPostLike`, `getAllComments`, `postComment` async thunks
- Provides `resetPostId` action to close comment overlays

---

## 📂 File Upload System

The application uses **Multer** with disk storage for handling file uploads:

- **Storage location**: `Backend/uploads/` directory
- **Filename strategy**: Original filename preservation
- **Static serving**: `express.static("uploads")` serves uploaded files directly via URL
- **Supported upload fields**:
  - `profile_picture` — User avatar image
  - `background_image` — Profile cover/banner image
  - `cv_file` — Resume/CV document
  - `media` — Post attachments (images & videos)

---

## 🌱 Database Seeding

The project includes a comprehensive `seed.js` script that populates the database with realistic demo data:

- **6 pre-configured users** with hashed passwords (`password123`)
- **4 posts per user** with randomized content and mixed media
- **1–4 random comments per post** from different users
- **6 dedicated posts** for a highlighted user (Rishab Sharma) with profile images
- Randomized like counts (0–120) for realistic engagement metrics

Run with: `node seed.js`

---

## 🚀 Getting Started

### Prerequisites
- Node.js v14+
- MongoDB instance (local or Atlas)

### Quick Start
```bash
# Backend
cd Backend
npm install
# Create .env with MONGODBURL=your_connection_string
npm run dev          # Starts on port 9080

# Frontend
cd frontend
npm install
npm run dev          # Starts on port 3000

# (Optional) Seed database
cd Backend
node seed.js
```

---

## 📊 Project Stats

| Metric | Count |
|---|---|
| **Total API Endpoints** | 22 |
| **Mongoose Models** | 5 |
| **Frontend Pages** | 9 |
| **Redux Slices** | 2 |
| **Layout Components** | 3 |
| **Backend Dependencies** | 8 |
| **Frontend Dependencies** | 10 |
| **Lines of Controller Code** | ~540 |
| **Seed Data Users** | 6 |

---

> **ConnectX** demonstrates a comprehensive understanding of full-stack web development — from database schema design and RESTful API architecture to modern React patterns with Redux state management, server-side rendering with Next.js, and real-world features like file uploads, PDF generation, and social networking workflows.
