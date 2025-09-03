const ExpressError = require("./utils/ExpressError.js");
const { listingschema } = require("./schema.js");
const { reviewSchema } = require("./schema.js");
const Listing = require('./models/listings.js');
const Review = require('./models/review.js');


module.exports.islogedin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "you must be logged in to create listings!");
        return res.redirect("/login");
    }
    next();
}

module.exports.SaveredirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};


module.exports.isowner = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this Listing!");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.isauthorreview = async (req, res, next) => {
    let { id, reviewid } = req.params;
    const review = await Review.findById(reviewid);

    if (!review.author || !review.author.equals(req.user._id)) {
        req.flash("error","You don’t have permission to delete this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};


module.exports.validatelisting = (req, res, next) => {
    let { error } = listingschema.validate(req.body);
    if (error) {
        let errmsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(404, errmsg);
    } else {
        next();
    }
};

module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errmsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(404, errmsg);
    } else {
        next();
    }
};



