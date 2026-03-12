const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
/*---------------------------------------------------------------------------------------------------*/
app.use(cors());
app.use(bodyParser.json());

// Inicjalizacja bazy danych SQLite
const db = new sqlite3.Database('./database/baza.db', (err) => {
    if (err) {
        console.error('Nie można połączyć się z bazą danych:', err.message);
    } else {
        console.log('Połączono z bazą SQLite.');
    }
});

// Klucze JWT
const accessTokenSecret = 'a992712b961db5e267df1b2189f63c66838dfff2fe8dad0e24ff80f08235b380';
const refreshTokenSecret = '05f07e7a1aa9b80c79b8a1a2caa9bacfa5a1aa6fb8548c46fc9f85cef78ae4c3';

let refreshTokens = [];


// Endpoints
/*---------------------------------------------------------------------------------------------------*/
// Rejestracja
app.post('/register', (req, res) => {  
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Proszę o wypełnienie wszystkich okien.' });
    }

    const checkUserQuery = 'SELECT * FROM user WHERE email = ?';
    db.get(checkUserQuery, [email], (err, user) => {
        if (err) {
            console.error('Błąd podczas sprawdzania użytkownika:', err.message);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        }

        if (user) {
            return res.status(409).json({ error: 'Użytkownik o podanym emailu już istnieje.' });
        }

        const insertUserQuery = 'INSERT INTO user (email, pass, username) VALUES (?, ?, ?)';
        db.run(insertUserQuery, [email, password, username], function (err) {
            if (err) {
                console.error('Błąd podczas dodawania użytkownika:', err.message);
                return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
            }

            console.log(`Zarejestrowano nowego użytkownika: ${email}`);
            console.log(`Zalogowano użytkownika: ${email}`);
            const accessToken = jwt.sign({ email: email }, accessTokenSecret, { expiresIn: '20m' });
            const refreshToken = jwt.sign({ email: email }, refreshTokenSecret);
            refreshTokens.push(refreshToken);

            res.json({
                accessToken,
                refreshToken
            });
        });
    });
});

// Logowanie
app.post('/login', (req, res) => {  
    const { email, pass } = req.body;

    if (!email || !pass) {
        return res.status(400).json({ error: 'Email i hasło są wymagane.' });
    }

    
    const query = 'SELECT * FROM user WHERE email = ? AND pass = ?';
    
    db.get(query, [email, pass], (err, user) => {
        if (err) {
            console.error('Błąd podczas wykonywania zapytania:', err.message);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        }

        if (user) {
            const accessToken = jwt.sign({ email: user.email }, accessTokenSecret, { expiresIn: '20m' });
            const refreshToken = jwt.sign({ email: user.email }, refreshTokenSecret);
            refreshTokens.push(refreshToken);

            console.log(`Zalogowano użytkownika: ${user.email}`);
            res.status(200).json({
                accessToken,
                refreshToken
            });

        } else {
            res.status(401).json({ error: 'Nazwa użytkownika lub hasło jest niepoprawne.' });
        }
    });
});

// Wylogowanie
app.post('/logout', (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(400).json({ error: 'Brak tokenu odświeżającego.' });
    }

    const index = refreshTokens.indexOf(refreshToken);
    if (index !== -1) {
        refreshTokens.splice(index, 1);
        console.log("Wylogowano użytkownika.");
        res.status(200).json();
    } else {
        res.status(403).json({ error: 'Token odświeżający nie znaleziony.' });
    }
});

// WToken
app.post('/refresh_token', (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(400).json({ error: 'Brak tokenu odświeżającego.' });
    }

    if (!refreshTokens.includes(refreshToken)) {
        return res.status(403).json({ error: 'Token odświeżający jest nieprawidłowy.' });
    }

    jwt.verify(refreshToken, refreshTokenSecret, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Nieprawidłowy token odświeżający.' });

        const accessToken = jwt.sign({ email: decoded.email }, accessTokenSecret, { expiresIn: '20m' });

        res.json({
            accessToken
        });
    });
});

// Usunięcie konta
app.delete('/user', (req, res) => {
    const accessToken = req.headers['authorization']?.split(' ')[1];
    const { refreshToken } = req.body;

    if (!accessToken || !refreshToken) {
        return res.status(401).json({ error: 'Brak tokenu autoryzacyjnego.' });
    }

    const decoded = jwt.verify(accessToken, accessTokenSecret);
    const email = decoded.email;

    const query = 'DELETE FROM user WHERE email = ?';
    db.get(query, [email], (err, user) => {
        if (err) {
            console.error('Błąd podczas wykonywania zapytania:', err.message);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        } else {
            const index = refreshTokens.indexOf(refreshToken);
            if (index !== -1) {
                refreshTokens.splice(index, 1);
            }
            console.log(`Usunięto użytkownika: ${email}`);
            res.status(200).json();
        }
    });

});


// Użytkownik
app.get('/user', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ error: 'Brak tokenu autoryzacyjnego.' });
    }

    try {
        const decoded = jwt.verify(token, accessTokenSecret);
        const email = decoded.email;

        const query = 'SELECT email, pass, username FROM user WHERE email = ?';
        db.get(query, [email], (err, user) => {
            if (err) {
                console.error('Błąd podczas wykonywania zapytania:', err.message);
                return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
            }
    
            if (user) {
                res.json({
                    username: user.username,
                    email: user.email,
                    pass: user.pass
                })
            } else {
                res.status(401).json({ error: 'Nie znaleziono użytkownika.' });
            }
        });

    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(403).json({ error: 'Token wygasł. Proszę się zalogować ponownie.' });
        } else {
            console.error('Błąd podczas weryfikacji tokena:', err);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        }
    }
});

// Zapisz parametry
app.post('/params', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1]; 
    const { angle, n1, n2 } = req.body;

    if (!token) {
        return res.status(401).json({ error: 'Brak tokenu autoryzacyjnego.' });
    }

    try {
        const decoded = jwt.verify(token, accessTokenSecret);
        const email = decoded.email;

        const query = 'UPDATE user SET angle = ?, n1 = ?, n2 = ? WHERE email = ?';
        db.get(query, [angle, n1, n2, email], (err, user) => {
            if (err) {
                console.error('Błąd podczas wykonywania zapytania:', err.message);
                return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
            } else {
                console.log('Zapisano parametry');
                res.status(200).json();
            }
        });

    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(403).json({ error: 'Token wygasł. Proszę się zalogować ponownie.' });
        } else {
            console.error('Błąd podczas weryfikacji tokena:', err);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        }
    }
});

// Wczytaj parametry
app.get('/params', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ error: 'Brak tokenu autoryzacyjnego.' });
    }

    try {
        const decoded = jwt.verify(token, accessTokenSecret);
        const email = decoded.email;

        const query = 'SELECT angle, n1, n2 FROM user WHERE email = ?';
        db.get(query, [email], (err, user) => {
            if (err) {
                console.error('Błąd podczas wykonywania zapytania:', err.message);
                return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
            }

            if(user){
                console.log('Wczytano parametry');
                res.status(200).json({
                    angle: user.angle,
                    n1: user.n1,
                    n2: user.n2
                });
            }
        });

    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(403).json({ error: 'Token wygasł. Proszę się zalogować ponownie.' });
        } else {
            console.error('Błąd podczas weryfikacji tokena:', err);
            return res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
        }
    }
});



// Uruchomienie serwera
/*---------------------------------------------------------------------------------------------------*/
const PORT = 3009;
app.listen(PORT, () => {
    console.log(`Serwer działa na porcie ${PORT}.`);
});
