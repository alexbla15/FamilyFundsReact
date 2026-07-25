const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. MS SQL Configuration
const sql = require('mssql/msnodesqlv8'); // Driver that supports LOCAL DB

const config = {
    connectionString: 'Driver={ODBC Driver 18 for SQL Server};Server=(localdb)\\MSSQLLocalDB;AttachDbFileName=C:\\USERS\\TEST\\SOURCE\\REPOS\\FAMILYACCOUNTSAPP\\FAMILYACCOUNTSAPP\\ACOUNTINGHISTORYDB.MDF;Database=AcountingHistoryDB;Trusted_Connection=Yes;Encrypt=No;',
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('🚀 Connected to MSSQL (.mdf)');
        return pool;
    })
    .catch(err => {
        console.error('❌ Database Connection Failed!', err);
        process.exit(1); // סוגר את השרת אם אין חיבור ל-DB
    });

// 2. API Routes

// GET: Fetch all movements
app.get('/movements', async (req, res) => {
    try {
        let pool = await poolPromise;
        let result = await pool.request().query('SELECT * FROM Movements ORDER BY date DESC');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// POST: Add a new movement
app.post('/movements', async (req, res) => {
    const { Id, Description, Category, Subcategory, Amount, BillingSource, BillingPerson, Comments, Date, Currency } = req.body;

    try {
        const pool = await poolPromise;

        await pool.request()
            .input('Id', sql.Int, Id)
            .input('Description', sql.NVarChar, Description)
            .input('Category', sql.NVarChar, Category)
            .input('Subcategory', sql.NVarChar, Subcategory)
            .input('Amount', sql.Decimal(18, 2), Amount)
            .input('BillingSource', sql.NVarChar, BillingSource)
            .input('BillingPerson', sql.NVarChar, BillingPerson)
            .input('Comments', sql.NVarChar, Comments)
            .input('Date', sql.DateTime2, Date)
            .input('Currency', sql.NVarChar, Currency)
            .query(`
                INSERT INTO Movements 
                (Id, Description, Category, Subcategory, Amount, BillingSource, BillingPerson, Comments, Date, Currency)
                VALUES 
                (@Id, @Description, @Category, @Subcategory, @Amount, @BillingSource, @BillingPerson, @Comments, @Date, @Currency)
            `);

        // return positive response
        res.status(201).json({ message: "Movement added successfully!", data: req.body });
    } catch (err) {
        console.error("SQL Error:", err.message);
        res.status(500).send("Error saving to database: " + err.message);
    }
});

app.delete('/movements/:id', async (req, res) => {
    const { id } = req.params;
    console.log('delete ' + id);

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', sql.Int, id)
            .query('DELETE FROM Movements WHERE Id = @Id');

        if (result.rowsAffected[0] > 0) {
            res.json({ message: "Movement deleted successfully!", id });
        } else {
            res.status(404).send("Movement not found", id);
        }
    } catch (err) {
        console.error("SQL Error:", err.message, id);
        res.status(500).send(err.message);
    }
});

app.put('/movements/:id', async (req, res) => {

    const { id } = req.params;

    console.log('update ' + id + ' : ' + JSON.stringify(req.body));

    const { 
        Description, 
        Category,
        Subcategory,
        Amount, 
        BillingSource, 
        BillingPerson, 
        Comments, 
        Date, 
        Currency 
    } = req.body;

    try {
        const query = `
            UPDATE Movements 
            SET Description = @desc, 
                Category = @cat,
                Subcategory = @subcat,
                Amount = @amount, 
                BillingSource = @source, 
                BillingPerson = @person, 
                Comments = @comm, 
                Date = @date, 
                Currency = @curr
            WHERE Id = @id
        `;

        const pool = await poolPromise;
        
        const result = await pool.request()
        .input('id', sql.Int, id)
        .input('desc', sql.NVarChar, Description)
        .input('cat', sql.NVarChar, Category)
        .input('subcat', sql.NVarChar, Subcategory)
        .input('amount', sql.Decimal(10, 2), Amount)
        .input('source', sql.NVarChar, BillingSource)
        .input('person', sql.NVarChar, BillingPerson)
        .input('comm', sql.NVarChar, Comments)
        .input('date', sql.Date, Date)
        .input('curr', sql.NVarChar, Currency)
        .query(query);

        res.status(200).send({ message: 'Movement updated successfully' });
    } catch (err) {
        console.error('SQL Update Error:', err);
        res.status(500).send({ error: 'Failed to update movement in database' });
    }
});

app.get('/rates', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM ExchangeRates');
        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching rates:", err);
        res.status(500).json({ error: "Failed to fetch rates" });
    }
});

