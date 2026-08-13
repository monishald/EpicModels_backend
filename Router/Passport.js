const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;


passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
            callbackURL: "http://localhost:4001/auth/google/callback",
        },
        async (accessToken, refreshToken, profile, done) => {

            console.log("✅ Google Strategy Called");

            console.log("Access Token:", accessToken);
            console.log("Refresh Token:", refreshToken);
            console.log("Profile:", profile);

            try {
                const user = {
                    googleId: profile.id,
                    name: profile.displayName,
                    email: profile.emails[0].value,
                };

                console.log("✅ User Created:", user);

                return done(null, user);
            } catch (err) {
                console.log("❌ Error in verify callback:", err);
                return done(err, null);
            }
        }
    )
);

passport.serializeUser((user, done) => {
    console.log("🔹 Serialize User:", user);
    done(null, user);
});

passport.deserializeUser((user, done) => {
    console.log("🔹 Deserialize User:", user);
    done(null, user);
});

module.exports = passport;