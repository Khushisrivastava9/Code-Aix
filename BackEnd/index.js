const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const requiredEnvVars = ["MONGO_URI", "JWT_SECRET", "API_KEY", "EMAIL", "EMAIL_PASSWORD"];
const missingEnv = requiredEnvVars.filter(
  (name) => !process.env[name] || !String(process.env[name]).trim()
);

if (missingEnv.length) {
  console.error(`Missing required environment variables: ${missingEnv.join(", ")}`);
  process.exit(1);
}

const PORT = process.env.PORT || 8080;
const API_KEY = String(process.env.API_KEY || "").trim();
if (!API_KEY) {
  console.error("API_KEY is required but was not provided.");
  process.exit(1);
}

const Open_API_Url =
  process.env.OPEN_API_URL || "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.MODEL || "openai/gpt-oss-120b";

const cors = require("cors");
const rateLimit = require("express-rate-limit");
const axios = require("axios");
const express = require("express");
const jwt = require("jsonwebtoken");
const connectDB = require("./src/db");
const userRoutes = require("./src/routes/userRoutes");

function hasAllQualityHeadings(markdownText) {
  if (!markdownText) return false;
  const requiredHeadings = [
    "### Code Quality Summary",
    "### Quality Scores",
    "### Areas of Excellence",
    "### Areas for Improvement",
    "### Closing Remarks",
  ];
  return requiredHeadings.every((heading) => markdownText.includes(heading));
}

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0) {
        if (process.env.NODE_ENV === "production")
          return callback(new Error("CORS: FRONTEND_URL not configured"));
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

const llmLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 6, 
  message: { message: "Too many requests from this IP, please try again later." },
});

app.use(express.json({ limit: "1mb" }));
// Lightweight cookie parsing middleware (avoids external dependency)
app.use((req, _res, next) => {
  req.cookies = {};
  const header = req.headers && req.headers.cookie;
  if (!header) return next();
  header.split(";").forEach((cookie) => {
    const idx = cookie.indexOf("=");
    if (idx === -1) return;
    const name = cookie.slice(0, idx).trim();
    const val = cookie.slice(idx + 1).trim();
    try {
      req.cookies[name] = decodeURIComponent(val);
    } catch (e) {
      req.cookies[name] = val;
    }
  });
  next();
});

connectDB();
function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.accessToken;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

app.get("/health", (_, res) => {
  res.status(200).json({ status: "ok" });
});
// HomeRoute
app.get("/", async (_, res) => {
  try {
    res.status(200).json({ message: "Welcome to CodeWizard ✒️" });
  } catch (error) {
    console.log("Home Route Error :-", error);
    res.status(500).json({ message: "HomeRoute Error❗", ...error });
  }
});
// User Routes
app.use("/api/users", userRoutes);

