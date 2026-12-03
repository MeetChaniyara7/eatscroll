const crypto = require('crypto');


// makes a random token for "verify your email" and "reset your password" links
// - token:       goes in the link we email to the person (secret, only they get it)
// - hashedToken: saved in the database (if someone steals the database, they can't use the links)
function makeEmailToken() {
    const token = crypto.randomBytes(32).toString("hex")
    return { token, hashedToken: hashEmailToken(token) }
}

// when the link is opened, hash the token from the link and look for that hash in the database
function hashEmailToken(token) {
    return crypto.createHash("sha256").update(String(token)).digest("hex")
}

module.exports = {
    makeEmailToken,
    hashEmailToken
}
