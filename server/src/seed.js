import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import ExchangeRequest from './models/ExchangeRequest.js';
import LearningGoal from './models/LearningGoal.js';

dotenv.config();

const demoStudents = [
  {
    name: 'Aarav Patel',
    email: 'aarav@college.edu',
    password: 'password123',
    college: 'NIT Surat',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    bio: 'Full-stack web developer interested in system design and peer learning.',
    interests: ['Web Development', 'Open Source', 'UI Design'],
    teachSkills: [
      { name: 'React', category: 'Programming & Tech', level: 'Advanced' },
      { name: 'Node.js', category: 'Programming & Tech', level: 'Intermediate' },
    ],
    learnSkills: [
      { name: 'UI/UX Design', category: 'Design & Creative', level: 'Beginner' },
      { name: 'Python', category: 'Data & AI', level: 'Intermediate' },
    ],
  },
  {
    name: 'Priya Shah',
    email: 'priya@college.edu',
    password: 'password123',
    college: 'IIT Bombay',
    department: 'Interaction Design',
    year: '3rd Year',
    bio: 'Product designer crafting clean interfaces in Figma. Excited to learn React!',
    interests: ['Figma', 'Design Systems', 'Frontend'],
    teachSkills: [
      { name: 'UI/UX Design', category: 'Design & Creative', level: 'Advanced' },
      { name: 'Figma', category: 'Design & Creative', level: 'Advanced' },
    ],
    learnSkills: [
      { name: 'React', category: 'Programming & Tech', level: 'Beginner' },
      { name: 'Tailwind CSS', category: 'Programming & Tech', level: 'Beginner' },
    ],
  },
  {
    name: 'Rahul Mehta',
    email: 'rahul@college.edu',
    password: 'password123',
    college: 'BITS Pilani',
    department: 'Data Science',
    year: '4th Year',
    bio: 'Machine learning practitioner building predictive analytics tools.',
    interests: ['Machine Learning', 'Python', 'Data Visualization'],
    teachSkills: [
      { name: 'Python', category: 'Data & AI', level: 'Advanced' },
      { name: 'Machine Learning', category: 'Data & AI', level: 'Intermediate' },
    ],
    learnSkills: [
      { name: 'Node.js', category: 'Programming & Tech', level: 'Beginner' },
      { name: 'Public Speaking', category: 'Communication', level: 'Beginner' },
    ],
  },
  {
    name: 'Neha Joshi',
    email: 'neha@college.edu',
    password: 'password123',
    college: 'Delhi University',
    department: 'Mass Communication',
    year: '2nd Year',
    bio: 'Debater and content strategist learning web development.',
    interests: ['Public Speaking', 'Digital Marketing', 'Writing'],
    teachSkills: [
      { name: 'Public Speaking', category: 'Communication', level: 'Advanced' },
      { name: 'Digital Marketing', category: 'Business & Marketing', level: 'Intermediate' },
    ],
    learnSkills: [
      { name: 'React', category: 'Programming & Tech', level: 'Beginner' },
      { name: 'Figma', category: 'Design & Creative', level: 'Beginner' },
    ],
  },
];

const seed = async () => {
  await connectDB();

  await User.deleteMany({});
  await ExchangeRequest.deleteMany({});
  await LearningGoal.deleteMany({});

  const users = [];
  for (const data of demoStudents) {
    users.push(await User.create(data));
  }

  // Sample exchange requests for demo student Aarav (users[0])
  await ExchangeRequest.create([
    {
      sender: users[1]._id,
      receiver: users[0]._id,
      offeredSkill: 'UI/UX Design',
      requestedSkill: 'React',
      message: 'Hey Aarav! Happy to help with Figma & UI/UX if you can walk me through React hooks.',
      status: 'pending',
    },
    {
      sender: users[0]._id,
      receiver: users[2]._id,
      offeredSkill: 'Node.js',
      requestedSkill: 'Python',
      message: 'Would love to swap Node.js API basics for Python data workflows.',
      status: 'accepted',
    },
  ]);

  // Sample learning time goals for Aarav (users[0])
  await LearningGoal.create([
    {
      user: users[0]._id,
      skillName: 'UI/UX Design',
      totalHours: 20,
      dailyMinutes: 45,
      completedHours: 6,
    },
    {
      user: users[0]._id,
      skillName: 'Python',
      totalHours: 30,
      dailyMinutes: 60,
      completedHours: 12,
    },
  ]);

  console.log('Seeded 4 demo students, 2 exchange requests, and 2 learning goals.');
  console.log('Demo login -> Email: aarav@college.edu | Password: password123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
