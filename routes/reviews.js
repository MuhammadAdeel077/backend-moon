const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');

// Validation rules
const reviewValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('branch').isIn(['Naran', 'Besar']).withMessage('Invalid branch selected'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().isLength({ min: 10 }).withMessage('Comment must be at least 10 characters'),
];

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Public
router.post('/', reviewValidation, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { name, email, branch, rating, comment } = req.body;

    // Create review
    const review = await Review.create({
      name,
      email,
      branch,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It will be visible after approval.',
      data: review,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reviews
// @desc    Get all approved reviews (public)
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { branch, limit } = req.query;
    
    const query = { isApproved: true };
    if (branch) {
      query.branch = branch;
    }

    let reviewsQuery = Review.find(query).sort({ createdAt: -1 });
    
    if (limit) {
      reviewsQuery = reviewsQuery.limit(parseInt(limit));
    }

    const reviews = await reviewsQuery;

    // Calculate average rating
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating: parseFloat(averageRating),
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reviews/all
// @desc    Get all reviews including unapproved (admin)
// @access  Private (should add auth middleware)
router.get('/all', async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reviews/:id
// @desc    Get single review
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }
    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/reviews/:id/approve
// @desc    Approve or unapprove a review
// @access  Private
router.put('/:id/approve', async (req, res, next) => {
  try {
    const { isApproved } = req.body;

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    res.status(200).json({
      success: true,
      message: isApproved ? 'Review approved' : 'Review unapproved',
      data: review,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
