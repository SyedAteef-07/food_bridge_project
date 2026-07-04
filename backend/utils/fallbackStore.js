const users = [];
const listings = [];
const otpTokens = [];

let dbAvailable = false;

const setDbAvailability = (available) => {
  dbAvailable = available;
};

const isDbAvailable = () => dbAvailable;

const makeId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const findUserByEmail = async (email) => users.find((user) => user.email === email) || null;

const findUserById = async (id) => users.find((user) => user.id === id || user._id === id) || null;

const createUser = async (data) => {
  const user = {
    _id: makeId(),
    id: makeId(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users.push(user);
  return user;
};

const createListing = async (data) => {
  const listing = {
    _id: makeId(),
    id: makeId(),
    status: 'available',
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  listings.push(listing);
  return listing;
};

const getAvailableListings = async () => listings.filter((listing) => listing.status === 'available');

const findListingById = async (id) => listings.find((listing) => listing.id === id || listing._id === id) || null;

const updateListing = async (id, updates) => {
  const index = listings.findIndex((listing) => listing.id === id || listing._id === id);
  if (index === -1) return null;
  listings[index] = { ...listings[index], ...updates, updatedAt: new Date().toISOString() };
  return listings[index];
};

const createOtpToken = async (data) => {
  otpTokens.splice(0, otpTokens.length, ...otpTokens.filter((token) => token.email !== data.email));
  const token = {
    _id: makeId(),
    id: makeId(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  otpTokens.push(token);
  return token;
};

const findValidOtpToken = async (email, otp) => {
  return otpTokens.find((token) => token.email === email && token.otp === otp && !token.used && new Date(token.expiresAt) > new Date()) || null;
};

const markOtpTokenUsed = async (tokenId) => {
  const token = otpTokens.find((entry) => entry._id === tokenId || entry.id === tokenId);
  if (!token) return null;
  token.used = true;
  token.updatedAt = new Date().toISOString();
  return token;
};

const updateUserPassword = async (email, password) => {
  const user = users.find((entry) => entry.email === email);
  if (!user) return null;
  user.password = password;
  user.updatedAt = new Date().toISOString();
  return user;
};

module.exports = {
  setDbAvailability,
  isDbAvailable,
  findUserByEmail,
  findUserById,
  createUser,
  createListing,
  getAvailableListings,
  findListingById,
  updateListing,
  createOtpToken,
  findValidOtpToken,
  markOtpTokenUsed,
  updateUserPassword,
};
