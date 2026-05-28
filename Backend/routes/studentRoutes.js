const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

// protected student route
router.get(
  "/dashboard",
  authMiddleware,
  (req, res) => {

    res.status(200).json({
      success: true,
      message: "Welcome Student",
      user: req.user,
    });

  }
);

module.exports = router;