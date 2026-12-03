// turns an existing user account into an admin (there is no sign-up page for admins, on purpose)
// usage:  npm run make-admin -- someone@example.com
require('dotenv').config();
const mongoose = require('mongoose');
const userModel = require('./src/models/user.model');

const email = process.argv[ 2 ];

if (!email) {
    console.log("Please give an email, e.g.  npm run make-admin -- someone@example.com");
    process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const user = await userModel.findOneAndUpdate({ email }, { role: "admin", isBanned: false }, { new: true });

        if (!user) {
            console.log("No user with the email " + email + " (register as a normal user first)");
        } else {
            console.log(user.fullName + " is now an admin. Log in on the normal user login page.");
        }

        await mongoose.disconnect();
    })
    .catch((err) => {
        console.log("Could not connect to the database:", err.message);
        process.exit(1);
    });
