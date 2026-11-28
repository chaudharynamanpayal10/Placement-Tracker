const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const StudentProfile = require('../models/StudentProfile');
const Company = require('../models/Company');
const PlacementDrive = require('../models/PlacementDrive');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const SystemSetting = require('../models/SystemSetting');

const DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science & Engineering' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'ECE', name: 'Electronics & Communication Engineering' },
  { code: 'EEE', name: 'Electrical & Electronics Engineering' },
  { code: 'MECH', name: 'Mechanical Engineering' },
  { code: 'AIDS', name: 'Artificial Intelligence & Data Science' },
];

const SAMPLE_STUDENTS = [
  { name: 'Aarav Demo Student', email: 'student@placementtracker.demo', roll: '22CSE001', branch: 'CSE', sem: 6, year: 2027, cgpa: 8.6, t10: 91, t12: 88, backlogs: 0, skills: ['React', 'Node.js', 'MongoDB', 'Docker'], langs: ['JavaScript', 'Python', 'C++'] },
  { name: 'Ananya Verma', email: 'ananya.cse@demo.edu', roll: '22CSE002', branch: 'CSE', sem: 6, year: 2027, cgpa: 9.1, t10: 94, t12: 92, backlogs: 0, skills: ['Java', 'Spring Boot', 'SQL', 'AWS'], langs: ['Java', 'SQL'] },
  { name: 'Rohan Kulkarni', email: 'rohan.it@demo.edu', roll: '22IT003', branch: 'IT', sem: 6, year: 2027, cgpa: 7.9, t10: 85, t12: 82, backlogs: 0, skills: ['React', 'TypeScript', 'PostgreSQL'], langs: ['TypeScript', 'JavaScript'] },
  { name: 'Meera Nair', email: 'meera.ece@demo.edu', roll: '22ECE004', branch: 'ECE', sem: 6, year: 2027, cgpa: 8.3, t10: 89, t12: 86, backlogs: 0, skills: ['Embedded C', 'Python', 'Verilog'], langs: ['C', 'Python'] },
  { name: 'Kabir Malhotra', email: 'kabir.cse@demo.edu', roll: '22CSE005', branch: 'CSE', sem: 6, year: 2027, cgpa: 6.4, t10: 76, t12: 72, backlogs: 1, skills: ['HTML', 'CSS', 'JavaScript'], langs: ['JavaScript', 'C'] },
  { name: 'Ishita Roy', email: 'ishita.aids@demo.edu', roll: '22AIDS006', branch: 'AIDS', sem: 6, year: 2027, cgpa: 8.9, t10: 93, t12: 90, backlogs: 0, skills: ['PyTorch', 'FastAPI', 'Pandas', 'SQL'], langs: ['Python', 'SQL'] },
  { name: 'Devansh Patel', email: 'devansh.it@demo.edu', roll: '22IT007', branch: 'IT', sem: 6, year: 2027, cgpa: 7.5, t10: 82, t12: 79, backlogs: 0, skills: ['Node.js', 'Express', 'MongoDB'], langs: ['JavaScript', 'Java'] },
  { name: 'Sneha Joshi', email: 'sneha.ece@demo.edu', roll: '22ECE008', branch: 'ECE', sem: 6, year: 2027, cgpa: 7.2, t10: 80, t12: 78, backlogs: 0, skills: ['MATLAB', 'Python', 'IoT'], langs: ['Python', 'C++'] },
  { name: 'Vikram Singh', email: 'vikram.mech@demo.edu', roll: '22MECH009', branch: 'MECH', sem: 6, year: 2027, cgpa: 7.6, t10: 84, t12: 81, backlogs: 0, skills: ['AutoCAD', 'SolidWorks', 'Python'], langs: ['Python'] },
  { name: 'Priya Iyer', email: 'priya.cse@demo.edu', roll: '22CSE010', branch: 'CSE', sem: 6, year: 2027, cgpa: 9.4, t10: 96, t12: 95, backlogs: 0, skills: ['Go', 'Kubernetes', 'React', 'Redis'], langs: ['Go', 'Python', 'JavaScript'] },
  { name: 'Arjun Menon', email: 'arjun.eee@demo.edu', roll: '22EEE011', branch: 'EEE', sem: 6, year: 2027, cgpa: 6.9, t10: 78, t12: 75, backlogs: 2, skills: ['PLC', 'MATLAB', 'C'], langs: ['C', 'Python'] },
  { name: 'Nandini Rao', email: 'nandini.it@demo.edu', roll: '22IT012', branch: 'IT', sem: 6, year: 2027, cgpa: 8.1, t10: 87, t12: 84, backlogs: 0, skills: ['Angular', 'Java', 'MySQL'], langs: ['Java', 'TypeScript'] },
  { name: 'Siddharth Gupta', email: 'siddharth.aids@demo.edu', roll: '22AIDS013', branch: 'AIDS', sem: 6, year: 2027, cgpa: 8.4, t10: 88, t12: 85, backlogs: 0, skills: ['TensorFlow', 'Scikit-Learn', 'Docker'], langs: ['Python', 'R'] },
  { name: 'Tanvi Deshmukh', email: 'tanvi.cse@demo.edu', roll: '21CSE014', branch: 'CSE', sem: 8, year: 2026, cgpa: 8.8, t10: 90, t12: 89, backlogs: 0, skills: ['React', 'Next.js', 'GraphQL'], langs: ['JavaScript', 'TypeScript'] },
  { name: 'Karan Kapoor', email: 'karan.ece@demo.edu', roll: '21ECE015', branch: 'ECE', sem: 8, year: 2026, cgpa: 7.8, t10: 83, t12: 80, backlogs: 0, skills: ['VLSI', 'Python', 'C++'], langs: ['C++', 'Python'] },
  { name: 'Ritika Sen', email: 'ritika.it@demo.edu', roll: '21IT016', branch: 'IT', sem: 8, year: 2026, cgpa: 8.2, t10: 86, t12: 84, backlogs: 0, skills: ['Node.js', 'PostgreSQL', 'AWS'], langs: ['JavaScript', 'Python'] },
];

