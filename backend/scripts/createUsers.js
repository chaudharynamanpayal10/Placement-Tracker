const dns = require('dns');

dns.setServers(['1.1.1.1', '8.8.8.8']);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const config = require('../config/env');
const User = require('../models/User');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createUser() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('\nConnected to MongoDB');

    console.log('\n1. Super Admin');
    console.log('2. Placement Officer (TPO)');

    const choice = await ask('\nSelect account type (1/2): ');

    if (!['1', '2'].includes(choice.trim())) {
      throw new Error('Invalid account selection.');
    }

    const role = choice.trim() === '1' ? 'super_admin' : 'officer';

    const name = (await ask('Enter full name: ')).trim();
    const email = (await ask('Enter email: ')).trim().toLowerCase();
    const phone = (await ask('Enter phone number: ')).trim();
    const password = await ask('Enter password (minimum 6 characters): ');

    if (!name || !email || !phone || password.length < 6) {
      throw new Error('Invalid details. Check all fields and password length.');
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error('This email is already registered.');
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      isActive: true,
    });

    console.log('\nAccount created successfully!');
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Password: Not displayed for security.');

  } catch (error) {
    console.error('\nError:', error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

createUser();
