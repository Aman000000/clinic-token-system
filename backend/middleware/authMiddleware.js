const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {

    res.set("Cache-Control", "no-store");

    const token = req.cookies?.clinic_token;

    if (!token) {

        return res.status(401).json({
            message: "Login required"
        });

    }

    try {

        req.user = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid or expired session"
        });

    }
};

const authorize = (...roles) => {

    return (req, res, next) => {

        if (!req.user || !roles.includes(req.user.role)) {

            return res.status(403).json({
                message: "Access denied"
            });

        }

        next();

    };
};

module.exports = { authenticate, authorize };