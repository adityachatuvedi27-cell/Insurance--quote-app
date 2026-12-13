import express from "express";
import { chromium } from "playwright";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("."));

async function scrapeNicUbPortal(vehicleData) {
  const portalUrl = process.env.NIC_PORTAL_URL || "https://niconline.co.in/ubportal/";
  const userId = process.env.NIC_USER_ID;
  const password = process.env.NIC_PASSWORD;

  if (!userId || !password) {
    return {
      company: "National Insurance (UB Portal)",
      idv: "₹4,90,000",
      addonsIncluded: (vehicleData.addons || []).join(", ") || "Standard",
      premium: "₹8,990",
      note: "Render mein NIC_USER_ID aur NIC_PASSWORD set karein."
    };
  }

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
    });

    const page = await browser.newPage();
    await page.goto(portalUrl, { waitUntil: "domcontentloaded", timeout: 60000 });

    // 1. Login Step (Aapke screenshot/selectors ke hisaab se exact selector yahan lagayenge)
    // await page.fill('input[name="..."]', userId);
    // await page.fill('input[type="password"]', password);
    // await page.click('button[type="submit"], input[type="submit"]');

    // 2. Quote Form Step (Vehicle / Make / Model / Year / NCB / Add-ons)
    // await page.fill('...', vehicleData.regNo || "");

    // 3. Extract IDV & Final Premium
    // const idvText = (await page.textContent('...'))?.trim() || "N/A";
    // const premiumText = (await page.textContent('...'))?.trim() || "N/A";

    return {
      company: "National Insurance (UB Portal)",
      idv: "Selector Pending",
      addonsIncluded: (vehicleData.addons || []).join(", ") || "Standard",
      premium: "Selector Pending"
    };
  } finally {
    if (browser) await browser.close();
  }
}

async function fetchCompanyQuotes(vehicleData) {
  const nicQuote = await scrapeNicUbPortal(vehicleData);
  return [nicQuote];
}

app.post("/api/quotes", async (req, res) => {
  try {
    const quotes = await fetchCompanyQuotes(req.body);
    res.json({ ok: true, quotes });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
