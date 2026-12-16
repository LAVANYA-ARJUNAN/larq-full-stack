const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const parseArgs = () => {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--')) {
      const [key, ...rest] = arg.slice(2).split('=');
      args[key] = rest.join('=');
    }
  }
  return args;
};

const createAdmin = async () => {
  try {
    const args = parseArgs();
    const name = args.name || process.env.ADMIN_NAME || 'AERA Administrator';
    const email = (args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = args.password || process.env.ADMIN_PASSWORD || '';

    if (!email || !password) {
      console.error(
        'Usage: node utils/createAdmin.js --email=admin@domain.com --password=StrongPassword123 [--name="Admin Name"]'
      );
      console.error('Or set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.');
      process.exit(1);
    }

    if (password.length < 8) {
      console.error('Admin password must be at least 8 characters long.');
      process.exit(1);
    }

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      if (args.name) existing.name = name;
      if (args.password) existing.password = password;
      await existing.save();
      console.log(`Updated existing user (${email}) to role: admin.`);
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
      });
      console.log(`Created new admin account for ${email}.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Failed to create admin user:', error.message);
    process.exit(1);
  }
};

createAdmin();
