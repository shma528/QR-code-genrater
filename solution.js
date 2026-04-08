import express from "express";
import bodyParser from "body-parser";
import qr from "qr-image";

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.render("index", { qrCode: null });
});

app.post("/generate", (req, res) => {
  try {
    const { type, input, email, subject, message, phone, ssid, password } = req.body;

    let finalData = "";

    if (type === "url" || type === "text") {
      finalData = input;
    }
    else if (type === "email") {
      finalData = `mailto:${email}?subject=${subject}&body=${message}`;
    }
    else if (type === "phone") {
      finalData = `tel:${phone}`;
    }
    else if (type === "wifi") {
      finalData = `WIFI:T:WPA;S:${ssid};P:${password};;`;
    }

    const qr_svg = qr.image(finalData, { type: "png" });

    let chunks = [];
    qr_svg.on("data", (chunk) => chunks.push(chunk));
    qr_svg.on("end", () => {
      const qrCode = Buffer.concat(chunks).toString("base64");
      res.render("index", { qrCode });
    });

  } catch (error) {
    console.log(error);
    res.send("Error generating QR ❌");
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});