
const Listing = require('../models/listings.js');
const axios = require('axios');

module.exports.index = async (req, res) => {
    let alllist = await Listing.find({});
    res.render("listings/index", { alllist });
};

module.exports.rendernewform = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showlisting = async (req, res) => {
    let { id } = req.params;
    const list = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" }
        }).populate("owner");
    if (!list) {
        req.flash("error", "Listings you Requested for does Not Exit..!");
        return res.redirect("/listings");
    }
    res.render("listings/show", { listing: list });
};



module.exports.createListing = async (req, res, next) => {
    try {
        let locationQuery = req.body.listing.location;
        const geoapifyUrl = `https://api.geoapify.com/v1/geocode/search?text=
        ${encodeURIComponent(locationQuery)}&apiKey=e69c5820d21b48f696e918c12fa35548`;

        // Make the GET request to Geoapify
        const geocodingResponse = await axios.get(geoapifyUrl);
        const geocodingResult = geocodingResponse.data;
        console.log("Geoapify Geocoding Result:", geocodingResult);

        // Check if a feature was found before accessing its properties
        if (geocodingResult.features && geocodingResult.features.length > 0) {
            // Get the geometry from the Geoapify response
            const geometry = geocodingResult.features[0].geometry;

            // Extract variables from the request for the new listing
            const url = req.file.path;
            const filename = req.file.filename;

            // Create a new listing instance
            const newListing = new Listing(req.body.listing);
            newListing.owner = req.user._id;
            newListing.image = { url, filename };

            // Assign the geometry data to the new listing object
            newListing.geometry = geometry;

            // Save the new listing to the database
            const savedListing = await newListing.save();

            // Log the saved listing and flash a success message
            console.log(savedListing.geometry.coordinates);
            req.flash("success", "New Listing Created!");
            res.redirect("/listings");
        } else {
            console.log('No coordinates found for the provided location.');
            req.flash("error", "Location not found. Please try a different address.");
            res.redirect("/listings/new"); // Redirect back to the creation form
        }

    } catch (error) {
        console.error('Error during geocoding or saving:', error);
        req.flash("error", "An error occurred. Please try again later.");
        res.redirect("/listings/new");
    }
};


// module.exports.createlisting = async (req, res) => {
//     let url = req.file.path;
//     let filename = req.file.filename;
//     const newlisting = new Listing(req.body.listing);
//     newlisting.owner = req.user._id;
//     newlisting.image = { url, filename };
//     await newlisting.save();
//     req.flash("success", "New listing created");
//     res.redirect("/listings");
// };


module.exports.editlisting = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listings you Requested for does Not Exit..!");
        return res.redirect("/listings");
    }
    let originalimageUrl=listing.image.url;
    originalimageUrl=originalimageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit.ejs", { listing ,originalimageUrl});
};

module.exports.updatelisting = async (req, res) => {
    let { id } = req.params;
    const updatedData = { ...req.body.listing };
    if (!updatedData.image || updatedData.image.trim() === "") {
        delete updatedData.image;
    }
    let listing = await Listing.findByIdAndUpdate(id, updatedData,
        { runValidators: true });
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", " listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroylisting = async (req, res) => {
    let { id } = req.params;
    const deletelisting = await Listing.findByIdAndDelete(id);
    console.log(deletelisting);
    req.flash("success", "listing Deleted");
    res.redirect("/listings");
};