const { OAuth2Client } = require("google-auth-library");

const client = new OAuth2Client(
    process.env.REACT_APP_GOOGLE_CLIENT_ID
);
console.log(process.env.REACT_APP_GOOGLE_CLIENT_ID)
const verifyGoogleToken = async (token) => {

    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.REACT_APP_GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    return payload;
};
module.exports = verifyGoogleToken;