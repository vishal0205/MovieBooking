const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function makeUserAdmin(email) {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        
        const user = await User.findOneAndUpdate(
            { email: email },
            { role: 'admin' },
            { new: true }
        );
        
        if (user) {
            console.log(`✅ ${user.name} (${user.email}) is now an admin!`);
        } else {
            console.log('❌ User not found');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

// Usage: node src/utils/makeAdmin.js
const emailToPromote = 'vishal@gmail.com'; // Replace with your email
makeUserAdmin(emailToPromote);
