const express = require('express');

require('dotenv').config();

const passport = require('passport');

const { Strategy: GoogleStrategy } = require('passport-google-oauth20');

const jwt = require('jsonwebtoken');



const app = express();



app.use(passport.initialize());



passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback"
}, (accessToken, refreshToken, profile, done) => {


    return done(null, profile);
}));



app.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);



app.get('/auth/google/callback',
    passport.authenticate('google', { session: false }),
    (req, res) => {
        const token = jwt.sign({ id: req.user.id, displayName: req.user.displayName }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    }
);





app.listen('3000', () => {
    console.log("server is listening on port 3000");
});