// POST: Add a new currency/rate
app.post('/rates', async (req, res) => {
    const { Currency, Rate } = req.body;

    try {
        const pool = await poolPromise;

        await pool.request()
            .input('Currency', sql.NVarChar(10), Currency)
            .input('Rate', sql.Decimal(18, 2), Rate)
            .query('INSERT INTO ExchangeRates (Currency, Rate) VALUES (@Currency, @Rate)');

        res.status(201).json({ message: "Currency added successfully!", data: { Currency, Rate } });
    } catch (err) {
        console.error("SQL Error:", err.message);
        res.status(500).send("Error saving to database: " + err.message);
    }
});

// PUT: Update an existing currency/rate
app.put('/rates/:currency', async (req, res) => {
    const { currency } = req.params;
    const { Rate } = req.body;

    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('Currency', sql.NVarChar(10), currency)
            .input('Rate', sql.Decimal(18, 2), Rate)
            .query('UPDATE ExchangeRates SET Rate = @Rate WHERE Currency = @Currency');

        if (result.rowsAffected[0] > 0) {
            res.json({ message: "Currency updated successfully", data: { Currency: currency, Rate } });
        } else {
            res.status(404).json({ error: "Currency not found" });
        }
    } catch (err) {
        console.error('SQL Update Error:', err);
        res.status(500).json({ error: 'Failed to update currency in database' });
    }
});

// DELETE: Remove a currency
app.delete('/rates/:currency', async (req, res) => {
    const { currency } = req.params;

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Currency', sql.NVarChar(10), currency)
            .query('DELETE FROM ExchangeRates WHERE Currency = @Currency');

        if (result.rowsAffected[0] > 0) {
            res.json({ message: "Currency deleted successfully!", currency });
        } else {
            res.status(404).json({ error: "Currency not found" });
        }
    } catch (err) {
        console.error("SQL Error:", err.message);
        res.status(500).send(err.message);
    }
});

/* GET ALL SUMMARY RECORDS - FOR HISTORY GRAPH */
app.get('/lastsummary', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM Summary WHERE numerator = (SELECT MAX(numerator) FROM Summary)');
        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching summary:", err);
        res.status(500).json({ error: "Failed to fetch summary" });
    }
});

/* POST TO SAVE SUMMARY */
app.post('/lastsummary', async (req, res) => {
    try {
        const pool = await poolPromise;

        await pool.request().query('DELETE FROM Summary WHERE numerator = 9');

        const summaryData = req.body;

        const lastIdResult = await pool.request().query('SELECT ISNULL(MAX(id), 0) + 1 as nextId FROM Summary');
        let lastId = Number(lastIdResult.recordset[0].nextId);

        // Get the next numerator (max + 1)
        const maxNumeratorResult = await pool.request().query('SELECT ISNULL(MAX(numerator), 0) + 1 as nextNumerator FROM Summary');
        const nextNumerator = maxNumeratorResult.recordset[0].nextNumerator;

        console.log("Saving summary with numerator:", nextNumerator, "and starting id:", lastId);

        // Insert each summary item
        for (const item of summaryData) {
            lastId++;

            await pool.request()                
                .input('Id', sql.Int, lastId) 
                .input('numerator', sql.Int, nextNumerator)
                .input('Source', sql.NVarChar, item.Source)
                .input('ActualSummary', sql.Decimal(18, 2), item.ActualSummary)
                .input('CalculatedSummary', sql.Decimal(18, 2), item.CalculatedSummary)
                .input('Currency', sql.NVarChar, item.Currency)
                .input('Date', sql.DateTime, item.Date)
                .query('INSERT INTO Summary (Id, numerator, Source, ActualSummary, CalculatedSummary, Currency, Date) VALUES (@Id, @numerator, @Source, @ActualSummary, @CalculatedSummary, @Currency, @Date)');
        }

        res.json({ message: 'Summary saved successfully' });
    } catch (err) {
        console.error("Error saving summary:", err);
        res.status(500).json({ error: "Failed to save summary" });
    }
});

app.listen(5000, () => console.log('Server running on http://localhost:5000'));
