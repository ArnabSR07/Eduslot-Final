const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

// protected admin route
router.get(
  "/dashboard",
  authMiddleware,
  (req, res) => {

    res.status(200).json({
      success: true,
      message: "Welcome Admin",
      user: req.user,
    });

  }
);

module.exports = router;