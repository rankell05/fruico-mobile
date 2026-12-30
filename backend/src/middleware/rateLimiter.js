import rateLimit from 'express-rate-limit';

/**
 * General API Rate Limiter:
 * Maximum 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  statusCode: 429,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP address. Please try again after 15 minutes.',
    retryAfterMinutes: 15
  }
});

/**
 * Stricter Rate Limiter for Login Endpoint:
 * Maximum 5 requests per 15 minutes per IP to prevent brute-force attacks
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login requests per window
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many login attempts from this IP address. Account temporarily protected. Please try again after 15 minutes.',
    retryAfterMinutes: 15
  }
});
