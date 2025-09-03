if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
}

const mongostore = require("connect-mongo");
const mongoose = require("mongoose");
const express = require("express");
const app = express();
const methodoverride = require("method-override");
const ejsmate = require("ejs-mate");
const listingsrouter = require("./routes/listing.js");
const reviewsrouter = require("./routes/review.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const Localstrategy = require("passport-local");
const User = require("./models/user.js");
const userrouter = require("./routes/user.js");
const DbURL = process.env.ATLASDB_URL;

main().then(() => {
    console.log();
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(DbURL);
    console.log("mongo connected");
}

const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodoverride('_method'));
app.engine("ejs", ejsmate);


const store = mongostore.create({
    mongoUrl: DbURL,
    crypto: {
        secret: process.env.SECRET,
    },
    touchafter: 24 * 3600,
});

store.on("error", () => {
    console.log("ERROR in mongo SESSION STORE ",err);
});

const sessionoptions = {
    store,
    secret:  process.env.SECRET, saveUninitialized: true, resave: false,
    cookie: {
        expires: Date.now() + 7 * 20 * 60 * 60 * 1000,
        maxAge: 7 * 20 * 60 * 60 * 1000,
        httpsOnly: true,
    },
};

app.use(session(sessionoptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new Localstrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;

    next();
});

app.use("/listings", listingsrouter);
app.use("/listings/:id/reviews", reviewsrouter);
app.use("/", userrouter);

app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page not Found"));
});

app.get("/", (req, res) => {
    res.send("working");
});


app.use((err, req, res, next) => {
    let { status = 404, message = "Something went Wrong" } = err;
    res.status(status).render("error.ejs", { message });
});

app.listen(8080, () => {
    console.log("Server is lisening to the Port");
});
