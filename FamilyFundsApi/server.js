const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. MS SQL Configuration
const sql = require('mssql/msnodesqlv8'); // שימוש בדרייבר שתומך ב-LocalDB

const config = {
    // ב-LocalDB משתמשים ב-ConnectionString במקום באובייקט config רגיל
    connectionString: 'Driver={ODBC Driver 18 for SQL Server};Server=(localdb)\\MSSQLLocalDB;AttachDbFileName=C:\\USERS\\TEST\\SOURCE\\REPOS\\FAMILYACCOUNTSAPP\\FAMILYACCOUNTSAPP\\ACOUNTINGHISTORYDB.MDF;Database=AcountingHistoryDB;Trusted_Connection=Yes;Encrypt=No;',
};

async function connectToDb() {
    try {
        let pool = await sql.connect(config);
        console.log("Connected directly to MDF file via LocalDB");
        return pool;
    } catch (err) {
        console.error("Connection failed:", err);
    }
}

// 2. API Routes
// GET: Fetch all movements
app.get('/movements', async (req, res) => {
    try {
        let pool = await connectToDb();
        let result = await pool.request().query('SELECT * FROM Movements ORDER BY date DESC');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// POST: Add a new movement
app.post('/movements', async (req, res) => {
    const { date, description, amount, category } = req.body;
    try {
        let pool = await sql.connect(config);
        await pool.request()
            .input('date', sql.DateTime2, date)
            .input('desc', sql.NVarChar, description)
            .input('amount', sql.Decimal(18, 2), amount)
            .input('cat', sql.NVarChar, category)
            .query('INSERT INTO Movements (date, description, amount, category) VALUES (@date, @desc, @amount, @cat)');
        
        res.status(201).send({ message: "Movement added!" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(5000, () => console.log('Server running on http://localhost:5000'));
