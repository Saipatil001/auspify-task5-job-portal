# CareerBridge: Job Portal Application

A web platform that connects job seekers with employers. Employers post jobs and review applicants, job seekers search and apply, and an admin manages the platform. Built as Task 5 of the Auspify Technologies Full Stack Development Internship.

**Live demo:** <add your Vercel link>  
**API:** <add your Render link>

## Features
**Job seekers**
- Search jobs by keyword, location, type, category, experience and minimum salary, with sorting and pagination
- Job detail page with an apply form and cover note
- Dashboard to track every application (Applied, Shortlisted, Hired, Not selected) and withdraw one
- Profile with headline, skills, location, phone and resume link, shared with employers on apply

**Employers**
- Dashboard with jobs posted, open jobs, total applicants and shortlisted counts
- Post, edit, close, reopen and delete jobs
- Applicant list per job with profile details, cover notes and resume links
- Shortlist, hire or reject applicants

**Admin**
- Platform statistics
- View all users and block or unblock accounts
- Remove any job

**Built-in safeguards**
- Three roles (job seeker, employer, admin) enforced on the server, not only in the interface
- A person can't apply to the same job twice (enforced by a unique database index)
- Employers can only see and manage their own jobs and applicants
- Blocked users are locked out immediately, even if they are already logged in
- Expired and closed jobs disappear from search and can't be applied to

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |

## API endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Sign up as job seeker or employer |
| POST | /api/auth/login | Public | Log in |
| PUT | /api/auth/me | Login | Update profile |
| GET | /api/jobs?search=&location=&type=&category=&experience=&minSalary=&sort=&page= | Public | Search jobs |
| GET | /api/jobs/:id | Public | One job |
| GET | /api/jobs/mine | Employer | My jobs with applicant counts |
| POST / PUT / DELETE | /api/jobs, /api/jobs/:id | Employer (owner) / Admin | Manage jobs |
| POST | /api/applications | Job seeker | Apply |
| GET | /api/applications/mine | Job seeker | My applications |
| DELETE | /api/applications/:id | Job seeker | Withdraw (while "Applied") |
| GET | /api/applications/job/:jobId | Employer (owner) / Admin | Applicants for a job |
| PATCH | /api/applications/:id/status | Employer (owner) / Admin | Shortlist, hire or reject |
| GET | /api/admin/stats, /users, /jobs | Admin | Platform overview |
| PATCH | /api/admin/users/:id/block | Admin | Block or unblock a user |

## Run locally
```bash
# Backend
cd backend
npm install
cp .env.example .env     # add your MongoDB string and a JWT_SECRET
npm run seed             # sample jobs + demo accounts
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Demo accounts (created by the seed command)
| Role | Email | Password |
|---|---|---|
| Admin | admin@careerbridge.com | admin123 |
| Employer | hr@sahyadrisoft.com | employer123 |
| Job seeker | student@demo.com | student123 |

## Screenshots
See the `screenshots/` folder.

## Author
Sai Sanjay Patil
