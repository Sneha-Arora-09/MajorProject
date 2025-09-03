
const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require('../models/review.js');
const Listing = require('../models/listings.js');
const { validateReview, islogedin } = require("../middleware.js");
const { isauthorreview } = require("../middleware.js");
const reviewcontroller = require("../controllers/review.js");


router.post("/", islogedin, validateReview, wrapAsync(reviewcontroller.createreview));

router.delete("/:reviewid", islogedin, isauthorreview, wrapAsync(reviewcontroller.deletereview));

module.exports = router;
