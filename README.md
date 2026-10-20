# Payroll Dashboard (Version 1.0)

Detta är ett individuellt skolprojekt i kursen "JavaScript i webbläsaren". Applikationen fungerar som ett mellanled (en bro) mellan ett försystem och ett lönesystem, där en lönekonsult kan granska och hantera löneunderlag.

*Detta projekt är grundversionen (v1.0) och är förberett för att kunna vidareutvecklas i framtiden.*

## Funktioner (VG-nivå)
- Hämta och visa löneunderlag i en tabell från en SQLite-databas.
- Registrera nya löneunderlag via ett HTML-formulär.
- Radera underlag direkt från tabellen i realtid.
- Sökfunktion och filtrering av anställda i realtid.
- Dropdown-meny för lönetyper som hämtas dynamiskt.
- Detaljvy i form av en dialogruta som visar utökad information.

## Teknologier
- **Frontend:** HTML, JavaScript (klient), Tailwind CSS v4
- **Backend:** Node.js, Express, SQLite

## Installation och uppstart
För att köra projektet lokalt:

1. Kör `npm install` för att hämta alla paket.
2. Starta servern med `npm run dev`.
3. Starta Tailwind-motorn med `npm run css`.
4. Öppna `http://localhost:3000` i webbläsaren.
