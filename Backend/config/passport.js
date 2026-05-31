const passport = require("passport");

const GoogleStrategy = require("passport-google-oauth20").Strategy;

const User = require("../models/user");

require("dotenv").config();

console.log("GOOGLE_CLIENT_ID =", process.env.GOOGLE_CLIENT_ID);

console.log("GOOGLE_CALLBACK_URL =", process.env.GOOGLE_CALLBACK_URL);

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,

      clientSecret: process.env.GOOGLE_CLIENT_SECRET,

      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        const existingUser = await User.findOne({
          email,
        });

        // existing user
        if (existingUser) {
          if (!existingUser.googleId) {
            existingUser.googleId = profile.id;
            await existingUser.save();
            console.log(`Auto-linked Google ID to existing account: ${email}`);
          }
          return done(null, existingUser);
        }

        // new user
        return done(null, {
          googleId: profile.id,

          email,

          name: profile.displayName,

          isNewUser: true,
        });
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

module.exports = passport;
