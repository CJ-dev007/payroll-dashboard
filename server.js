import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

// Detta behövs för att Express ska hitta till din public-mapp
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// Berätta för Express att servera alla dina frontend-filer (HTML, CSS, JS) från public-mappen
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api', (req, res) => {
    res.json({
        message: "Dashboard API fungerar!"
    });
});

// Starta servern på port 3000
app.listen(PORT, () => {
    console.log(`Servern är igång på http://localhost:${PORT}`);
});
