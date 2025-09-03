
const User = require("../models/user.js");

module.exports.signup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signupregisteration = async (req, res) => {
    try {
        let { username, email, Password } = req.body;
        const newUser = new User({
            username, email
        });
        const signup = await User.register(newUser, Password);
        console.log(signup);
        req.login(signup, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome To The WanderLust!");
            res.redirect("/listings");
        });
    }
    catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

module.exports.loginform=(req, res) => {
    res.render("users/login.ejs");
};




module.exports.login=async (req, res) => {
        req.flash("success", "Welcome Back To Wandurlust!");
        let redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
    };

module.exports.logout=(req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are Logged out!");
        res.redirect("/listings");
    });
};

