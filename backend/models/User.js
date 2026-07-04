const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['restaurant', 'ngo'], required: true },
  location: { type: String, required: true },
  addressProof: { type: String, default: '' },
  profileImage: { type: String, default: '' },
  verificationStatus: { type: String, enum: ['pending', 'verified'], default: 'pending' },
  description: { type: String, default: '' },
  phone: { type: String, default: '' },
  website: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);