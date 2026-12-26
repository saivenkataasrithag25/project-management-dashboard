// Lightweight security headers and in-memory login throttling.
// For multi-instance production deployments, use a shared
// Redis-backed rate limiter.

const attempts = new Map();

function securityHeaders(req, res, next) {
    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.setHeader('X-Frame-Options', 'DENY');

    res.setHeader(
        'Referrer-Policy',
        'strict-origin-when-cross-origin'
    );

    res.setHeader(
        'Permissions-Policy',
        'camera=(), microphone=(), geolocation=()'
    );

    next();
}

function loginRateLimit(req, res, next) {
    const key = req.ip ||
        req.socket.remoteAddress ||
        'unknown';

    const now = Date.now();

    const windowMs = 15 * 60 * 1000;
    const limit = 10;

    const record = attempts.get(key) || {
        count: 0,
        resetAt: now + windowMs
    };

    if (now > record.resetAt) {
        record.count = 0;
        record.resetAt = now + windowMs;
    }

    record.count++;

    attempts.set(key, record);

    if (record.count > limit) {
        return res.status(429).json({
            message: 'Too many login attempts. Try again in 15 minutes.'
        });
    }

    next();
}

module.exports = {
    securityHeaders,
    loginRateLimit
};