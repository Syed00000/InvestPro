# InvestPro - MERN Investment Platform

A full-stack investment and referral platform built with the MERN stack (MongoDB, Express, React, Node.js)..

## 🚀 Features

- **User Authentication**: JWT-based secure authentication
- **Investment Management**: Create, view, and manage investments with different plans
- **Daily ROI Calculation**: Automated daily return on investment calculation
- **Multi-level Referral System**: 3-level referral commission distribution (5%, 3%, 1%)
- **Real-time Dashboard**: Beautiful analytics with charts and statistics
- **Nested Referral Tree**: Visual representation of referral hierarchy
- **Level Income Breakdown**: Detailed commission tracking by level
- **Responsive UI**: Modern, glassmorphic design with dark theme

## 📋 Requirements

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- npm or yarn

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/Syed00000/InvestPro.git
cd InvestPro
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
InvestPro/
├── backend/
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── cron/          # Scheduled jobs
│   │   ├── middlewares/   # Auth middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utility functions
│   ├── server.js          # Entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── context/       # React context
    │   ├── pages/         # Page components
    │   ├── services/      # API services
    │   └── lib/           # Utilities
    ├── index.html
    └── package.json
```

## 🔑 Key Technologies

### Backend
- **Express.js**: Web framework
- **MongoDB & Mongoose**: Database
- **JWT**: Authentication
- **bcrypt**: Password hashing
- **node-cron**: Scheduled tasks
- **CORS**: Cross-origin resource sharing

### Frontend
- **React**: UI library
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Shadcn/ui**: Component library
- **Recharts**: Data visualization
- **Axios**: HTTP client
- **React Router**: Navigation

## 📊 Database Schema

### User
- name, email, password
- balance, totalEarnings
- referredBy, referralCode

### Investment
- userId, amount, plan
- dailyRoiPercentage
- startDate, endDate, status

### ROIHistory
- userId, investmentId
- date, roiAmount, isCredited

### ReferralIncome
- toUser, fromUser
- level, commission, date

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend
No environment variables required for development. For production, update the API base URL in `src/services/api.js`.

## 🚀 Deployment

### Backend (Railway/Render)
1. Create a new service
2. Connect your GitHub repository
3. Add environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Import project from GitHub
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Investments
- `POST /api/investments` - Create investment
- `GET /api/investments/my` - Get user investments
- `GET /api/investments/:id` - Get single investment
- `PUT /api/investments/:id` - Update investment

### Dashboard
- `GET /api/user/dashboard` - Get dashboard stats
- `GET /api/user/roi-history` - Get ROI history
- `GET /api/user/referrals` - Get referral tree
- `GET /api/user/level-income` - Get level income breakdown

## 🎨 Features Implemented

✅ User registration with referral code
✅ JWT authentication
✅ Investment plans (Basic, Standard, Premium)
✅ Daily ROI calculation (automated cron job)
✅ Multi-level referral system (3 levels)
✅ Real-time dashboard with charts
✅ Nested referral tree visualization
✅ Level income breakdown
✅ Investment CRUD operations
✅ Toast notifications
✅ Responsive design
✅ Dark theme UI

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Syed Imran Hassan**

## 🙏 Acknowledgments

- Shadcn/ui for beautiful components
- Recharts for data visualization
- Tailwind CSS for styling
