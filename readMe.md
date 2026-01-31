#### app.use(passport.initialize());

# “Is Express app me authentication ka kaam Passport karega.”
#  it initializes Passport middleware so authentication strategies can process incoming requests.
# An authentication strategy defines how a user’s identity is verified.

#### passport.use(,new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback',
} , (accessToken, refreshToken, profile, done) => {
  // Here, you would typically find or create a user in your database
  // For this example, we'll just return the profile
  return done(null, profile);
}));

# 1. passport.use(new GoogleStrategy({ ... })): “Passport, jab bhi   koi user Google ke through login kare,
to Google ka OAuth rule follow karna.”

# 2. passport.use(...) — strategy register karna
Passport ko bataya ja raha hai:
“Ek nayi authentication strategy add ho rahi hai — Google”
Passport internally is strategy ko:
google naam se register kar leta hai

# 3. passport.authenticate('google')
Passport ko pata hota hai:
“GoogleStrategy use karni hai  user authentication ke liye”

# clientID
Google ne hmari app ko jo unique ID di hai.
Ye Google ko batata hai:
“Kaunsi app login request bhej rahi hai”


# clientSecret: 
Yeh hmara secret password hai.Google verify karta hai: 
“Request real app se aa rahi hai ya fake?”


# callbackURL: 
Jab user Google ke page par login kar lega, 
toh Google use wapas kaha bheje? Yeh wahi
rasta (route) hai jo aapne Google Console mein bhi dala tha.

# 3.verify Callback Function (Asli Kaam Yahan Hota Hai):(accessToken, refreshToken, profile, done) => { ... }
Jab Google user ko verify kar leta hai, toh wo aapko ye 4 cheezein bhejta hai:

profile: Yeh sabse zaroori hai. Isme user ka naam,
email, photo, aur Google ID hoti hai.

accessToken: Yeh ek temporary chabi hai. 
Agar aapko user ki Google Drive ya Calendar se data chahiye,
toh ye kaam aati hai. (Sirf login ke liye iska kaam kam hota hai).

refreshToken: Jab access token expire ho jaye,
toh naya token lene ke liye ye use hota hai.

done:Yeh ek "signal" hai. Jab hmare kaam khatam ho
jaye, toh hm Passport ko batate hain ki "Kaam ho 
gaya, ye lo user ka data".

Kaam khatam" hone ka matlab hai hmare backend
server ka wo process jisme wo user ko pehchan raha
hai aur database mein uska hisaab-kitaab kar raha hai.

Jab Google ne user ki profile aapke server ko di
, toh passport-google-oauth20 ne turant hmare callback
 function (jo aapne code mein likha hai) ko awaaz lagayi.

Ab yahan aapka (server ka) kaam shuru hota hai:
User ki email check karna.
Check karna ki kya ye user aapke Database (MongoDB/SQL) mein pehle se hai?
Agar nahi hai, toh use Database mein save karna.
Jab ye database wala kaam pura ho jata hai, tab aap done() function ko call karte hain.

Passport ko nahi pata ki aap database mein kitna time lagayenge.
Isliye wo wahi "wait" karta hai. Jab aap done() chala dete hain,
tab Passport samajh jata hai: "Theek hai, backend ne database 
check kar liya hai, ab main user ko aage bhej sakta hoon."

# 4. return done(null, profile);
null : yeh batata hai ki koi Error nahi aaya.
(Agar database crash ho jata, toh aap yahan 
error bhejte: done(err)).

profile: Yeh wahi data hai jo ab req.user
mein dikhega. user ka pura data.

#### app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

# 1. app.get('/auth/google', ...)
Yeh aapka backend route hai. Jab koi user "yourwebsite.com/auth/google" 
par jayega, toh yeh function chalega.

# 2. passport.authenticate('google', ...)
Yeh Passport ko order deta hai: "Bhai,
user ko Google ke paas le jao."
'google': Yeh Passport ko batata hai ki
humne jo GoogleStrategy pehle set ki thi, use use karna hai.

# 3. { scope: ['profile', 'email'] } (Sabse Zaroori)
Yahan aap Google se Ijaazat (Permission) maang rahe hain.
profile: Aap Google ko bol rahe hain ki 
"Mujhe is user ka naam aur photo dekhne ki permission chahiye."
email: Aap bol rahe hain ki "Mujhe iska 
verified email address bhi chahiye."

