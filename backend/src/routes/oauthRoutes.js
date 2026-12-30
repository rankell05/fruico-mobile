import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();

/**
 * @route   GET /api/oauth/authorize
 * @desc    OAuth 2.0 Authorization Endpoint for Postman / Thunder Client testing
 */
router.get('/authorize', (req, res) => {
  const { redirect_uri, state, client_id, response_type } = req.query;

  const authCode = `fruico_code_${Date.now()}`;

  // If redirect_uri is provided (e.g. https://oauth.pstmn.io/v1/callback for Postman)
  if (redirect_uri) {
    const callbackUrl = new URL(redirect_uri);
    callbackUrl.searchParams.set('code', authCode);
    if (state) callbackUrl.searchParams.set('state', state);
    return res.redirect(callbackUrl.toString());
  }

  // HTML fallback response
  return res.send(`
    <html>
      <body style="font-family: sans-serif; padding: 40px; text-align: center;">
        <h2>Fruico OAuth 2.0 Server</h2>
        <p>Authorization Code: <code>${authCode}</code></p>
        <p>Redirecting back to client...</p>
      </body>
    </html>
  `);
});

/**
 * @route   POST /api/oauth/token
 * @desc    OAuth 2.0 Token Endpoint: exchanges authorization code for Bearer access token
 */
router.post('/token', (req, res) => {
  const secret = process.env.JWT_SECRET || 'fruico_jwt_secret_key_2026_ensta_wamd_secure_random';

  // Generate OAuth 2.0 compliant Bearer access token
  const accessToken = jwt.sign(
    {
      sub: 'oauth_ensta_student',
      name: 'ENSTA Student',
      email: 'student@ensta.dz',
      token_use: 'access',
      oauth: true,
      iss: 'https://fruico-api.ensta.dz',
      scope: 'read write'
    },
    secret,
    { expiresIn: '1h' }
  );

  return res.status(200).json({
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: 3600,
    scope: 'read write',
    refresh_token: `fruico_refresh_${Date.now()}`
  });
});

export default router;
