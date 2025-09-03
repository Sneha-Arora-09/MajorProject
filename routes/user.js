const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { SaveredirectUrl } = require("../middleware.js");
const usercontroller=require("../controllers/user.js");

//SIGNUP
router.route("/signup")
.get( usercontroller.signup)
.post( wrapAsync(usercontroller.signupregisteration));

//LOGIN
router.route("/login")
.get( usercontroller.loginform)
.post( SaveredirectUrl, passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
}), usercontroller.login);

router.get("/logout",usercontroller.logout); 

module.exports = router;
