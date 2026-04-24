// 1. Import the tools
const express = require('express'); // The web server framework
const cors = require('cors');       // Allows your React app to talk to this server
const axios = require('axios');    // A tool to send data to Google Sheets
const compression = require("compression");
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');


require('dotenv').config();

// 2. Initialize the app
const app = express();



const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per window
  message: {
    success: false,
    message: "Too many technical briefs sent from this IP. Please try again after 15 minutes."
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev')); // High detail for you while coding
} else {
  // In production, maybe only log errors or use a 'tiny' format
  app.use(morgan('tiny')); 
}

// Apply ONLY to your contact route to protect your database
app.use('/api/contact', apiLimiter);
// 3. Middlewares (The "Security Guards")
app.use(cors());             // Tell the server it's okay to accept requests from React
app.use(express.json());     // Tell the server to understand JSON data (like form inputs)
app.use(compression());


const GOOGLE_URL = process.env.GOOGLE_SHEET_URL;


app.post('/api/contact', async (req, res) => {
  try {
    // 1. Extract ALL fields from the React request
    const { name, email, phone, location, subject, message } = req.body;

    // 2. Industrial Validation Check (The Shield)
    // We check for name, email, and phone as mandatory "Must-Haves"
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ 
        success: false, 
        message: "Technical Brief incomplete. Name, Email, Phone, and Scope are required." 
      });
    }

    // 3. Forward the complete Technical Brief to Google
    const googleResponse = await axios.post(process.env.GOOGLE_SHEET_URL, {
      name, 
      email, 
      phone, 
      location, 
      subject, 
      message
    });

    // 4. Return success to React
    res.status(200).json({ success: true });

  } catch (error) {
    // Logging the real error in the terminal for your eyes only
    console.error("MARS ENGINE ERROR:", error.message);

    // Sending a clean, silent error status to the frontend
    res.status(500).json({ 
      success: false, 
      message: "The MARS bridge is currently undergoing maintenance." 
    });
  }
});

// 5. Start the engine
const PORT = process.env.PORT||5000;
app.listen(PORT, () => {
    console.log(`MARS Server is live on port http://localhost:${PORT}`);
});