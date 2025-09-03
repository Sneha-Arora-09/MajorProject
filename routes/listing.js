
const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { islogedin, isowner } = require("../middleware.js");
const { validatelisting } = require("../middleware.js");
const listingcontroller = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });


//index route
router.route("/")
    .get(wrapAsync(listingcontroller.index))
    .post(validatelisting, islogedin, upload.single('listing[image]'),
     wrapAsync(listingcontroller.createListing));

//new route
router.get("/new", islogedin, listingcontroller.rendernewform);

//show route 
router.route("/:id")
    .get(wrapAsync(listingcontroller.showlisting))
    .put(validatelisting, islogedin, isowner,upload.single('listing[image]'), wrapAsync(listingcontroller.updatelisting))
    .delete(islogedin, isowner, wrapAsync(listingcontroller.destroylisting));

//edit route
router.get("/:id/edit", islogedin, isowner, wrapAsync(listingcontroller.editlisting));

module.exports = router;