Parde ke peeche kya hota hai? (Step-by-Step)
Redirect: Jaise hi yeh route hit hota hai, Passport user ko
aapki website se hata kar Google ke login server 
(accounts.google.com) par bhej deta hai.

URL Construction: Passport automatically ek bada sa URL
banata hai jisme aapka clientID aur scope (profile, email)
chhupa hota hai.

User Screen: User ko Google ka wahi purana jaana-pehchana box 
dikhta hai jisme likha hota hai: "Choose an 
account to continue to [Your App Name]".



#### app.get('/auth/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    // Generate a JWT for the authenticated user
    const token = jwt.sign({ id: req.user.id, displayName: req.user.displayName }, process.env.JWT_SECRET, { expiresIn: '1h' });
    // Send the token to the client
    res.json({ token });
  }
);

# 1. app.get('/auth/google/callback', ...)
Jab Google user ko wapas bhejta hai, 
toh wo ek Authorization Code sath bhejta hai.

# 2. passport.authenticate('google', { session: false })
Yahan Passport wapas active hota hai.
Yeh Google se wo "Authorization Code" lekar 
uske badle User Profile maang leta hai.

session: false: Iska matlab aap Passport ko bol rahe ho,
"Bhai, mujhe session/cookies handle nahi karni.
Main apna khud ka system (JWT) use karunga."

# 3. (req, res) => { ... } (Success Function)
Jab Passport successfully user ka data nikaal leta hai,
toh yeh function chalta hai. Ab user ki saari details 
req.user mein aa chuki hain.

# 4. JWT (JSON Web Token) wala hissa:

const token = jwt.sign({ id: req.user.id, ... }, process.env.JWT_SECRET, { expiresIn: '1h' });
Ab aap user ko ek "Digital Identity Card" (JWT) bana kar de rahe hain:

jwt.sign: Yeh ek token generate karta hai.

Payload: Isme aap user ki ID aur naam daal 
dete hain taaki baad mein pehchan sakein.

JWT_SECRET: Yeh aapka secret code hai jo iss 
token ko "seal" (secure) karta hai.

expiresIn: '1h': Yeh token sirf 1 ghante tak kaam karega,
uske baad user ko fir se login karna padega.

5. res.json({ token });
Aakhir mein aap ye token user ke browser (frontend) ko bhej
dete hain. Ab frontend is token ko sambhaal kar rakhega 
(LocalStorage ya Cookie mein) aur har request ke
sath ise bhejega taaki server ko pata chale ki user logged-in hai.




## Bhai, thoda sa twist hai yahan. Aapko req.user mein data khud nahi daalna padta, Passport ye kaam aapke liye piche se (automatically) kar deta hai.

Samjho ye kaise kaam karta hai:

1. Passport ka Magic Trick
Jab aap Strategy ke andar done(null, profile) likhte ho, toh Passport samajh jata hai ki ye profile hi wo user hai jise login karwana hai.

Passport internally ye step karta hai: req.user = profile;

2. Flow ka Breakdown
Aapke code ke hisaab se dekhte hain:

JavaScript
// STEP 1: Strategy ke andar
(accessToken, refreshToken, profile, done) => {
    // Yahan profile Google se aayi hai
    return done(null, profile); // Passport ko profile thama di
}

// STEP 2: Route handler mein
app.get('/auth/google/callback',
    passport.authenticate('google', { session: false }), // <--- Ye middleware req.user set kar chuka hai
    (req, res) => {
        // STEP 3: Aap yahan req.user use karte ho
        console.log(req.user.displayName); // Data yahan pehle se maujood hai!
        
        const token = jwt.sign({ id: req.user.id }, process.env.JWT_SECRET);
        res.json({ token });
    }
);
3. Kab Humein Data Daalna Padta Hai?
Sirf ek case mein hum "manually" data process karte hain—wo hai Database Check.

Agar aap chahte ho ki Google se profile milne ke baad aap check karo ki ye user aapke DB mein hai ya nahi, tab flow aisa dikhega:

Google ne profile di.

Aapne DB mein check kiya: User.findOne({ googleId: profile.id }).

Agar mil gaya, toh aapne kiya: done(null, dbUser).

Ab req.user mein Google wali profile nahi, balki aapka Database wala user object aayega.

Summary
Aapka Kaam: done(null, data) mein wo data pass karna jo aapko aage chahiye.

Passport ka Kaam: Us data ko utha kar req.user mein chipka dena taaki aap agle function mein use kar sako.