import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 3000;

// Detta behövs för att Express ska hitta till din public-mapp
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

const db = new Database("salaries.db");

db.prepare(`
  CREATE TABLE IF NOT EXISTS salaries(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    amount TEXT NOT NULL,
    status TEXT NOT NULL,
    comment TEXT
    )
  `).run();
  db.prepare("INSERT OR IGNORE INTO sqlite_sequence (name, seq) VALUES ('salaries', 1300)").run();

  
// Berätta för Express att servera alla dina frontend-filer (HTML, CSS, JS) från public-mappen
app.use(express.static(path.join(__dirname, "public")));

// Om databasen är helt tom, kör vi din .sql-fil för att lägga till testdatan automatiskt
const rowCount = db.prepare("SELECT COUNT(*) as count FROM salaries").get();

if (rowCount.count === 0) {
  console.log("Databasen är tom! Initierar från setup.sql...");
  // Läser in texten från din sql-fil i data-mappen
  const sqlInit = fs.readFileSync(path.join(__dirname, "data", "setup.sql"), "utf8");
  // Kör alla SQL-kommandon på en gång
  db.exec(sqlInit);
  console.log("Databasen har fyllts med testdata från SQL-filen!");
}

app.get("/api/salaries/next-id", (req, res) => {
  try {
    const row = db.prepare("SELECT MAX(id) AS maxId FROM salaries").get();
    const nextId = row.maxId ? row.maxId + 1 : 1301;
    res.json({ nextId: nextId });
  } catch (error) {
    console.error("Fel vid hämtning av nästa ID:", error);
    res.status(500).json({ error: "Kunde inte hämta nästa ID" });
  }
});

app.get("/api/types", (req, res) => {
  try {
    const types = db.prepare("SELECT * FROM salary_types").all();
    res.json(types);
  } catch (error) {
    res.status(500).json({ error: "Kunde inte hämta lönetyper" });
  }
});

app.get("/api/salaries", (req, res) => {
  try {
      const allSalaries = db.prepare("SELECT * FROM salaries").all();
      res.json(allSalaries);
  } catch (error) {
      console.error("Fel vid hämtning från DB:", error);
      res.status(500).json({ error: "Kunde inte hämta data från databasen" });
  }
 });

// Registrera ett nytt löneunderlag i databasen
app.post("/api/salaries", (req, res) => {
    try {
        const { name, type, amount, status, comment } = req.body;

        // Förbered SQL-frågan för att trycka in det nya paketet
        const insert = db.prepare(`
            INSERT INTO salaries (name, type, amount, status, comment) 
            VALUES (?, ?, ?, ?, ?)
        `);

        // Kör frågan och spara i databasen
        const result = insert.run(name, type, amount, status, comment || "");

        // Skapa ett svarsobjekt som innehåller det nya ID:t som SQLite skapade automatiskt
        const newSalary = {
            id: result.lastInsertRowid, // Ger t.ex. 1304 eller nästa lediga ID
            name,
            type,
            amount,
            status,
            comment: comment || ""
        };

        
        res.status(201).json(newSalary);
    } catch (error) {
        console.error("Fel vid sparande i DB:", error);
        res.status(500).json({ error: "Kunde inte spara i databasen" });
    }
});

// Uppdatera status och kommentar i databasen via modalen
app.put('/api/salaries/:id', (req, res) => {
    try {
        const salaryId = Number(req.params.id);
        const { status, comment } = req.body;

        // Förbered SQL för att uppdatera raden i databasen
        const update = db.prepare(`
            UPDATE salaries 
            SET status = ?, comment = ? 
            WHERE id = ?
        `);

        const result = update.run(status, comment || "", salaryId);

        if (result.changes > 0) {
            res.status(200).json({ message: "Ändringarna sparades i databasen!" });
        } else {
            res.status(404).json({ error: "Löneunderlaget hittades inte." });
        }
    } catch (error) {
        console.error("Fel vid uppdatering i DB:", error);
        res.status(500).json({ error: "Kunde inte uppdatera i databasen" });
    }
});

// Radera ett löneunderlag från databasen
app.delete('/api/salaries/:id', (req, res) => {
    try {
        const salaryId = Number(req.params.id);

        const deleteStmt = db.prepare("DELETE FROM salaries WHERE id = ?");
        const result = deleteStmt.run(salaryId);

        if (result.changes > 0) {
            res.status(204).send();
        } else {
            res.status(404).json({ error: "Löneunderlaget hittades inte." });
        }
    } catch (error) {
        console.error("Fel vid radering i DB:", error);
        res.status(500).json({ error: "Kunde inte radera från databasen" });
    }
});


// Starta servern på port 3000
app.listen(PORT, () => {
  console.log(`Servern är igång på http://localhost:${PORT}`);
});
