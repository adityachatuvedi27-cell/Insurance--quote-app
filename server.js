import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("."));

async function fetchCompanyQuotes(vehicleData) {
  return [
    {
      company: "Portal Bot 1",
      idv: "₹4,90,000",
      addonsIncluded: vehicleData.addons.join(", ") || "Standard",
      premium: "₹8,990"
    }
  ];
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
