require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const session = require("express-session");
const cookieParser = require("cookie-parser");
const passportLocalMongoose = require("passport-local-mongoose");
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use("/css", express.static(__dirname + "/public/css"));
app.use("/images", express.static(__dirname + "/public/images"));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-secret-in-env",
    resave: false,
    saveUninitialized: false,
  }),
);
app.use(passport.initialize());
app.use(passport.session());

mongoose.connect(process.env.MONGO_URL); // for whatever reason, i cant connect to my db and cant figure out why.

const userSchema = new mongoose.Schema({
  email: { type: String, required: true },
  googleId: String,
});
userSchema.plugin(passportLocalMongoose);

const User = mongoose.model("User", userSchema);

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/secrets",
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ googleId: profile.id });
          if (!user)
            user = await User.create({
              username: profile.displayName,
              email: profile.emails?.[0]?.value || "",
              googleId: profile.id,
            });
          done(null, user);
        } catch (error) {
          done(error);
        }
      },
    ),
  );
}

function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

app.get("/", (req, res) => res.sendFile(__dirname + "/pages/index.html"));

app.get("/register", (req, res) =>
  res.sendFile(__dirname + "/pages/register.html"),
);

app.get("/login", (req, res) => res.sendFile(__dirname + "/pages/login.html"));

app.post("/register", async (req, res) => {
  try {
    const user = await User.register(
      new User({ username: req.body.username, email: req.body.email }),
      req.body.password,
    );
    req.login(user, (error) => {
      if (error) return res.redirect("/register");
      res.redirect("/secrets");
    });
  } catch (error) {
    res
      .status(400)
      .send(
        "Registration failed. Please check your details and try another username. <a href='/register'>Go back</a>",
      );
  }
});

app.post(
  "/login",
  passport.authenticate("local", { failureRedirect: "/login" }),
  (req, res) => {
    res.cookie("lastLogin", new Date().toLocaleString(), { httpOnly: true });
    res.redirect("/secrets");
  },
);

app.get("/secrets", requireLogin, (req, res) =>
  res.sendFile(__dirname + "/pages/secrets.html"),
);

app.get("/logout", (req, res, next) =>
  req.logout((error) => {
    if (error) return next(error);
    res.clearCookie("lastLogin");
    res.redirect("/");
  }),
);

app.get("/auth/google", (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID)
    return res.status(503).send("Add Google credentials to .env first.");
  passport.authenticate("google", { scope: ["profile", "email"] })(
    req,
    res,
    next,
  );
});

app.get(
  "/auth/google/secrets",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (req, res) => res.redirect("/secrets"),
);

app.listen(process.env.PORT || 3000, () =>
  console.log("Listening on port 3000"),
);
