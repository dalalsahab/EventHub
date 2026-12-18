const jwt = require('jsonwebtoken');
const User = require('../models/User');

// User Authentication Middleware
const protect = async (req, res, next) => {
    let token = req.headers.authorization;

    if (token && token.startsWith('Bearer ')) {
        try {
            // Extract token
            token = token.split(' ')[1];

            // Verify JWT
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find user from decoded ID
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({
                    message: 'Not authorized, user not found'
                });
            }
            next();

        } catch (error) {
            return res.status(401).json({
                message: 'Not authorized, token failed'
            });
        }
    } else {
        return res.status(401).json({
            message: 'Not authorized, no token'
        });
    }
};

const admin = async (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({
            message: 'Not authorized as admin'
        });
    }
};

module.exports = { protect, admin };