// Run Code (protected, requires authenticated user)
app.post("/run", llmLimiter, authenticate, async (req, res) => {
  try {
    const { code } = req.body;
    // Basic validation
    if (!code || typeof code !== "string" || code.trim().length <= 5 || code.length > 10000) {
      return res.status(400).json({ message: "Invalid or missing code in request." });
    }
    const Prompt = `
                Consider you are code runtime environment, you have to compile and run the provided code by carefully and concisely following the instructions below :
                
                * If the provided input is not a valid code snippet, politely inform me about the input and why it cannot be compiled.
                * Remember, all the responses you generate will be shown directly to the user, so it should be calm, soothing, and descriptive.
                * If your descriptive response is more than one sentence, ensure each sentence is on a new line.
                * If the code includes imports or dependencies (e.g., CSS files, external libraries, components), and these are not accessible within the current environment, inform me of this as mentioned in the above instruction.
                * Carefully and thoroughly run, calculate, and compile the entire code line by line internally, then provide the output in your response.
                * Compile the code exactly as it is. Do not infer, optimize, or modify the input logic or code.
                * If the code contains syntax errors or other issues, highlight these errors in your response.
                * Any difference between the output you generate and the output from a real code runtime environment could compromise the reliablity of my project, so make sure to study the code line by line, only after a thorough examination provide the output you generated.
                * If the code is valid, compile it like a real runtime environment would do and return nothing else but the output of the code.
                * If the code is incomplete or ambiguous, provide a text alerting me to this, as instructed above.
                * If the code includes language-specific or environment-specific requirements (e.g., a specific runtime or library), make assumptions based on common defaults unless specified otherwise.
                * Do not provide any explanations or additional commentary beyond what is requested (i.e., the result of the compilation, error messages, or validation feedback).
                
                Here is the input code sample:
                '''
                ${code}
                '''
                 `;

    const response = await axios.post(
      Open_API_Url,
      {
        messages: [{ role: "user", content: Prompt }],
        model: MODEL,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const responseData = response?.data?.choices[0]?.message?.content;

    if (!responseData)
      return res.status(500).json({
        message: "Error from openAPI while running the code!",
        error_msg: response?.data || "No valid response received.",
      });

    res.status(200).json({
      message: "Run Code Request Successfull!",
      response: responseData || "No valid response received!",
    });
  } catch (error) {
    const errDetail = error?.response?.data || error?.message || error;
    console.log("Run Code Request Error :-", errDetail);
    res.status(500).json({ message: "Something Went Wrong!", error: errDetail });
  }
});

// Convert Code (protected, requires authenticated user)
app.post("/convert", llmLimiter, authenticate, async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code || typeof code !== "string" || code.trim().length <= 5 || code.length > 10000) {
      return res.status(400).json({ message: "Invalid or missing code in request." });
    }
    if (!language || typeof language !== "string") {
      return res.status(400).json({ message: "Invalid or missing language in request." });
    }
    const Prompt = `
    [ Act as a Professional Developer and Code Converter ],
    You have to convert the given code into the ${language} language as per the Instructions below.
    Instructions : 
    - [ ! IMPORTANT ] If the language in which the given code written is same as the language asked to convert the code into, Just simply tell me in a good and soothing language, do not write any code.
    - Else, convert the code into the language asked.
    - Do not provide any explanation of the code and do not write anything extra other than the converted code, also you need not to provide any note as well.

    Here is the Code that needs to be converted :- ${code}
    `;

    const response = await axios.post(
      Open_API_Url,
      {
        messages: [{ role: "user", content: Prompt }],
        model: MODEL,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const responseData = response?.data?.choices[0]?.message?.content;

    if (!responseData)
      return res.status(500).json({
        message: "Error from openAPI while converting the code!",
        error_msg: response?.data || "No valid response received.",
      });

    res.status(200).json({
      message: "Convert Request Successfull!",
      response: responseData || "No valid response received!",
    });
  } catch (error) {
    const errDetail = error?.response?.data || error?.message || error;
    console.log("Convert Request Error :-", errDetail);
    res.status(500).json({ message: "Something Went Wrong!", error: errDetail });
  }
});

// Debug Code (protected, requires authenticated user)
app.post("/debug", llmLimiter, authenticate, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code || typeof code !== "string" || code.trim().length <= 5 || code.length > 10000) {
      return res.status(400).json({ message: "Invalid or missing code in request." });
    }
    const Prompt = `
    [ Act as a Professional Developer and Code Debugger ],
    You have to debug the given code as per the Instructions below.
    Instructions :
    - [ ! IMPORTANT ] If there is no errors in the given code or it seems to work fine, Just simply tell me that the code seems to work fine in good and soothing language, do not write any code or explaination for that.
    - Else Provide a least and precise markdown explaination of the errors detected in the the given code and how it is fixed with explaination heading: "Following Errors detected in the given Code:".
    - After providing the explaination, give the debugged code and do not write or add without any comments or explaination in between the code lines.
    - Don't go much deep into the explaination, keep it short and precise.

    Here is the Code that needs to be debugged :- ${code}
    `;

    const response = await axios.post(
      Open_API_Url,
      {
        messages: [{ role: "user", content: Prompt }],
        model: MODEL,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const responseData = response?.data?.choices[0]?.message?.content;

    if (!responseData)
      return res.status(500).json({
        message: "Error from openAPI while debugging the code!",
        error_msg: response?.data || "No valid response received.",
      });

    res.status(200).json({
      message: "Debug Request Successfull!",
      response: responseData || "No valid response received!",
    });
  } catch (error) {
    const errDetail = error?.response?.data || error?.message || error;
    console.log("Debug Request Error :-", errDetail);
    res.status(500).json({ message: "Something Went Wrong!", error: errDetail });
  }
});

