const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OtpToken = require('../models/OtpToken');
const { isDbAvailable, findUserByEmail, findUserById, createUser, createOtpToken, findValidOtpToken, markOtpTokenUsed, updateUserPassword } = require('../utils/fallbackStore');
const { saveBase64File } = require('../utils/storage');

const createToken = (user) => {
  const payload = { user: { id: user.id || user._id, role: user.role } };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
};

const getUserModel = async () => {
  if (isDbAvailable()) {
    return { findOne: (query) => User.findOne(query), create: (data) => {
      const user = new User(data);
      return user.save();
    } };
  }
  return {
    findOne: async (query) => findUserByEmail(query.email),
    create: async (data) => createUser(data),
  };
};

// Signup Link
router.post('/signup', async (req, res) => {
  const { name, email, password, role, location, description, phone, website, profileImage, addressProof } = req.body;
  try {
    const model = await getUserModel();
    let user = await model.findOne({ email });
    if (user) return res.status(400).json({ msg: 'Account already registered.' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let profileImagePath = '';
    let addressProofPath = '';

    if (profileImage) {
      profileImagePath = saveBase64File(profileImage, `${Date.now()}-profile.png`);
    }
    if (addressProof) {
      addressProofPath = saveBase64File(addressProof, `${Date.now()}-address.png`);
    }

    user = await model.create({
      name,
      email,
      password: hashedPassword,
      role,
      location,
      description,
      phone,
      website,
      profileImage: profileImagePath,
      addressProof: addressProofPath,
      verificationStatus: 'pending'
    });

    const token = createToken(user);
    res.json({ token, role: user.role, name: user.name, profileImage: user.profileImage, verificationStatus: user.verificationStatus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// Login Link
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const model = await getUserModel();
    let user = await model.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials.' });

    const token = createToken(user);
    res.json({ token, role: user.role, name: user.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ msg: 'Token missing' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = isDbAvailable() ? await User.findById(decoded.user.id) : await findUserById(decoded.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    res.json({
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      description: user.description,
      phone: user.phone,
      website: user.website,
      profileImage: user.profileImage,
      addressProof: user.addressProof,
      verificationStatus: user.verificationStatus
    });
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = isDbAvailable() ? await User.findOne({ email }) : await findUserByEmail(email);
    if (!user) return res.status(404).json({ msg: 'No account found with that email.' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    if (isDbAvailable()) {
      await OtpToken.deleteMany({ email });
      await OtpToken.create({ email, otp, expiresAt });
    } else {
      await createOtpToken({ email, otp, expiresAt, used: false });
    }

    console.log(`OTP for ${email}: ${otp}`);

    res.json({ msg: 'OTP sent to your registered email.', email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    let tokenDoc;
    if (isDbAvailable()) {
      tokenDoc = await OtpToken.findOne({ email, otp, used: false, expiresAt: { $gt: new Date() } });
    } else {
      tokenDoc = await findValidOtpToken(email, otp);
    }
    if (!tokenDoc) return res.status(400).json({ msg: 'Invalid or expired OTP.' });

    const user = isDbAvailable() ? await User.findOne({ email }) : await findUserByEmail(email);
    if (!user) return res.status(404).json({ msg: 'Account not found.' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    if (isDbAvailable()) {
      user.password = hashedPassword;
      await user.save();
      tokenDoc.used = true;
      await tokenDoc.save();
    } else {
      await updateUserPassword(email, hashedPassword);
      await markOtpTokenUsed(tokenDoc._id || tokenDoc.id);
    }

    res.json({ msg: 'Password updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;