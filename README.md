# Email Classifier - AI-Powered Gmail Organization

A full-stack application that automatically classifies Gmail emails using OpenAI GPT-4o. Built with Next.js for the MagicSlides.app Full-Stack Engineer Internship Assignment.

## 🌐 Live Demo

**Try the app now (no setup required):**  
**https://nishant-email-classifier.vercel.app**

1. Click "Login with Google"
2. Sign in with your Gmail account
3. Enter your OpenAI API key (get from [platform.openai.com/api-keys](https://platform.openai.com/api-keys))
4. Click "Classify" to fetch and categorize your emails

**Note:** Your email must be added as a test user. Contact me if you need access.

---

## 🎯 Features

- **Google OAuth Authentication** - Secure Gmail access
- **AI-Powered Classification** - Categorizes emails using OpenAI GPT-4o
- **6 Email Categories**: Important, Promotions, Social, Marketing, Spam, General
- **Configurable Fetch Count** - Choose how many emails to process (default: 15)
- **Local Storage** - API keys and emails stored in browser
- **Clean UI** - Intuitive interface matching assignment mockup

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Authentication**: NextAuth.js v5 with Google OAuth
- **Backend**: Next.js API Routes
- **AI Integration**: OpenAI GPT-4o via Langchain.js
- **Email API**: Gmail API (googleapis package)
- **Deployment**: Vercel

---

## 🚀 Local Setup (For Development/Testing)

### Prerequisites

- Node.js 18 or higher
- Google Cloud Console account
- OpenAI API account with credits
- Gmail account for testing

### Step 1: Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/email-classifier.git
cd email-classifier
npm install
```

### Step 2: Google Cloud Console Setup

#### 2.1 Create Project and Enable Gmail API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project: **"Email Classifier"**
3. Navigate to **APIs & Services → Library**
4. Search for **"Gmail API"** and click **Enable**

#### 2.2 Configure OAuth Consent Screen

1. Go to **APIs & Services → OAuth consent screen**
2. Select **"External"** user type → Click **Create**
3. Fill in:
   - **App name**: Email Classifier
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Click **Save and Continue**

5. On **Scopes** page:
   - Click **Add or Remove Scopes**
   - Add: `userinfo.email`, `userinfo.profile`, `gmail.readonly`
   - Click **Update** → **Save and Continue**

6. On **Test users** page:
   - Click **+ Add Users**
   - Add your email address
   - ⚠️ **IMPORTANT**: Also add `theindianappguy@gmail.com`
   - Click **Save and Continue**

#### 2.3 Create OAuth Credentials

1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → OAuth client ID**
3. Select **"Web application"**
4. Configure:
   - **Name**: Email Classifier
   - **Authorized redirect URIs**: Click **+ Add URI**
     - Add: `http://localhost:3000/api/auth/callback/google`
5. Click **Create**
6. **Copy Client ID and Client Secret**

### Step 3: Environment Configuration

Create `.env.local` file in project root:

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
```

**Generate NEXTAUTH_SECRET:**

```bash
# Windows (PowerShell)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Mac/Linux
openssl rand -base64 32
```

Copy the output and paste as `NEXTAUTH_SECRET` value.

### Step 4: Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create account
3. Click **"+ Create new secret key"**
4. Copy the key (starts with `sk-...`)
5. You'll enter this in the app UI

### Step 5: Run Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 How to Use

1. **Login**: Click "Login with Google" and authorize
2. **Enter API Key**: Paste your OpenAI API key and click "Save Key"
3. **Fetch Emails**: Select email count (dropdown) and click "Classify"
4. **View Results**: Emails appear with colored category labels
5. **View Details**: Click any email to see full content

### Email Categories

- **Important** (Green) - Personal/work emails requiring attention
- **Promotions** (Purple) - Sales and marketing campaigns
- **Social** (Blue) - Social networks, friends, family
- **Marketing** (Orange) - Newsletters and notifications
- **Spam** (Red) - Unwanted emails
- **General** (Gray) - Everything else

---

## 📁 Project Structure

```
email-classifier/
│
├── app/                              # Next.js App Router
│   ├── api/                          # Backend API routes
│   │   ├── auth/[...nextauth]/
│   │   │   └── route.js              # NextAuth OAuth config
│   │   ├── classify/
│   │   │   └── route.js              # Email classification (OpenAI)
│   │   └── emails/
│   │       └── route.js              # Gmail API integration
│   │
│   ├── dashboard/
│   │   └── page.js                   # Main dashboard UI
│   ├── globals.css                   # Tailwind styles
│   ├── layout.js                     # Root layout
│   ├── page.js                       # Login page
│   └── providers.js                  # NextAuth provider
│
├── .env.local                        # Environment variables (create this)
├── .gitignore                        # Git ignore rules
├── next.config.js                    # Next.js config
├── package.json                      # Dependencies
├── postcss.config.js                 # PostCSS config
├── tailwind.config.js                # Tailwind config
└── README.md                         # This file
```

---

## 📝 Implementation Highlights

### Authentication Flow
- NextAuth.js v5 with Google OAuth provider
- Access tokens stored in encrypted session cookies
- Automatic token refresh handling

### Email Processing
- Fetches via Gmail API using OAuth token
- Parallel processing for performance
- Extracts subject, sender, date, body

### AI Classification
- Uses Langchain.js with OpenAI GPT-4o
- Custom prompt template for consistency
- Validates responses against allowed categories
- Falls back to "General" for edge cases

