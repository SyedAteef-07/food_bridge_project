const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const FoodListing = require('../models/FoodListing');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { isDbAvailable, createListing, getAvailableListings, findListingById, updateListing } = require('../utils/fallbackStore');

const getListingModel = async () => {
  if (isDbAvailable()) {
    return {
      create: (data) => {
        const listing = new FoodListing(data);
        return listing.save();
      },
      findAvailable: () => FoodListing.find({ status: 'available' }).populate('restaurant', 'name location'),
      findById: (id) => FoodListing.findById(id),
      update: (listing) => listing.save(),
    };
  }
  return {
    create: async (data) => createListing(data),
    findAvailable: async () => getAvailableListings(),
    findById: async (id) => findListingById(id),
    update: async (listing) => updateListing(listing._id || listing.id, listing),
  };
};

// Post Food (Restaurants only)
router.post('/list', auth, async (req, res) => {
  if (req.user.role !== 'restaurant') return res.status(403).json({ msg: 'Access restricted to Restaurants.' });
  const { foodType, quantity } = req.body;
  try {
    const model = await getListingModel();
    const newListing = await model.create({ restaurant: req.user.id, foodType, quantity });
    res.json({ msg: 'Food item listed successfully!', listing: newListing });
  } catch (err) { res.status(500).json({ msg: 'Server Error' }); }
});

// View Available Food (NGOs only)
router.get('/available', auth, async (req, res) => {
  try {
    const model = await getListingModel();
    const listings = await model.findAvailable();
    res.json(listings);
  } catch (err) { res.status(500).json({ msg: 'Server Error' }); }
});

router.post('/feedback', auth, async (req, res) => {
  try {
    const { listingId, restaurantId, rating, comment } = req.body;
    if (req.user.role !== 'ngo') return res.status(403).json({ msg: 'Only NGOs can submit feedback.' });

    const feedback = new Feedback({
      listingId,
      restaurant: restaurantId,
      ngo: req.user.id,
      rating,
      comment
    });
    await feedback.save();
    res.json({ msg: 'Feedback sent successfully.' });
  } catch (err) {
    res.status(500).json({ msg: 'Server Error' });
  }
});

router.get('/feedback/:restaurantId', auth, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ restaurant: req.params.restaurantId }).populate('ngo', 'name');
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ msg: 'Server Error' });
  }
});

// Claim Food (NGOs only)
router.put('/claim/:id', auth, async (req, res) => {
  if (req.user.role !== 'ngo') return res.status(403).json({ msg: 'Access restricted to NGOs.' });
  try {
    const model = await getListingModel();
    let listing = await model.findById(req.params.id);
    if (!listing) return res.status(404).json({ msg: 'Listing matching this ID not found.' });
    if (listing.status !== 'available') return res.status(400).json({ msg: 'Food already claimed.' });

    listing.status = 'claimed';
    listing.claimedBy = req.user.id;
    await model.update(listing);
    res.json({ msg: 'Food claimed successfully!' });
  } catch (err) { res.status(500).json({ msg: 'Server Error' }); }
});

module.exports = router;