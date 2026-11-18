# Payroll Dashboard (Version 1.0)

Detta är ett individuellt skolprojekt i kursen "JavaScript i webbläsaren". Applikationen fungerar som ett mellanled (en bro) mellan ett försystem och ett lönesystem, där en lönekonsult kan granska och hantera löneunderlag.

*Detta projekt är grundversionen (v1.0) och är förberett för att kunna vidareutvecklas i framtiden.*

## Funktioner (VG-nivå)
- Hämta och visa löneunderlag i en tabell från en SQLite-databas.
- Registrera nya löneunderlag via ett HTML-formulär med validering.
- Radera underlag direkt från tabellen i realtid.
- Sökfunktion och filtrering av anställda i realtid.
- Dropdown-meny för lönetyper som hämtas dynamiskt.
- Detaljvy i form av en dialogruta som visar utökad information samt låter användaren uppdatera status och kommentar.

## Teknologier
- **Frontend:** HTML, JavaScript, Tailwind CSS v4
- **Backend:** Node.js, Express, SQLite

## Installation och uppstart
För att köra projektet lokalt:

1. Kör `npm install` för att hämta alla paket.
2. Starta hela applikationen med `npm run dev`.
3. Öppna `http://localhost:3000` i webbläsaren.

## Projektstruktur
```text
├── data/
│   └── setup.sql        # Databasschema och initial testdata
├── public/
│   ├── dashboard.js     # Frontend-logik, DOM-manipulering och API-anrop
│   ├── icons.js         # Återanvändbart SVG-ikonbibliotek
│   ├── index.html       # Applikationens gränssnitt och modal
│   └── output.css       # Kompilerad Tailwind CSS
├── server.js            # Express-server och REST-API
└── package.json
```

## API-endpoints

| Metod | Endpoint | Beskrivning | Statuskoder |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/salaries` | Hämtar alla löneunderlag | `200`, `500` |
| `GET` | `/api/salaries/next-id` | Hämtar nästa lediga anställningsnummer | `200`, `500` |
| `GET` | `/api/types` | Hämtar alla tillgängliga lönetyper | `200`, `500` |
| `POST` | `/api/salaries` | Skapar ett nytt löneunderlag | `201`, `500` |
| `PUT` | `/api/salaries/:id` | Uppdaterar status och kommentar | `200`, `404`, `500` |
| `DELETE` | `/api/salaries/:id` | Raderar ett löneunderlag | `204`, `404`, `500` |