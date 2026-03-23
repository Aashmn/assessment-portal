# SEAL Assessment Platform

Modern assessment management portal for the School of Entrepreneurship And Leadership (SEAL).

## Project Structure

```
Assessment Portal/
├── client/              # Frontend (React + Vite)
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── server/              # Backend (Express + Prisma)
│   ├── routes/
│   ├── lib/
│   ├── prisma/
│   ├── package.json
│   └── index.js
├── docs/                # Documentation
│   ├── DESIGN.md
│   ├── PHASE1_SPEC.md
│   └── (reference files)
├── netlify.toml
└── README.md
```

## Tech Stack

### Frontend
- **React 18** + **Vite**
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **React Router** - Navigation
- **Radix UI** - Accessible components

### Backend
- **Express.js** - API server
- **Prisma** - ORM
- **PostgreSQL** - Database (hosted on RM-HRMS server)

## Getting Started

### Frontend
```bash
cd client
npm install
npm run dev
```

### Backend
```bash
cd server
npm install
npx prisma generate
node index.js
```

## Environment Variables

### Server (`server/.env`)
```env
DATABASE_URL=postgresql://user:password@host:5432/seal_assessment
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
```

### Client (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

## Deployment

- **Frontend**: Netlify (configured via `netlify.toml`)
- **Backend**: Self-hosted or any Node.js hosting
- **Database**: PostgreSQL on RM-HRMS server (93.127.199.216)
