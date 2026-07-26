import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { connectDatabase } from './src/config/database.js';

const emailInput = process.argv[2];
const passwordInput = process.argv[3];

if (!emailInput) {
  console.error('\n❌ Please provide an email address.');
  console.log('\nUsage:');
  console.log('  node create-admin.js <email> [custom-password]\n');
  process.exit(1);
}

const run = async () => {
  try {
    await connectDatabase();
    
    // Check if user already exists
    let user = await User.findOne({ email: emailInput.toLowerCase() });
    const targetPassword = passwordInput || 'AdminPassword123!';
    
    if (user) {
      // User exists, promote them to admin and update password if custom one is provided
      user.role = 'admin';
      user.isEmailVerified = true;
      if (passwordInput) {
        user.password = passwordInput;
      }
      await user.save();
      console.log(`\n🎉 Success! User "${user.name}" (${user.email}) has been updated.`);
      console.log(`  🛡️  Role:     admin`);
      if (passwordInput) {
        console.log(`  🔑 Password: ${passwordInput}`);
      } else {
        console.log(`  🔑 Password: [Unchanged]`);
      }
    } else {
      // User does not exist, create a new admin user
      user = await User.create({
        name: 'Super Admin',
        email: emailInput.toLowerCase(),
        password: targetPassword,
        role: 'admin',
        isEmailVerified: true
      });
      console.log('\n🎉 Success! Created a brand new Admin account:');
      console.log(`  📧 Email:    ${user.email}`);
      console.log(`  🔑 Password: ${targetPassword}\n`);
    }
  } catch (error) {
    console.error('\n❌ An error occurred:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

run();