// Check Code Quality (protected, requires authenticated user)
app.post("/qualityCheck", llmLimiter, authenticate, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code || typeof code !== "string" || code.trim().length <= 5 || code.length > 10000) {
      return res.status(400).json({ message: "Invalid or missing code in request." });
    }
    const systemMsg =
      "You are a professional code quality checker. Follow the user's required markdown template exactly. Do not add extra sections.";
    const Prompt = `
    [ Act as a Professional Developer and Code Quality Checker ],
    Based on the below Criteria and Instructions, you have to check the quality of the given code.

    Criteria:
    - Consistency: Evaluate the code for consistent coding style, naming conventions, and formatting.
    - Performance: Assess the code for efficient algorithms, optimized data structures, and overall performance considerations.
    - Documentation: Review the code for appropriate comments, inline documentation, and clear explanations of complex logic.
    - Error Handling: Examine the code for proper error handling and graceful error recovery mechanisms.
    - Testability: Evaluate the code for ease of unit testing, mocking, and overall testability.
    - Modularity: Assess the code for modular design, separation of concerns, and reusability of components.
    - Complexity: Analyze the code for excessive complexity, convoluted logic, and potential code smells.
    - Duplication: Identify any code duplication and assess its impact on maintainability and readability.
    - Readability: Evaluate the code for readability, clarity, and adherence to coding best practices.

    Instructions :
     - Your response MUST be in markdown and follow this exact structure and headings:
      1) ### Code Quality Summary
        - 3-6 short bullet points.
      2) ### Quality Scores
        - A markdown table with 3 columns: Criteria | Score | Notes
        - Include ALL criteria listed above with percentage scores (0-100%).
        - Notes column should be very short (1 short phrase).
      3) ### Areas of Excellence
        - 2-5 bullet points.
      4) ### Areas for Improvement
        - 2-5 bullet points.
        - Each bullet must include an actionable suggestion.
      5) ### Closing Remarks
        - 1-2 lines only.
     - Do NOT wrap the response in code blocks/backticks.
    - Don't go much deep into the explaination, keep it short and precise.
    - Use simple english language, do not use complex words.
    - Do not write anything extra other, also you need not to provide any note as well.

    Here is the Code that needs to be quality checked :- ${code}
    `;

    const response = await axios.post(
      Open_API_Url,
      {
        messages: [
          { role: "system", content: systemMsg },
          { role: "user", content: Prompt },
        ],
        model: MODEL,
        temperature: 0,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    let responseData = response?.data?.choices[0]?.message?.content;

    if (responseData && !hasAllQualityHeadings(responseData)) {
      const formatFixPrompt = `
Rewrite the report below to follow this exact markdown structure and headings (do not add/remove headings):

### Code Quality Summary
- (3-6 short bullets)

### Quality Scores
| Criteria | Score | Notes |
|---|---:|---|
| Consistency | NN% | short note |
| Performance | NN% | short note |
| Documentation | NN% | short note |
| Error Handling | NN% | short note |
| Testability | NN% | short note |
| Modularity | NN% | short note |
| Complexity | NN% | short note |
| Duplication | NN% | short note |
| Readability | NN% | short note |

### Areas of Excellence
- (2-5 bullets)

### Areas for Improvement
- (2-5 bullets, each with an actionable suggestion)

### Closing Remarks
(1-2 lines)

Rules:
- Output markdown only. Do NOT use code blocks/backticks.
- Keep it short and simple English.
- If the original report already has scores, preserve them.
- Ensure the two missing sections (if any) are filled meaningfully based on the code.

Original report:
${responseData}

Code being reviewed:
${code}
`;

      const fixResponse = await axios.post(
        Open_API_Url,
        {
          messages: [
            {
              role: "system",
              content:
                "You are a formatter. Follow the required headings exactly and ensure all headings are present.",
            },
            { role: "user", content: formatFixPrompt },
          ],
          model: MODEL,
          temperature: 0,
        },
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      const fixed = fixResponse?.data?.choices[0]?.message?.content;
      if (fixed) responseData = fixed;
    }

    if (!responseData)
      return res.status(500).json({
        message: "Error from openAPI while checking quality of the code!",
        error_msg: response?.data || "No valid response received.",
      });

    res.status(200).json({
      message: "Quality Check Request Successfull!",
      response: responseData || "No valid response received!",
    });
  } catch (error) {
    const errDetail = error?.response?.data || error?.message || error;
    console.log("Quality Check Request Error :-", errDetail);
    res.status(500).json({ message: "Something Went Wrong!", error: errDetail });
  }
});

app.listen(PORT, async () => {
  try {
    console.log(`Server is running on the port : ${PORT}`);
  } catch (error) {
    console.log("Error while setting up the server :-", error);
  }
});
