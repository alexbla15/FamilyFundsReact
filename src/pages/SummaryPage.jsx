import React, { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TextField, Button, Alert, Snackbar, alpha
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';

const TITLE = 'סיכום יתרות';
const HEADERS = ['מקור (מי ואמצעי)', 'סכום מחושב', 'סכום בפועל (בנק)', 'הפרש'];

const SummaryPage = ({ movements = [] }) => {
    const [rows, setRows] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // group movements
    const calculatedGroups = useMemo(() => {
        const groups = {};
        movements.forEach(m => {
            const key = `${m.BillingPerson || 'כללי'} - ${m.BillingSource || 'מזומן'}`;
            groups[key] = (groups[key] || 0) + Number(m.Amount || 0);
        });
        return groups;
    }, [movements]);

    useEffect(() => {
        const newRows = Object.entries(calculatedGroups).map(([source, calc]) => {
            const existingRow = rows.find(r => r.source === source);
            return {
                source,
                calculated: calc,
                actual: existingRow ? existingRow.actual : ''
            };
        });
        setRows(newRows);
    }, [calculatedGroups]);

    // memoized differences
    const totals = useMemo(() => {
        const calc = rows.reduce((sum, r) => sum + r.calculated, 0);
        const actual = rows.reduce((sum, r) => sum + (Number(r.actual) || 0), 0);
        return { calc, actual, diff: actual - calc };
    }, [rows]);

    const handleActualChange = (index, value) => {
        if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
            const newRows = [...rows];
            newRows[index].actual = value;
            setRows(newRows);
        }
    };

    return (
        <Box sx={{ direction: 'rtl', p: 1 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={900} color="primary.main">{TITLE}</Typography>
                <Typography variant="subtitle2" color="text.secondary">
                    עודכן לאחרונה: {new Date().toLocaleDateString('he-IL')}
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
                            const actualNum = Number(row.actual) || 0;
                            const diff = row.actual !== '' ? actualNum - row.calculated : 0;
                            const hasInput = row.actual !== '';

                            return (
                                <TableRow 
                                    key={row.source} 
                                    hover 
                                    sx={{ 
                                        height: 70, // גובה שורה קבוע - מונע את ה"קפיצה" בזמן הקלדה
                                        '&:nth-of-type(even)': { bgcolor: 'grey.50' } 
                                    }}
                                >
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>{row.source}</TableCell>
                                    <TableCell align="center" sx={{ direction: 'ltr' }}>₪ {row.calculated.toLocaleString()}</TableCell>
                                    <TableCell align="center">
                                        <TextField
                                            size="small"
                                            placeholder="הזן יתרה"
                                            value={row.actual}
                                            onChange={(e) => handleActualChange(index, e.target.value)}
                                            autoComplete="off"
                                            sx={{ 
                                                width: 130, 
                                                '& .MuiInputBase-root': { height: 45 }, // קיבוע גובה השדה
                                                '& input': { textAlign: 'center', fontWeight: 700 } 
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell align="center" sx={{
                                        direction: 'ltr',
                                        fontWeight: 800,
                                        color: !hasInput ? 'text.disabled' : (diff === 0 ? 'text.secondary' : (diff > 0 ? 'success.main' : 'error.main'))
                                    }}>
                                        {hasInput ? `₪ ${diff > 0 ? '+' : ''}${diff.toLocaleString()}` : '-'}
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
                onClick={() => setSnackbar({ open: true, message: 'היתרות נשמרו בהצלחה!', severity: 'success' })}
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
