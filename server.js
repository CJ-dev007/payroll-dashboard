import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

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
    amount: 8,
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
    amount: 6,
    status: "Klart",
  },
];

app.get("/api/salaries", (req, res) => {
  res.json(salaries);
});

app.post("api/salaries", (req, res) => {
  const newSalary = req.body;

  newSalary.id = salaries.length > 0 ? salaries[salaries.length - 1].id + 1 : 1301;

  salaries.push(newSalary);

  res.status(201).json(newSalary);
})

// Uppdatera ett befintligt löneunderlag
app.put('/api/salaries/:id', (req, res) => {
    const salaryId = Number(req.params.id);
    const updatedData = req.body;

    // Läs in den aktuella listan från din lokala filer/databas (eller vad din server använder för allSalaries)
    // OBS: Beroende på hur din lärare byggt server.js kan namnet på listan variera (t.ex. salaries eller data)
    let index = salaries.findIndex(s => s.id === salaryId);

    if (index !== -1) {
        // Uppdatera värdena på raden
        salaries[index] = { ...salaries[index], ...updatedData };
        
        // Om din server sparar till en fil i /db-mappen (t.ex. fs.writeFileSync), gör den det här.
        // Annars returnerar vi bara den uppdaterade listan direkt:
        res.status(200).json({ message: "Ändringarna sparades!", salary: salaries[index] });
    } else {
        res.status(404).json({ message: "Löneunderlaget hittades inte." });
    }
});


app.delete("api/salaries/:id", (req, res) => {
  const idToParams = Number(req.params.id);

  salaries = salaries.filter(salary => salary.id !== idToParams);

  res.status(204).send();
})

// Starta servern på port 3000
app.listen(PORT, () => {
  console.log(`Servern är igång på http://localhost:${PORT}`);
});
