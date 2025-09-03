
const Review = require('../models/review.js');
const Listing = require('../models/listings.js');

module.exports.createreview=async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
      await newReview.save();
    listing.reviews.push(newReview);
   
  
    await listing.save();
    req.flash("success", "New Review created");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.deletereview=async (req, res) => {
    let { id, reviewid } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewid } });
    await Review.findByIdAndDelete(reviewid);
    req.flash("success", " Review Deleted");
    res.redirect(`/listings/${id}`);
};




