import { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TextField, Button, Alert, Snackbar, alpha
} from '@mui/material';
import { Calculate, Save as SaveIcon } from '@mui/icons-material';

const TITLE = 'סיכום יתרות';
const HEADERS = ['מקור', 'סכום מחושב', 'סכום בפועל (בנק)', 'הפרש'];

const getCurrencySymbol = (currency) => {
    if (currency === 'ש"ח') return '₪';
    return currency;
};

const SummaryPage = ({ movements = [], rates = {} }) => {
    const [rows, setRows] = useState([]);
    const [lastUpdateDate, setLastUpdateDate] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [serverData, setServerData] = useState({});

    // 1. Fetch last summary from Server
    useEffect(() => {
        const fetchLastSummary = async () => {
            try {
                const response = await fetch('http://localhost:5000/lastsummary');
                const data = await response.json();
                
                if (data && data.length > 0) {
                    setLastUpdateDate(new Date(data[0].Date));
                    
                    const serverDataMap = Object.fromEntries(
                        data.map(item => [item.Source, { value: item.ActualSummary, currency: item.Currency }])
                    );

                    setServerData(serverDataMap);
                }
            } catch (err) {
                console.error("Failed to fetch last summary:", err);
            }
        };
        fetchLastSummary();
    }, []);

    // 2. Filter relevant movements
    const relevantMovements = useMemo(() => {
        return lastUpdateDate 
            ? movements.filter(m => new Date(m.Date) > new Date(lastUpdateDate))
            : movements;
    }, [movements, lastUpdateDate]);

    // 3. Group current movements
    const calculatedGroups = useMemo(() => {
        const groups = {};
        
        console.log(lastUpdateDate);
        console.log(relevantMovements);

        relevantMovements.forEach(m => {
            const key = `${m.BillingPerson} - ${m.BillingSource}`;
            if (!groups[key]) {
                groups[key] = { sum: 0, currency: m.Currency };
            }
            groups[key].sum += Number(m.AmountILS || 0);
        });
        return groups;
    }, [relevantMovements]);

    useEffect(() => {
        const allSources = new Set([...Object.keys(serverData), ...Object.keys(calculatedGroups)]);
        const newRows = Array.from(allSources)
            .filter(source => {
                const recent = calculatedGroups[source] || { sum: 0 };
                const last = serverData[source] || { value: 0 };
                return !(last.value === 0 && recent.sum === 0);
            })
            .map(source => {
                const recent = calculatedGroups[source] || { sum: 0, currency: 'ש"ח' };
                const last = serverData[source] || { value: 0, currency: 'ש"ח' };
                const lastValueILS = last.value * (rates[last.currency] || 1);
                const calculated = lastValueILS + recent.sum;
                const currency = last.currency;
                const actualValue = 0;
                
                return {
                    source,
                    calculated,
                    actual: actualValue,
                    currency
                };
            });
        setRows(newRows);
    }, [calculatedGroups, serverData, rates]);

    // memoized differences
    const totals = useMemo(() => {
        const calc = rows.reduce((sum, r) => sum + r.calculated, 0);
        const actual = rows.reduce((sum, r) => r.actual !== '' ? sum + (Number(r.actual) * (rates[r.currency] || 1)) : sum, 0);
        return { calc, actual, diff: actual - calc };
    }, [rows, rates]);

    const handleActualChange = (index, value) => {
        if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
            const newRows = [...rows];
            newRows[index].actual = value;
            setRows(newRows);
        }
    };

    const handleSave = async () => {
        try {
            const summaryData = rows.map(row => ({
                Source: row.source,
                ActualSummary: Number(row.actual) || 0,
                CalculatedSummary: row.calculated || 0,
                Currency: row.currency,
                Date: new Date().toISOString()
            }));

            const response = await fetch('http://localhost:5000/lastsummary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(summaryData)
            });

            if (response.ok) {
                setSnackbar({ open: true, message: 'היתרות נשמרו בהצלחה!', severity: 'success' });
            } else {
                setSnackbar({ open: true, message: 'שגיאה בשמירת היתרות', severity: 'error' });
            }
        } catch (err) {
            console.error("Save failed:", err);
            setSnackbar({ open: true, message: 'שגיאה בשמירת היתרות', severity: 'error' });
        }
    };

    return (
        <Box sx={{ direction: 'rtl', p: 1 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={900} color="primary.main">{TITLE}</Typography>
                <Typography variant="subtitle2" color="text.secondary">
                    עודכן לאחרונה: {lastUpdateDate ? lastUpdateDate.toLocaleDateString('he-IL') : 'טוען...'}
                </Typography>
            </Box>

            <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: 400 }}>
                <Table stickyHeader sx={{ tableLayout: 'fixed' }}>
                    <TableHead>
                        <TableRow>
                            {HEADERS.map((h) => (
                                <TableCell key={h} align="center" sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 700 }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow sx={{ bgcolor: alpha('#2196f3', 0.08), height: 64 }}>
                            <TableCell align="center" sx={{ fontWeight: 900 }}>סה"כ כללי</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 900, direction: 'ltr' }}>₪ {totals.calc.toLocaleString()}</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 900, direction: 'ltr' }}>₪ {totals.actual.toLocaleString()}</TableCell>
                            <TableCell align="center" sx={{ 
                                fontWeight: 900, 
                                direction: 'ltr',
                                color: totals.diff === 0 ? 'text.secondary' : (totals.diff > 0 ? 'success.main' : 'error.main')
                            }}>
                                ₪ {totals.diff > 0 ? '+' : ''}{totals.diff.toLocaleString()}
                            </TableCell>
                        </TableRow>

                        {rows.map((row, index) => {
                            const actualNum = row.actual !== '' ? Number(row.actual) * (rates[row.currency] || 1) : 0;
                            const diff = row.actual !== '' ? actualNum - row.calculated : 0;
                            const hasInput = row.actual !== '';

                            return (
                                <TableRow 
                                    key={row.source} 
                                    hover 
                                    sx={{ 
                                        height: 70,
                                        '&:nth-of-type(even)': { bgcolor: 'grey.50' } 
                                    }}
                                >
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>{row.source}</TableCell>
                                    <TableCell align="center" sx={{ direction: 'ltr' }}>{getCurrencySymbol(row.currency)} {(row.calculated / (rates[row.currency] || 1)).toLocaleString()}</TableCell>
                                    <TableCell align="center">
                                        <TextField
                                            size="small"
                                            placeholder="הזן יתרה"
                                            value={row.actual}
                                            onChange={(e) => handleActualChange(index, e.target.value)}
                                            autoComplete="off"
                                            sx={{ 
                                                '& .MuiInputBase-root': { height: 45 }, 
                                                '& input': { textAlign: 'center', fontWeight: 700 } 
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell align="center" sx={{
                                        direction: 'ltr',
                                        fontWeight: 800,
                                        color: !hasInput ? 'text.disabled' : (diff === 0 ? 'text.secondary' : (diff > 0 ? 'success.main' : 'error.main'))
                                    }}>
                                        {hasInput ? `${getCurrencySymbol(row.currency)} ${(diff / (rates[row.currency] || 1) > 0 ? '+' : '')}${(diff / (rates[row.currency] || 1)).toLocaleString()}` : '-'}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            <Button 
                variant="contained" 
                size="large"
                startIcon={<SaveIcon sx={{ ml: 1, mr: 0 }} />} 
                onClick={handleSave}
                sx={{ mt: 3, fontWeight: 700, px: 5, borderRadius: 2, height: 50 }}
            >
                שמור יתרות
            </Button>

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" sx={{ width: '100%', direction: 'rtl' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SummaryPage;
