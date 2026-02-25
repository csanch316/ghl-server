import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/ghl/patient-instructions", async (req, res) => {
  try {
    const { subject, content, senderName, senderEmail, patientEmail } = req.body;

    if (!patientEmail) {
      return res.status(400).json({ error: "patientEmail required" });
    }

    const webhookUrl = process.env.GHL_WEBHOOK_URL;

    if (!webhookUrl) {
      return res.status(500).json({ error: "Missing GHL_WEBHOOK_URL in .env" });
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject,
        content,
        senderName,
        senderEmail,
        patientEmail,
        contact: { email: patientEmail }
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: text });
    }

    return res.json({ success: true });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

const PORT = 5050;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});