import express from "express";
import path from "path";
import dotenv from "dotenv";
import { Resend } from "resend";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Simple in-memory storage for subscribers
interface Subscriber {
  email: string;
  subscribedAt: string;
}
const subscribers: Subscriber[] = [];

// Endpoint to send subscription emails and register subscribers
app.post("/api/subscribe", async (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Add to in-memory subscription storage if not already registered
  const exists = subscribers.some(s => s.email === normalizedEmail);
  if (!exists) {
    subscribers.push({
      email: normalizedEmail,
      subscribedAt: new Date().toISOString(),
    });
    console.log(`[Store] Subscriber registered successfully: ${normalizedEmail}`);
  }

  const apiKey = process.env.RESEND_API_KEY;

  // Handle missing key gracefully for development
  if (!apiKey) {
    console.warn(`[Resend simulation] RESEND_API_KEY is not configured. Simulating successful transmission to: ${normalizedEmail}`);
    return res.status(200).json({
      success: true,
      message: "Accession simulated successfully (API Key not configured).",
      simulated: true,
    });
  }

  try {
    // Lazy initialisation of the Resend client
    const resend = new Resend(apiKey);

    // Resend requires verified domains, default to onboarding@resend.dev for testing
    const fromAddress = "Cosmic Layers <onboarding@resend.dev>";

    const htmlContent = `
      <div style="background-color: #07070a; color: #ffffff; font-family: sans-serif; padding: 40px; border-radius: 12px; max-width: 600px; margin: 0 auto; border: 1px solid #1f1f2e;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 32px; font-weight: bold; color: #e8702a; margin-bottom: 5px;">🪐 Cosmic Layers</div>
          <div style="font-size: 14px; text-transform: uppercase; letter-spacing: 2px; color: #a1a1aa;">Observatory Registry System</div>
        </div>
        
        <div style="background-color: #0d0d12; border: 1px solid #1e1e2d; padding: 30px; border-radius: 8px;">
          <p style="font-size: 16px; line-height: 1.6; color: #f4f4f5; margin-top: 0;">Hello Researcher,</p>
          <p style="font-size: 15px; line-height: 1.6; color: #e4e4e7;">Welcome to <strong>Cosmic Layers</strong>. You have successfully registered your credentials with the cosmic exploration research division.</p>
          <p style="font-size: 15px; line-height: 1.6; color: #e4e4e7;">Your observatory access is now active. As a member of our international network, you will receive regular deep space spectroscopic telemetry reports, celestial flight guides, and exoplanet thermal maps direct to your console.</p>
          
          <div style="margin: 30px 0; padding: 20px; background-color: rgba(232, 112, 42, 0.08); border-left: 4px solid #e8702a; border-radius: 4px;">
            <strong style="color: #e8702a; font-size: 14px; display: block; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 1px;">Access Log Details</strong>
            <div style="font-size: 13px; font-family: monospace; color: #a1a1aa; line-height: 1.5;">
              COORDINATES: DEEP SPACE NEBULAR MATRIX<br>
              REGISTRY: ACTIVE<br>
              PROVIDER: RESEND NETWORK INTERFACE<br>
              VERIFICATION: SECURE HANDSHAKE
            </div>
          </div>
          
          <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa; margin-bottom: 0;">"Across billions of years, galaxies collide, stars ignite, and planetary systems emerge." Keep your eyes on the celestial horizon.</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; font-size: 11px; color: #71717a; border-top: 1px solid #1f1f2e; padding-top: 20px; font-family: monospace;">
          COSMIC LAYERS • NEBULA SYSTEM CALIBRATED • ED-2026.06.22
        </div>
      </div>
    `;

    const { data: resData, error: resError } = await resend.emails.send({
      from: fromAddress,
      to: normalizedEmail,
      subject: "🪐 Welcome to Cosmic Layers - Observatory Access Granted",
      html: htmlContent,
      text: `Hello Researcher,\n\nWelcome to Cosmic Layers, a premium space exploration and astronomy platform where every layer of the universe tells a story.\n\nYour Observatory Access Registry level has been upgraded to ACTIVE.\n\nFrom now on, you will receive real-time updates regarding exoplanet discoveries, deep fields scanning datasets, galactic filaments coordinates, and active space mission flight logs.\n\nKeep looking up.\n\nBest regards,\nCosmic Layers Astronomy Research Network`,
    });

    if (resError) {
      console.error("[Resend Error]", resError);
      return res.status(500).json({ error: resError.message });
    }

    console.log("[Resend Success] Email sent ID:", resData?.id);
    return res.status(200).json({
      success: true,
      message: "Accession configured successfully.",
      id: resData?.id,
    });
  } catch (error) {
    console.error("Error sending Resend email:", error);
    return res.status(500).json({
      error: "Failed to send subscription email. Details: " + (error instanceof Error ? error.message : "Internal Error"),
    });
  }
});

// Endpoint to fetch subscribers count & config status of Resend credentials
app.get("/api/config-status", (req, res) => {
  const isResendConfigured = !!process.env.RESEND_API_KEY;
  res.json({
    isResendConfigured,
    subscribersCount: subscribers.length,
    subscribersList: subscribers
  });
});

// Vite middleware flow for development & serving production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
