
const loginAttempts = {};

//FIXED WINDOW RATE LIMITING ALGORITHM
export const manualAuthLimiter = (req, res, next) => {

    //console.log("!!! LIMITER HIT BY IP:", req.ip);
    const ip = req.ip;
    const now = Date.now();
    //1 minute
    const windowMs = 60000;
    const maxAttempts = 5;

    // 1. Logic: Initialize or Increment
    // Reset if the user is new or their time window has expired
    if (!loginAttempts[ip] || now > loginAttempts[ip].resetTime) {
        loginAttempts[ip] = { count: 1, resetTime: now + windowMs };
    } else {
        loginAttempts[ip].count++;
    }

    // 2. Calculate how many hits are left
    const remaining = Math.max(0, maxAttempts - loginAttempts[ip].count);

    // 3. Set the header so the frontend/user can see it
    res.setHeader('X-RateLimit-Limit', maxAttempts);
    res.setHeader('X-RateLimit-Remaining', remaining);


    if (loginAttempts[ip].count > maxAttempts) {
        // Optional: Tell them exactly when they can try again
        const secondsLeft = Math.ceil((loginAttempts[ip].resetTime - now) / 1000);
        res.setHeader('Retry-After', secondsLeft);

         return res.status(429).json({ 
            error: "Too many requests",
            message: `Please try again in ${secondsLeft} seconds.`
        });
        
    }
    next();
}