const express = require("express");
const passport = require("passport");
const generateToken = require("../utils/generateToken");

const {
  registerUser,
  loginUser,
  googleRegister,
} = require("../controllers/authController");
const router = express.Router();

//register route
router.post("/register", registerUser);

//login route
router.post("/login", loginUser);

router.get(
  "/google",
  (req, res, next) => {
    const role = req.query.role || "student";
    // If client ID is the placeholder, redirect to simulation portal
    if (!process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID === "mygoogle123") {
      console.log(`GOOGLE_CLIENT_ID is unconfigured. Redirecting to Developer Mock OAuth portal with role: ${role}`);
      return res.redirect(`/api/auth/google/mock-portal?role=${role}`);
    }
    
    // Set custom state to carry the selected role through the OAuth flow
    passport.authenticate("google", {
      scope: ["profile", "email"],
      state: JSON.stringify({ role }),
      prompt: "select_account", // force account selection panel
    })(req, res, next);
  }
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),
  async (req, res) => {
    // Retrieve state containing the role chosen by the user
    let role = "student";
    try {
      if (req.query.state) {
        const parsedState = JSON.parse(req.query.state);
        if (parsedState.role) {
          role = parsedState.role;
        }
      }
    } catch (e) {
      console.error("Failed to parse OAuth state:", e.message);
    }

    // Existing user
    if (!req.user.isNewUser) {
      const token = generateToken(req.user);

      return res.redirect(
        `http://localhost:5173/auth/success` +
          `?token=${token}` +
          `&user=${encodeURIComponent(
            JSON.stringify({
              id: req.user._id,
              name: req.user.name,
              email: req.user.email,
              role: req.user.role,
            }),
          )}`,
      );
    }

    // New user - auto-register directly with the selected role
    try {
      const User = require("../models/user");
      const Student = require("../models/student");
      const Teacher = require("../models/teacher");

      // Auto-create user
      const newUser = await User.create({
        name: req.user.name,
        email: req.user.email,
        googleId: req.user.googleId,
        role: role,
        isActive: true,
      });

      // Create profile
      if (role === "student") {
        await Student.create({ user: newUser._id });
      } else if (role === "teacher") {
        await Teacher.create({
          user: newUser._id,
          department: "",
          subjects: [],
        });
      }

      const token = generateToken(newUser);
      return res.redirect(
        `http://localhost:5173/auth/success` +
          `?token=${token}` +
          `&user=${encodeURIComponent(
            JSON.stringify({
              id: newUser._id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
            }),
          )}`,
      );
    } catch (error) {
      console.error("Error auto-registering user during Google callback:", error.message);
      return res.redirect(`http://localhost:5173/?error=${encodeURIComponent(error.message)}`);
    }
  },
);

router.post("/google-register", googleRegister);

