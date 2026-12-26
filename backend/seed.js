// seed.js — sample data: an admin, two employers, a demo job seeker, 14 jobs, 3 applications.
// Run once with:  npm run seed      (running it again resets everything)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Job = require("./models/Job");
const Application = require("./models/Application");

const daysFromNow = (n) => new Date(Date.now() + n * 86400000);

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");
  await Promise.all([User.deleteMany({}), Job.deleteMany({}), Application.deleteMany({})]);

  const hash = (p) => bcrypt.hash(p, 10);
  const admin = await User.create({ name: "Portal Admin", email: "admin@careerbridge.com", password: await hash("admin123"), role: "admin" });
  const emp1 = await User.create({ name: "Meera Kulkarni", email: "hr@sahyadrisoft.com", password: await hash("employer123"), role: "employer", company: "Sahyadri Software" });
  const emp2 = await User.create({ name: "Rohan Desai", email: "hr@pixelforge.com", password: await hash("employer123"), role: "employer", company: "Pixel Forge Studio" });
  const seeker = await User.create({
    name: "Demo Student", email: "student@demo.com", password: await hash("student123"), role: "jobseeker",
    profile: { headline: "Final-year engineering student", skills: ["Java", "React", "SQL"], location: "Kolhapur", phone: "9876543210" },
  });

  const j = (employer, company, rest) => ({ employer: employer._id, company, ...rest });
  const jobs = await Job.insertMany([
    j(emp1, "Sahyadri Software", { title: "Junior Java Developer", location: "Kolhapur", type: "Full-time", category: "Software Development", experience: "Fresher", salaryMin: 25000, salaryMax: 35000, skills: ["Java", "Spring Boot", "MySQL"], openings: 3, deadline: daysFromNow(30), description: "Build and maintain backend services for our logistics products. You will work with a senior mentor, write clean Java code and learn production practices.", requirements: "B.E./B.Tech in CS or IT\nGood understanding of OOP and collections\nBasic SQL knowledge" }),
    j(emp1, "Sahyadri Software", { title: "React Frontend Developer", location: "Pune", type: "Full-time", category: "Software Development", experience: "1-3 years", salaryMin: 45000, salaryMax: 70000, skills: ["React", "JavaScript", "CSS"], openings: 2, deadline: daysFromNow(21), description: "Create responsive dashboards for our enterprise customers using React and modern tooling.", requirements: "1+ years with React\nComfortable with REST APIs\nEye for clean UI" }),
    j(emp1, "Sahyadri Software", { title: "Software Engineering Intern", location: "Kolhapur", type: "Internship", category: "Software Development", experience: "Fresher", salaryMin: 8000, salaryMax: 12000, skills: ["Java", "Git"], openings: 5, deadline: daysFromNow(14), description: "A 3-month paid internship working on real tickets alongside our engineering team. Strong performers receive pre-placement offers.", requirements: "Pursuing B.E./B.Tech\nBasic programming skills" }),
    j(emp1, "Sahyadri Software", { title: "Full Stack Developer (MERN)", location: "Remote", type: "Full-time", category: "Software Development", experience: "1-3 years", salaryMin: 50000, salaryMax: 80000, skills: ["React", "Node.js", "MongoDB"], openings: 1, description: "Own features end to end across a React frontend and a Node/Express backend.", requirements: "Experience shipping MERN apps\nGit and code review habits" }),
    j(emp1, "Sahyadri Software", { title: "QA Engineer", location: "Pune", type: "Full-time", category: "Operations", experience: "Fresher", salaryMin: 22000, salaryMax: 30000, skills: ["Testing", "SQL"], openings: 2, deadline: daysFromNow(25), description: "Test web applications, report defects clearly and help automate regression checks.", requirements: "Attention to detail\nBasic understanding of the testing life cycle" }),
    j(emp2, "Pixel Forge Studio", { title: "UI/UX Designer", location: "Mumbai", type: "Full-time", category: "Design", experience: "1-3 years", salaryMin: 40000, salaryMax: 65000, skills: ["Figma", "Prototyping", "User research"], openings: 1, deadline: daysFromNow(28), description: "Design intuitive mobile and web experiences for game and consumer-app clients.", requirements: "Portfolio of shipped work\nFluent in Figma" }),
    j(emp2, "Pixel Forge Studio", { title: "Graphic Design Intern", location: "Remote", type: "Internship", category: "Design", experience: "Fresher", salaryMin: 6000, salaryMax: 10000, skills: ["Photoshop", "Illustrator"], openings: 2, deadline: daysFromNow(10), description: "Create social media creatives, banners and brand assets for our clients.", requirements: "Creative eye\nBasic Adobe tools" }),
    j(emp2, "Pixel Forge Studio", { title: "Data Analyst", location: "Bengaluru", type: "Full-time", category: "Data & AI", experience: "1-3 years", salaryMin: 55000, salaryMax: 85000, skills: ["Python", "SQL", "Power BI"], openings: 2, deadline: daysFromNow(35), description: "Turn player and customer data into dashboards and decisions for product and marketing teams.", requirements: "Strong SQL\nExperience with Power BI or Tableau" }),
    j(emp2, "Pixel Forge Studio", { title: "Machine Learning Engineer", location: "Hyderabad", type: "Full-time", category: "Data & AI", experience: "3+ years", salaryMin: 100000, salaryMax: 160000, skills: ["Python", "TensorFlow", "MLOps"], openings: 1, deadline: daysFromNow(40), description: "Design, train and deploy recommendation and vision models used by millions of players.", requirements: "3+ years in applied ML\nExperience deploying models to production" }),
    j(emp2, "Pixel Forge Studio", { title: "Data Science Intern", location: "Pune", type: "Internship", category: "Data & AI", experience: "Fresher", salaryMin: 10000, salaryMax: 15000, skills: ["Python", "Pandas", "Machine Learning"], openings: 3, deadline: daysFromNow(18), description: "Work with our data team on regression, clustering and dashboards using real datasets.", requirements: "Python basics\nInterest in machine learning" }),
    j(emp1, "Sahyadri Software", { title: "Digital Marketing Executive", location: "Kolhapur", type: "Full-time", category: "Marketing", experience: "Fresher", salaryMin: 18000, salaryMax: 26000, skills: ["SEO", "Social media", "Analytics"], openings: 1, description: "Plan and run campaigns across search and social, and report on performance each week.", requirements: "Good written English\nBasic understanding of SEO" }),
    j(emp2, "Pixel Forge Studio", { title: "Sales Executive", location: "Mumbai", type: "Full-time", category: "Sales", experience: "1-3 years", salaryMin: 30000, salaryMax: 45000, skills: ["B2B sales", "Communication"], openings: 2, deadline: daysFromNow(20), description: "Reach out to studios and brands, run demos and close new accounts.", requirements: "Proven record in B2B sales\nExcellent communication" }),
    j(emp1, "Sahyadri Software", { title: "Customer Support Associate", location: "Kolhapur", type: "Part-time", category: "Customer Support", experience: "Fresher", salaryMin: 12000, salaryMax: 16000, skills: ["Communication", "Problem solving"], openings: 4, deadline: daysFromNow(15), description: "Help customers over chat and email during evening shifts. Flexible for students.", requirements: "Clear communication in English and Marathi or Hindi" }),
    j(emp2, "Pixel Forge Studio", { title: "Technical Content Writer", location: "Remote", type: "Contract", category: "Marketing", experience: "1-3 years", salaryMin: 25000, salaryMax: 40000, skills: ["Writing", "Research"], openings: 1, deadline: daysFromNow(12), description: "Write tutorials, release notes and blog posts that explain our tools to developers.", requirements: "Portfolio of technical writing" }),
  ]);

  await Application.insertMany([
    { job: jobs[0]._id, applicant: seeker._id, coverNote: "I enjoy backend development and have built a Spring Boot project.", status: "Shortlisted" },
    { job: jobs[2]._id, applicant: seeker._id, coverNote: "Keen to learn from a real engineering team.", status: "Applied" },
    { job: jobs[9]._id, applicant: seeker._id, coverNote: "I have worked with regression and clustering models.", status: "Applied" },
  ]);

  console.log(`Added ${jobs.length} jobs, 2 employers, 1 demo student and 3 applications`);
  console.log("Admin:    admin@careerbridge.com / admin123");
  console.log("Employer: hr@sahyadrisoft.com / employer123");
  console.log("Student:  student@demo.com / student123");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
