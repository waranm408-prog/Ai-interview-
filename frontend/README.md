# AI Interview Performance Analyzer - Frontend

A modern, professional React-based frontend for the AI Interview Performance Analyzer system.

## Features

### 🎨 Premium Animations & UI

#### Framer Motion Animations
- **Page Transitions**: Smooth fade-in and slide animations on route changes
- **Card Animations**: Hover lift effects with scale and shadow transitions
- **Button Interactions**: Scale and pulse effects on hover/tap
- **Sidebar Animation**: Slide-in animation with staggered menu items
- **Loading States**: Animated spinners and skeleton placeholders
- **Modal Animations**: Smooth open/close with scale effects

#### Interactive Elements
- **Animated Counters**: Numbers count up smoothly using react-countup
- **Progress Bars**: Animated width transitions for scores
- **Confetti Effect**: Celebration animation on test success
- **Shake Animation**: Error feedback on failed login
- **Floating Elements**: Background gradient orbs with continuous motion
- **Glassmorphism**: Frosted glass effect on cards

### Authentication
- Email/Phone login with toggle
- User registration with password strength indicator
- Forgot password with OTP verification
- Role-based authentication (User/Admin)

### User Dashboard
- Performance overview with animated score cards
- Aptitude test score
- Interview score
- ATS score
- Overall score and selection status

### Aptitude Test
- Timed test with countdown
- Question navigation
- Answer tracking
- Auto-submit on timeout
- Instant results

### Interview Session
- Live webcam preview
- Video recording functionality
- Question display
- Upload progress tracking
- Interview submission

### ATS Resume Checker
- Drag & drop file upload
- Job description input
- Resume analysis with AI
- Matching/missing skills display
- Downloadable PDF report

### Results Page
- Circular progress charts
- Comprehensive score breakdown
- Selection status display
- Print/download functionality

### Admin Panel
- User management (view, edit, delete)
- Question management (add, edit, delete)
- Interview video management
- Analytics dashboard with charts
- Login history tracking

## Tech Stack

- React 18
- React Router DOM v6
- Axios for API calls
- Tailwind CSS for styling
- Chart.js for data visualization
- React Icons
- Context API for state management

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```
   PORT=3001
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_USE_MOCK=true
   ```

4. Start the development server:
   ```bash
   npm start
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Testing Without Backend

The application includes mock data functionality for testing without a backend server.

**To enable mock data:**
- Set `REACT_APP_USE_MOCK=true` in your `.env` file

**Test Credentials:**
- **User Account:**
  - Email: `john@example.com`
  - Password: `password123`

- **Admin Account:**
  - Email: `admin@example.com`
  - Password: `admin123`

**Features available with mock data:**
- ✅ Login/Registration
- ✅ Dashboard with scores
- ✅ Aptitude Test
- ✅ Interview Questions
- ✅ ATS Resume Analysis
- ✅ Admin Panel
- ✅ User Management
- ✅ Analytics

**To connect to real backend:**
- Set `REACT_APP_USE_MOCK=false` in your `.env` file
- Ensure your backend API is running on the configured URL

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── ProtectedRoute.js
│   ├── Sidebar.js
│   └── AdminSidebar.js
├── pages/              # Page components
│   ├── Login.js
│   ├── Signup.js
│   ├── ForgotPassword.js
│   ├── Dashboard.js
│   ├── AptitudeTest.js
│   ├── Interview.js
│   ├── ATSChecker.js
│   ├── Results.js
│   ├── Profile.js
│   └── admin/
│       ├── AdminDashboard.js
│       ├── Users.js
│       └── Questions.js
├── context/            # Context providers
│   └── AuthContext.js
├── services/           # API services
│   └── api.js
├── App.js
├── index.js
└── index.css
```

## API Integration

The frontend is designed to work with a backend API. All API calls are centralized in `src/services/api.js`.

### API Endpoints Expected:

#### Authentication
- POST /api/auth/login
- POST /api/auth/register
- POST /api/auth/forgot-password
- POST /api/auth/verify-otp
- POST /api/auth/reset-password

#### User Dashboard
- GET /api/dashboard/overview
- GET /api/dashboard/results
- GET /api/dashboard/profile
- PUT /api/dashboard/profile

#### Aptitude Test
- GET /api/aptitude/questions
- POST /api/aptitude/submit

#### Interview
- GET /api/interview/questions
- POST /api/interview/upload
- POST /api/interview/submit

#### ATS
- POST /api/ats/analyze
- GET /api/ats/report/:id
- GET /api/ats/download/:id

#### Admin
- GET /api/admin/users
- GET /api/admin/analytics
- POST /api/admin/questions
- PUT /api/admin/questions/:id
- DELETE /api/admin/questions/:id

## Features Highlights

### Modern UI/UX
- Gradient backgrounds
- Smooth animations
- Hover effects
- Responsive design
- Card-based layouts
- Professional color scheme

### Security
- JWT token authentication
- Protected routes
- Role-based access control
- Secure API calls with interceptors

### User Experience
- Loading states
- Error handling
- Form validation
- Progress indicators
- Toast notifications
- Responsive mobile design

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is part of a final-year academic project.
