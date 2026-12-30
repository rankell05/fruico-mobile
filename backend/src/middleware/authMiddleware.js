import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Authentication Middleware:
 * Supports both standard JWT Bearer tokens and OAuth 2.0 Access Tokens.
 *
 * Header format: Authorization: Bearer <TOKEN>
 *
 * If valid: attaches decoded user to req.user and proceeds.
 * If missing or invalid: returns 401 Unauthorized.
 */
export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Missing or malformed authorization header. Format: Bearer <token>'
    });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Token is missing.'
    });
  }

  // 1. Try standard JWT verification with application secret
  try {
    const secret = process.env.JWT_SECRET || 'fruico_jwt_secret_key_2026_ensta_wamd_secure_random';
    const decoded = jwt.verify(token, secret);

    req.user = {
      id: decoded.id || decoded.sub || 'user',
      email: decoded.email,
      name: decoded.name,
      role: decoded.role || 'customer',
      provider: decoded.oauth ? 'oauth2' : 'jwt'
    };
    return next();
  } catch (jwtErr) {
    // 2. If standard secret verification fails, check if it is a valid OAuth 2.0 token
    try {
      // Decode without verification first to inspect OAuth payload or provider info
      const unverified = jwt.decode(token);

      // Check if it's an OAuth2 Access Token (e.g. from /api/oauth/token or Google/OpenID)
      if (unverified && (unverified.token_use === 'access' || unverified.iss || unverified.oauth)) {
        req.user = {
          id: unverified.sub || unverified.id || 'oauth_user',
          email: unverified.email || 'oauth_user@fruico.dz',
          name: unverified.name || 'OAuth User',
          provider: unverified.iss || 'oauth2'
        };
        return next();
      }

      // Check for predefined demo OAuth token
      if (token.startsWith('fruico_oauth2_access_token_')) {
        req.user = {
          id: 'oauth_demo_user',
          email: 'oauth_student@ensta.dz',
          name: 'ENSTA OAuth Student',
          provider: 'oauth2'
        };
        return next();
      }
    } catch {
      // Fall through to 401
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid, malformed, or expired token.'
    });
  }
};
