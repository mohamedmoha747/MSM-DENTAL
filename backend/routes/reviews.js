const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Review = require('../models/Review');

const router = express.Router();
const filePath = path.join(__dirname, '..', 'data', 'reviews.json');

const mongoReady = () => mongoose.connection.readyState === 1;

const readFileReviews = async () => {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const writeFileReviews = async (reviews) => {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(reviews, null, 2));
};

const sortNewestFirst = (reviews) =>
  [...reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

router.get('/', async (req, res) => {
  try {
    if (mongoReady()) {
      const reviews = await Review.find().sort({ createdAt: -1 });
      return res.json(reviews);
    }

    res.json(sortNewestFirst(await readFileReviews()));
  } catch (error) {
    res.status(500).json({ message: 'Could not load reviews.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (mongoReady()) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ message: 'Review not found.' });
      }

      const review = await Review.findById(req.params.id);
      if (!review) {
        return res.status(404).json({ message: 'Review not found.' });
      }
      return res.json(review);
    }

    const review = (await readFileReviews()).find((item) => item._id === req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }
    res.json(review);
  } catch (error) {
    res.status(500).json({ message: 'Could not load this review.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const review = String(req.body.review || '').trim();
    const city = String(req.body.city || '').trim();
    const branch = String(req.body.branch || '').trim();
    const rating = Number(req.body.rating);

    if (!name || name.length > 80 || !review || review.length > 1000 || city.length > 80 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Enter your name, a rating from 1 to 5, and your review.' });
    }

    if (mongoReady()) {
      const created = await Review.create({ name, review, rating, city, branch });
      return res.status(201).json(created);
    }

    const created = {
      _id: crypto.randomUUID(),
      name,
      review,
      rating,
      city,
      branch,
      createdAt: new Date().toISOString(),
    };
    const reviews = await readFileReviews();
    reviews.push(created);
    await writeFileReviews(reviews);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: 'Could not save this review.' });
  }
});

module.exports = router;