async function seedDatabase({ silent = false } = {}) {
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    StudentProfile.deleteMany({}),
    Company.deleteMany({}),
    PlacementDrive.deleteMany({}),
    Application.deleteMany({}),
    Notification.deleteMany({}),
    Announcement.deleteMany({}),
    SystemSetting.deleteMany({}),
  ]);

  await Department.insertMany(DEPARTMENTS);

  const superAdmin = await User.create({
    name: 'Dr. Kavita Super Admin',
    email: 'superadmin@placementtracker.demo',
    password: 'Admin@1234',
    phone: '9000000001',
    role: 'super_admin',
  });

  const officer = await User.create({
    name: 'Prof. Rajesh Sharma (TPO)',
    email: 'officer@placementtracker.demo',
    password: 'Officer@1234',
    phone: '9000000002',
    role: 'officer',
  });

  await SystemSetting.create({
    key: 'global',
    academicYear: '2026-27',
    allowRegistrations: true,
    maxApplicationsPerStudent: 15,
    defaultMaxResumeMB: 5,
    updatedBy: superAdmin._id,
  });

  const studentDocs = [];
  for (const s of SAMPLE_STUDENTS) {
    const user = await User.create({
      name: s.name,
      email: s.email,
      password: 'Student@1234',
      phone: '9800000000',
      role: 'student',
    });
    const profile = await StudentProfile.create({
      user: user._id,
      rollNumber: s.roll,
      enrollmentNumber: `ENR${s.roll}`,
      branch: s.branch,
      currentSemester: s.sem,
      passingYear: s.year,
      cgpa: s.cgpa,
      tenthPercentage: s.t10,
      twelfthPercentage: s.t12,
      activeBacklogs: s.backlogs,
      totalBacklogs: s.backlogs,
      skills: s.skills,
      programmingLanguages: s.langs,
      projects: [
        {
          title: 'Campus Portal Module',
          description: 'Built full-stack REST APIs and responsive React UI.',
          techStack: 'MERN Stack',
          link: 'https://github.com/example/campus-portal',
        },
      ],
      linkedInUrl: `https://linkedin.com/in/${s.roll.toLowerCase()}`,
      githubUrl: `https://github.com/${s.roll.toLowerCase()}`,
    });
    studentDocs.push({ user, profile });
  }

  const companies = await Company.insertMany([
    {
      name: 'ApexCloud Systems',
      industry: 'Software & IT',
      location: 'Bengaluru, India',
      website: 'https://apexcloud.example.com',
      description: 'Enterprise cloud infrastructure and distributed observability platform.',
      hrContact: { name: 'Neha Bansal', email: 'campus@apexcloud.example.com', phone: '9811111111' },
      createdBy: officer._id,
    },
    {
      name: 'FinPulse Technologies',
      industry: 'FinTech',
      location: 'Mumbai, India',
      website: 'https://finpulse.example.com',
      description: 'Digital payments and real-time risk analytics platform.',
      hrContact: { name: 'Ritu Saxena', email: 'hiring@finpulse.example.com', phone: '9822222222' },
      createdBy: officer._id,
    },
    {
      name: 'NexaAI Labs',
      industry: 'AI & Data',
      location: 'Hyderabad, India',
      website: 'https://nexaai.example.com',
      description: 'Applied machine learning and generative AI engineering studio.',
      hrContact: { name: 'Amitabh Rao', email: 'talent@nexaai.example.com', phone: '9833333333' },
      createdBy: officer._id,
    },
    {
      name: 'Vortex Core Engineering',
      industry: 'Core Engineering',
      location: 'Pune, India',
      website: 'https://vortexcore.example.com',
      description: 'Embedded systems, industrial IoT, and automotive electronics.',
      hrContact: { name: 'Suresh Nair', email: 'hr@vortexcore.example.com', phone: '9844444444' },
      createdBy: officer._id,
    },
    {
      name: 'Stratos Consulting',
      industry: 'Consulting',
      location: 'Gurugram, India',
      website: 'https://stratos.example.com',
      description: 'Technology advisory and enterprise digital transformation firm.',
      hrContact: { name: 'Pooja Mehta', email: 'careers@stratos.example.com', phone: '9855555555' },
      createdBy: officer._id,
    },
    {
      name: 'ShopSphere Commerce',
      industry: 'E-Commerce',
      location: 'Noida, India',
      website: 'https://shopsphere.example.com',
      description: 'High-scale omnichannel retail and logistics technology.',
      hrContact: { name: 'Deepak Verma', email: 'jobs@shopsphere.example.com', phone: '9866666666' },
      createdBy: officer._id,
    },
  ]);

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const drives = await PlacementDrive.insertMany([
    {
      company: companies[0]._id,
      jobRole: 'Software Development Engineer I',
      jobDescription: 'Design scalable microservices, REST APIs, and React frontend modules.',
      jobLocation: 'Bengaluru',
      packageCTC: 14.5,
      eligibility: {
        minCgpa: 7.5,
        eligibleBranches: ['CSE', 'IT', 'AIDS'],
        maxBacklogs: 0,
        minTenthPercentage: 70,
        minTwelfthPercentage: 70,
        passingYear: 2027,
      },
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'Data Structures'],
      applicationDeadline: new Date(now + 18 * dayMs),
      driveDate: new Date(now + 24 * dayMs),
      vacancies: 12,
      status: 'Active',
      createdBy: officer._id,
    },
    {
      company: companies[1]._id,
      jobRole: 'Backend & Payments Engineer',
      jobDescription: 'Build fault-tolerant payment gateways and financial reconciliation engines.',
      jobLocation: 'Mumbai',
      packageCTC: 16.0,
      eligibility: {
        minCgpa: 8.0,
        eligibleBranches: ['CSE', 'IT'],
        maxBacklogs: 0,
        minTenthPercentage: 75,
        minTwelfthPercentage: 75,
        passingYear: 2027,
      },
      requiredSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'Redis'],
      applicationDeadline: new Date(now + 14 * dayMs),
      driveDate: new Date(now + 21 * dayMs),
      vacancies: 6,
      status: 'Active',
      createdBy: officer._id,
    },
    {
      company: companies[2]._id,
      jobRole: 'Junior ML Engineer',
      jobDescription: 'Train, evaluate, and deploy NLP & computer vision inference pipelines.',
      jobLocation: 'Hyderabad',
      packageCTC: 18.0,
      eligibility: {
        minCgpa: 8.2,
        eligibleBranches: ['CSE', 'AIDS', 'IT'],
        maxBacklogs: 0,
        minTenthPercentage: 80,
        minTwelfthPercentage: 80,
        passingYear: 2027,
      },
      requiredSkills: ['Python', 'PyTorch', 'FastAPI', 'Docker'],
      applicationDeadline: new Date(now + 20 * dayMs),
      driveDate: new Date(now + 28 * dayMs),
      vacancies: 5,
      status: 'Active',
      createdBy: officer._id,
    },
    {
      company: companies[3]._id,
      jobRole: 'Embedded Firmware Engineer',
      jobDescription: 'Develop real-time C firmware and IoT telemetry drivers.',
      jobLocation: 'Pune',
      packageCTC: 8.5,
      eligibility: {
        minCgpa: 7.0,
        eligibleBranches: ['ECE', 'EEE', 'CSE'],
        maxBacklogs: 0,
        minTenthPercentage: 65,
        minTwelfthPercentage: 65,
        passingYear: 2027,
      },
      requiredSkills: ['Embedded C', 'C++', 'RTOS'],
      applicationDeadline: new Date(now + 12 * dayMs),
      driveDate: new Date(now + 19 * dayMs),
      vacancies: 10,
      status: 'Active',
      createdBy: officer._id,
    },
    {
      company: companies[4]._id,
      jobRole: 'Associate Technology Consultant',
      jobDescription: 'Work on cloud modernization and full-stack enterprise client solutions.',
      jobLocation: 'Gurugram',
      packageCTC: 9.2,
      eligibility: {
        minCgpa: 6.8,
        eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'AIDS'],
        maxBacklogs: 1,
        minTenthPercentage: 60,
        minTwelfthPercentage: 60,
        passingYear: 2027,
      },
      requiredSkills: ['SQL', 'Python', 'Communication'],
      applicationDeadline: new Date(now + 25 * dayMs),
      driveDate: new Date(now + 32 * dayMs),
      vacancies: 15,
      status: 'Upcoming',
      createdBy: officer._id,
    },
    {
      company: companies[5]._id,
      jobRole: 'Full-Stack Web Developer',
      jobDescription: 'Build storefront experiences and warehouse fulfillment dashboards.',
      jobLocation: 'Noida',
      packageCTC: 11.0,
      eligibility: {
        minCgpa: 7.0,
        eligibleBranches: ['CSE', 'IT', 'AIDS'],
        maxBacklogs: 0,
        minTenthPercentage: 65,
        minTwelfthPercentage: 65,
        passingYear: 2027,
      },
      requiredSkills: ['React', 'TypeScript', 'Node.js'],
      applicationDeadline: new Date(now + 10 * dayMs),
      driveDate: new Date(now + 15 * dayMs),
      vacancies: 8,
      status: 'Active',
      createdBy: officer._id,
    },
    {
      company: companies[0]._id,
      jobRole: 'Cloud SRE Intern-to-FTE',
      jobDescription: 'Automate CI/CD pipelines and Kubernetes cluster observability.',
      jobLocation: 'Bengaluru',
      packageCTC: 12.0,
      eligibility: {
        minCgpa: 7.2,
        eligibleBranches: ['CSE', 'IT', 'ECE'],
        maxBacklogs: 0,
        minTenthPercentage: 65,
        minTwelfthPercentage: 65,
        passingYear: 2026,
      },
      requiredSkills: ['Linux', 'Docker', 'Kubernetes'],
      applicationDeadline: new Date(now - 10 * dayMs),
      driveDate: new Date(now - 5 * dayMs),
      vacancies: 4,
      status: 'Completed',
      createdBy: officer._id,
    },
    {
      company: companies[4]._id,
      jobRole: 'Data Analyst',
      jobDescription: 'Analyze client operational metrics and build executive BI dashboards.',
      jobLocation: 'Hyderabad',
      packageCTC: 7.5,
      eligibility: {
        minCgpa: 6.5,
        eligibleBranches: ['CSE', 'IT', 'ECE', 'MECH', 'AIDS'],
        maxBacklogs: 0,
        minTenthPercentage: 60,
        minTwelfthPercentage: 60,
        passingYear: 2026,
      },
      requiredSkills: ['SQL', 'Python', 'Tableau'],
      applicationDeadline: new Date(now - 15 * dayMs),
      driveDate: new Date(now - 8 * dayMs),
      vacancies: 6,
      status: 'Completed',
      createdBy: officer._id,
    },
    {
      company: companies[1]._id,
      jobRole: 'Security Analyst',
      jobDescription: 'Conduct application security audits and threat modeling.',
      jobLocation: 'Mumbai',
      packageCTC: 13.0,
      eligibility: {
        minCgpa: 8.5,
        eligibleBranches: ['CSE', 'IT'],
        maxBacklogs: 0,
        minTenthPercentage: 85,
        minTwelfthPercentage: 85,
        passingYear: 2027,
      },
      requiredSkills: ['OWASP', 'Networking', 'Python'],
      applicationDeadline: new Date(now - 2 * dayMs),
      driveDate: new Date(now + 4 * dayMs),
      vacancies: 3,
      status: 'Closed',
      createdBy: officer._id,
    },
  ]);

  const sampleApps = [
    { stuIdx: 0, driveIdx: 0, status: 'Shortlisted', remarks: 'Cleared coding round with 95% score.' },
    { stuIdx: 0, driveIdx: 1, status: 'Applied', remarks: 'Application submitted.' },
    { stuIdx: 1, driveIdx: 0, status: 'Selected', remarks: 'Final HR offer extended.' },
    { stuIdx: 1, driveIdx: 1, status: 'Interview Scheduled', remarks: 'Technical round scheduled at 2 PM.' },
    { stuIdx: 2, driveIdx: 0, status: 'Under Review', remarks: 'Resume under screening.' },
    { stuIdx: 3, driveIdx: 3, status: 'Assessment Scheduled', remarks: 'Online test link sent.' },
    { stuIdx: 5, driveIdx: 2, status: 'Selected', remarks: 'Offered ML Engineer role.' },
    { stuIdx: 6, driveIdx: 5, status: 'Rejected', remarks: 'Did not clear round 1 cutoff.' },
    { stuIdx: 9, driveIdx: 1, status: 'Selected', remarks: 'Offered Backend Engineer role.' },
    { stuIdx: 11, driveIdx: 5, status: 'On Hold', remarks: 'Waitlisted after technical interview.' },
    { stuIdx: 13, driveIdx: 6, status: 'Selected', remarks: 'Batch 2026 offer accepted.' },
    { stuIdx: 14, driveIdx: 7, status: 'Selected', remarks: 'Batch 2026 offer accepted.' },
    { stuIdx: 15, driveIdx: 6, status: 'Selected', remarks: 'Batch 2026 offer accepted.' },
  ];

  for (const item of sampleApps) {
    const stu = studentDocs[item.stuIdx];
    const drv = drives[item.driveIdx];
    await Application.create({
      student: stu.user._id,
      studentProfile: stu.profile._id,
      drive: drv._id,
      company: drv.company,
      status: item.status,
      statusHistory: [
        {
          status: 'Applied',
          remarks: 'Application submitted by student.',
          updatedBy: stu.user._id,
          updatedAt: new Date(now - 3 * dayMs),
        },
        ...(item.status !== 'Applied'
          ? [
              {
                status: item.status,
                remarks: item.remarks,
                updatedBy: officer._id,
                updatedAt: new Date(now - 1 * dayMs),
              },
            ]
          : []),
      ],
    });

    if (item.status === 'Selected') {
      await StudentProfile.findByIdAndUpdate(stu.profile._id, {
        isPlaced: true,
        placedCompany: drv.company,
        placedPackageLPA: drv.packageCTC,
      });
    }
  }

  await Announcement.create({
    title: '2026-27 Campus Placement Season Kickoff',
    content:
      'All eligible students must complete their academic profiles and upload updated PDF resumes before applying to active drives.',
    priority: 'important',
    targetBranches: [],
    createdBy: officer._id,
  });

  await Notification.insertMany([
    {
      recipient: studentDocs[0].user._id,
      title: 'Shortlisted for ApexCloud Systems',
      message: 'Congratulations! You have been shortlisted for Software Development Engineer I.',
      type: 'application',
      isRead: false,
    },
    {
      recipient: studentDocs[0].user._id,
      title: 'New Drive: FinPulse Technologies',
      message: 'FinPulse Technologies (16.0 LPA) is now accepting applications.',
      type: 'drive',
      isRead: false,
    },
  ]);

  if (!silent) {
    console.log('Database seeded successfully!');
    console.log('Demo Super Admin: superadmin@placementtracker.demo / Admin@1234');
    console.log('Demo Officer (TPO): officer@placementtracker.demo / Officer@1234');
    console.log('Demo Student: student@placementtracker.demo / Student@1234');
  }
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
