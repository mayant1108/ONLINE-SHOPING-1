const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Get all categories
router.get('/', async (req, res) => {
  try {
    if (req.query.includeCounts === 'true') {
      const categories = await Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            sampleImage: { $first: '$image' }
          }
        },
        { $sort: { count: -1, _id: 1 } },
        {
          $project: {
            _id: 0,
            name: '$_id',
            count: 1,
            sampleImage: 1
          }
        }
      ]);

      return res.json(categories);
    }

    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
