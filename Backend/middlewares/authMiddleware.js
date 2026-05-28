const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authMiddleware = async (req, res, next) => {
  try {

    // getting token from header
    const authHeader = req.headers.authorization;
    console.log("Authorization header:", authHeader); // Debugging log

    // checking if token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    // extracting token
    const token = authHeader.split(" ")[1];

    // verifying token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // finding user from token data
    const user = await User.findById(decoded.id).select("-password");

    // checking user existence
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // attaching user to request
    req.user = user;

    next();

  } catch (error) {

    res.status(401).json({
      success: false,
      message: "Invalid token",
    });

  }
};

module.exports = authMiddleware;