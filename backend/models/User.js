const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'employer', 'officer', 'admin'], required: true },
  profile: {
    photo: String,
    qualification: String,
    dob: Date,
    address: String,
    cgpa: String,
    companyName: String
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);