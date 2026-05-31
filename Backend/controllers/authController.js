const bcrypt = require("bcrypt");
const User = require("../models/user");
const Teacher = require("../models/teacher");
const Student = require("../models/student");
const generateToken = require("../utils/generateToken");

const saltRounds = 10;

// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // checking existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // hashing password
    bcrypt.genSalt(saltRounds, function (err, salt) {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Salt generation failed",
        });
      }

      bcrypt.hash(password, salt, async function (err, hash) {
        if (err) {
          return res.status(500).json({
            success: false,
            message: "Password hashing failed",
          });
        }

        try {
          // creating user
          console.log("hashed password:", hash);
          const newUser = await User.create({
            name,
            email,
            password: hash,
            role,
          });

          // CREATE STUDENT PROFILE
          if (role.includes("student")) {
            await Student.create({
              user: newUser._id,
            });
          }

          // CREATE TEACHER PROFILE
          if (role.includes("teacher")) {
            await Teacher.create({
              user: newUser._id,

              department: "",

              subjects: [],
            });
          }

          // generating token
          const token = generateToken(newUser);

          res.status(201).json({
            success: true,
            token,
            user: {
              id: newUser._id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
            },
          });
        } catch (error) {
          res.status(500).json({
            success: false,
            message: error.message,
          });
        }
      });
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(password);

    // finding user
    const existingUser = await User.findOne({ email });
    console.log(existingUser);

    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (existingUser.googleId && !existingUser.password) {
      return res.status(400).json({
        success: false,
        message: "Please sign in with Google",
      });
    }

    // comparing password
    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // generating token
    const token = generateToken(existingUser);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: existingUser._id,
        name: existingUser.name,
        role: existingUser.role,
        email: existingUser.email,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//REGISTER OR LOGIN USER USING GOOGLE OAUTH

const googleRegister = async (req, res) => {
  try {
    const { name, email, googleId, role } = req.body;

    // validation
    if (!name || !email || !googleId || !role) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // check if user already exists
    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      const token = generateToken(existingUser);

      return res.status(200).json({
        success: true,
        token,
        user: {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
        },
      });
    }

    // create user
    const newUser = await User.create({
      name,

      email,

      googleId,

      role: role,

      isActive: true,
    });

    // create student profile
    if (role === "student") {
      await Student.create({
        user: newUser._id,
      });
    }

    // create teacher profile
    if (role === "teacher") {
      await Teacher.create({
        user: newUser._id,

        department: "",

        subjects: [],
      });
    }

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,

      token,

      user: {
        id: newUser._id,

        name: newUser.name,

        email: newUser.email,

        role: newUser.role,
      },
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleRegister,
};
