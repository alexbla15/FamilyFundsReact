import { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TextField, Button, Alert, Snackbar
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

const title = 'סיכום יתרות';
const subTitle = 'עודכן לאחרונה ב-' + new Date().toLocaleDateString();
const tableHeaderStyle = { color: 'white', fontWeight: 700, textAlign: 'center' };

const headers = ['מקור', 'סכום מחושב', 'סכום בפועל', 'הפרש'];

const SummaryPage = ({ movements }) => {
    // calculated grouped data for movements
    const calculatedGroups = useMemo(() => {
        const groups = {};
        movements.forEach(m => {
            const key = `${m.BillingPerson} - ${m.BillingSource}`;
            groups[key] = (groups[key] || 0) + Number(m.Amount);
        });
        return Object.entries(groups).map(([source, calc]) => ({
            source,
            calculated: calc,
            actual: '0'
        }));
    }, [movements]);

    const [rows, setRows] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // update state when data is changed
    useEffect(() => {
        setRows(calculatedGroups);
    }, [calculatedGroups]);

    const handleActualChange = (index, value) => {
        const newRows = [...rows];
        if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
            newRows[index].actual = value;
            setRows(newRows);
        }
    };

    const handleSave = () => {
        setSnackbar({ open: true, message: 'הנתונים נשמרו בהצלחה!', severity: 'success' });
    };

    return (
        <Box sx={{ direction: 'rtl', p: 1 }}>
            <Typography variant="h4" fontWeight={900} mb={3}>{title}</Typography>
            <Typography variant="h6" fontWeight={700} mb={3}>{subTitle}</Typography>
            <TableContainer component={Paper} elevation={4} sx={{ borderRadius: 3 }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'primary.main' }}>
                        <TableRow>
                            {headers.map((header) => {
                                return (<TableCell align="center" sx={tableHeaderStyle}>{header}</TableCell>);
                            })}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {(() => {
                            const totalCalc = rows.reduce((sum, r) => sum + r.calculated, 0);
                            const totalActual = rows.reduce((sum, r) => sum + (Number(r.actual) || 0), 0);
                            const totalDiff = totalActual - totalCalc;

                            return (
                                <TableRow sx={{ bgcolor: 'grey.100' }}>
                                    <TableCell align="center" sx={{ fontWeight: 900 }}>סה"כ כללי</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 900, direction: 'ltr' }}>₪ {totalCalc.toLocaleString()}</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 900, direction: 'ltr' }}>₪ {totalActual.toLocaleString()}</TableCell>
                                    <TableCell align="center" sx={{
                                        direction: 'ltr',
                                        fontWeight: 900,
                                        color: totalDiff === 0 ? 'text.secondary' : (totalDiff > 0 ? 'success.main' : 'error.main')
                                    }}>
                                        ₪ {totalDiff > 0 ? '+' : ''}{totalDiff.toLocaleString()}
                                    </TableCell>
                                </TableRow>
                            );
                        })()}

                        {rows.map((row, index) => {
                            const diff = row.actual !== '' ? Number(row.actual) - row.calculated : 0;
                            const diffTemplate = '₪ ' + (row.actual !== '' ? `${diff > 0 ? '+' : ''}${diff.toLocaleString()}` : '-');
                            return (
                                <TableRow key={row.source}>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>{row.source}</TableCell>
                                    <TableCell align="center" sx={{ direction: 'ltr' }}>₪ {row.calculated.toLocaleString()}</TableCell>
                                    <TableCell align="center">
                                        <TextField
                                            size="small"
                                            value={row.actual}
                                            onChange={(e) => handleActualChange(index, e.target.value)}
                                            sx={{ width: '120px', '& input': { textAlign: 'center' } }}
                                        />
                                    </TableCell>
                                    <TableCell align="center" sx={{
                                        direction: 'ltr',
                                        fontWeight: 900,
                                        color: diff === 0 ? 'text.secondary' : (diff > 0 ? 'success.main' : 'error.main')
                                    }}>
                                        {diffTemplate}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} sx={{
                mt: 3, '& .MuiButton-startIcon': {
                    px: 1,
                    margin: 0
                }
            }}>
                שמור יתרות
            </Button>
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled" sx={{ width: '100%', direction: 'rtl' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SummaryPage;