// DEVELOPER SIMULATION PORTAL
router.get("/google/mock-portal", (req, res) => {
  const role = req.query.role || "student";
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Google OAuth Developer Simulation Portal</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen flex items-center justify-center p-6 font-sans">
      <div class="bg-white rounded-3xl shadow-xl border border-gray-150/80 p-8 max-w-md w-full text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-5 text-blue-600 font-bold text-2xl shadow-inner">
          G
        </div>
        <h1 class="text-2xl font-bold text-gray-800 tracking-tight">OAuth Developer Portal</h1>
        <p class="text-xs text-gray-500 mt-2 mb-6 max-w-sm mx-auto leading-relaxed">
          The server detected that <code class="bg-gray-100 px-1 py-0.5 rounded font-mono text-[11px] text-red-600">GOOGLE_CLIENT_ID</code> is unconfigured. Use this portal to simulate logins.
        </p>
        <div class="bg-purple-50 border border-purple-100 rounded-2xl p-4 mb-6 text-left">
          <p class="text-xs font-bold text-purple-800 uppercase tracking-wider mb-1">Selected Authentication Context</p>
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-600 font-medium">Role:</span>
            <span class="bg-purple-600 text-white font-bold px-2 py-0.5 rounded text-xs uppercase tracking-wide">${role}</span>
          </div>
        </div>
        <div class="space-y-3.5">
          <a href="/api/auth/google/mock/new?role=${role}" class="block w-full bg-gradient-to-r from-purple-600 to-blue-500 hover:shadow-lg text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 animate-pulse">
            Simulate Signup (Choose email & Auto-Login)
          </a>
          <a href="/api/auth/google/mock/existing" class="block w-full bg-white hover:bg-gray-50 text-gray-700 font-bold py-3.5 px-4 rounded-xl border border-gray-250 transition-all duration-200 transform hover:-translate-y-0.5 shadow-sm">
            Simulate Signin (Existing Account)
          </a>
        </div>
        <div class="mt-8 pt-4 border-t border-gray-100 text-[10px] text-gray-400">
          Eduslot Developer Console • OAuth Simulation
        </div>
      </div>
    </body>
    </html>
  `);
});

// Google Mock Account Chooser simulation
router.get("/google/mock/new", (req, res) => {
  const role = req.query.role || "student";
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Google - Choose an account</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-50 min-h-screen flex items-center justify-center p-4 font-sans">
      <div class="bg-white border border-gray-200 rounded-lg shadow-sm p-8 max-w-md w-full">
        <div class="flex justify-center mb-6">
          <svg class="h-6" viewBox="0 0 74 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.2 11.5v3.1h7.8C16.7 16.2 14.5 18 11.5 18c-3.7 0-6.7-3-6.7-6.7S7.8 4.6 11.5 4.6c1.7 0 3.3.6 4.5 1.7l2.4-2.4C16.6 2.2 14.2 1.3 11.5 1.3 5.4 1.3.4 6.2.4 12.3s5 11 11.1 11c6.4 0 10.6-4.5 10.6-10.8 0-.7-.1-1.3-.2-2H9.2z" fill="#4285F4"/>
            <path d="M30 11v7.6c-1 1-2.4 1.6-3.8 1.6-2.9 0-5.1-2.2-5.1-5.1s2.2-5.1 5.1-5.1c1.4 0 2.8.6 3.8 1.6V11zm2.9-1.2h-2.9V3.1h2.9v6.7z" fill="#EA4335"/>
          </svg>
        </div>
        <h1 class="text-xl font-medium text-gray-900 text-center">Choose a simulated account</h1>
        <p class="text-xs text-gray-500 text-center mt-1.5 mb-6">to continue to <span class="font-semibold text-blue-600">Eduslot</span> as a <span class="uppercase font-bold text-xs bg-gray-150 px-1.5 py-0.5 rounded text-gray-700">${role}</span></p>
        
        <div class="space-y-2.5">
          <a href="/api/auth/google/mock/create?email=alex.dev@gmail.com&name=Alex+Developer&role=${role}" class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-all text-left w-full">
            <div class="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">A</div>
            <div>
              <p class="text-sm font-semibold text-gray-800">Alex Developer</p>
              <p class="text-xs text-gray-500">alex.dev@gmail.com</p>
            </div>
          </a>
          
          <a href="/api/auth/google/mock/create?email=jordan.study@gmail.com&name=Jordan+Student&role=${role}" class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-all text-left w-full">
            <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">J</div>
            <div>
              <p class="text-sm font-semibold text-gray-800">Jordan Student</p>
              <p class="text-xs text-gray-500">jordan.study@gmail.com</p>
            </div>
          </a>
          
          <form action="/api/auth/google/mock/create" method="GET" class="pt-4 border-t border-gray-150 space-y-3">
            <input type="hidden" name="role" value="${role}" />
            <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Or enter custom email</label>
            <div class="space-y-2">
              <input type="text" name="name" placeholder="Full Name" required class="w-full text-xs border border-gray-350 rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
              <input type="email" name="email" placeholder="email@gmail.com" required class="w-full text-xs border border-gray-350 rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
            </div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 px-4 rounded-lg transition-all shadow-sm">
              Continue with this account
            </button>
          </form>
        </div>
      </div>
    </body>
    </html>
  `);
});

// Mock user creation and direct auth success redirect
router.get("/google/mock/create", async (req, res) => {
  try {
    const { name, email, role } = req.query;
    if (!name || !email || !role) {
      return res.status(400).send("Missing parameters");
    }

    const User = require("../models/user");
    const Student = require("../models/student");
    const Teacher = require("../models/teacher");

    let user = await User.findOne({ email });
    const isNew = !user;

    if (isNew) {
      user = await User.create({
        name,
        email,
        googleId: `mock_google_id_${Date.now()}`,
        role: role,
        isActive: true,
      });

      if (role === "student") {
        await Student.create({ user: user._id });
      } else if (role === "teacher") {
        await Teacher.create({
          user: user._id,
          department: "Computer Science",
          subjects: ["Engineering", "Database Design"],
        });
      }
      console.log(`Mock created a new Google account: ${email} with role: ${role}`);
    } else {
      if (!user.googleId) {
        user.googleId = `mock_google_id_${Date.now()}`;
        await user.save();
        console.log(`Linked mock googleId to existing account: ${email}`);
      }
    }

    const token = generateToken(user);
    res.redirect(
      `http://localhost:5173/auth/success` +
        `?token=${token}` +
        `&user=${encodeURIComponent(
          JSON.stringify({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          })
        )}`
    );
  } catch (error) {
    res.status(500).send("Error creating mock account: " + error.message);
  }
});

// Mock simulation callback for existing users
router.get("/google/mock/existing", async (req, res) => {
  try {
    const mockEmail = "existinguser@gmail.com";
    const mockName = "Existing Tutor User";
    const mockGoogleId = "mock_existing_google_id_999";

    const User = require("../models/user");
    const Teacher = require("../models/teacher");

    let user = await User.findOne({ email: mockEmail });
    if (!user) {
      user = await User.create({
        name: mockName,
        email: mockEmail,
        googleId: mockGoogleId,
        role: "teacher",
        isActive: true,
      });

      await Teacher.create({
        user: user._id,
        department: "Computer Science",
        subjects: ["Web Development", "Algorithms"],
      });
      console.log(`Auto-created mock teacher database entry: ${mockEmail}`);
    }

    const token = generateToken(user);
    res.redirect(
      `http://localhost:5173/auth/success` +
        `?token=${token}` +
        `&user=${encodeURIComponent(
          JSON.stringify({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          })
        )}`
    );
  } catch (error) {
    res.status(500).send("Error simulating mock login: " + error.message);
  }
});

module.exports = router;
