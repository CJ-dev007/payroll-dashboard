import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;

// Detta behövs för att Express ska hitta till din public-mapp
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// Berätta för Express att servera alla dina frontend-filer (HTML, CSS, JS) från public-mappen
app.use(express.static(path.join(__dirname, "public")));

let salaries = [
  {
    id: 1301,
    name: "Anna Andersson",
    type: "Övertid",
    amount: 4500,
    status: "Inkommet",
  },
  {
    id: 1302,
    name: "Bo Bengtsson",
    type: "Sjuklön",
    amount: 800,
    status: "Klart",
  },
  {
    id: 1303,
    name: "Cecilia Carlsson",
    type: "Milersättning",
    amount: 1200,
    status: "Granskas",
  },
  {
    id: 1304,
    name: "Diana Danielsson",
    type: "Friskvård",
    amount: 750,
    status: "Inkommet",
  },
  {
    id: 1305,
    name: "Eva Eriksson",
    type: "Föräldrapenning",
    amount: 600,
    status: "Klart",
  },
];

app.get("/api/salaries", (req, res) => {
  res.json(salaries);
});

// Starta servern på port 3000
app.listen(PORT, () => {
  console.log(`Servern är igång på http://localhost:${PORT}`);
});
