--  Skapa tabellen för löneunderlag
CREATE TABLE IF NOT EXISTS salaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    amount TEXT NOT NULL,
    status TEXT NOT NULL,
    comment TEXT
);

--  Återställ och sätt startnumret för AUTOINCREMENT till 1300
INSERT OR IGNORE INTO sqlite_sequence (name, seq) VALUES ('salaries', 1300);

--  Skicka in den ursprungliga testdatan med rätt enheter
INSERT INTO salaries (name, type, amount, status, comment) VALUES 
('Anna Andersson', 'Övertid', '4500 SEK', 'Inkommet', ''),
('Bo Bengtsson', 'Sjuklön', '8 TIM', 'Klart', ''),
('Cecilia Carlsson', 'Milersättning', '1200 SEK', 'Granskas', ''),
('Diana Danielsson', 'Friskvård', '750 SEK', 'Inkommet', ''),
('Eva Eriksson', 'Föräldrapenning', '6 TIM', 'Klart', '');


-- Skapa tabellen för lönetyper
CREATE TABLE IF NOT EXISTS salary_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

-- Lägg in standardvärden för lönetyper om de inte redan finns
INSERT OR IGNORE INTO salary_types (name) VALUES 
('Övertid'),
('Sjuklön'),
('Milersättning'),
('Föräldrapenning'),
('VAB'),
('Friskvård');
