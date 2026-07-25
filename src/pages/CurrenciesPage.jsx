import { useState, useEffect, useMemo } from 'react';
import {
    Box, Button, Paper, Typography, Grid, Alert, Snackbar, Table,
    TableBody, TableCell, TableContainer, TableHead, TableRow,
    TextField, IconButton, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    CurrencyExchange as CurrencyExchangeIcon
} from '@mui/icons-material';

const TITLE = 'ניהול שערי חליפין';

function CurrenciesPage() {
    const [currencies, setCurrencies] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [openDialog, setOpenDialog] = useState(false);
    const [editingCurrency, setEditingCurrency] = useState(null);
    const [formData, setFormData] = useState({ Currency: '', Rate: '' });

    // Fetch currencies on mount
    useEffect(() => {
        fetchCurrencies();
    }, []);

    const fetchCurrencies = async () => {
        try {
            const response = await fetch('http://localhost:5000/rates');
            const data = await response.json();
            setCurrencies(data);
        } catch (err) {
            setSnackbar({ open: true, message: 'שגיאה בהפקת שערים', severity: 'error' });
        }
    };

    const handleOpenDialog = (currency = null) => {
        if (currency) {
            setEditingCurrency(currency);
            setFormData({ Currency: currency.Currency, Rate: currency.Rate });
        } else {
            setEditingCurrency(null);
            setFormData({ Currency: '', Rate: '' });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingCurrency(null);
        setFormData({ Currency: '', Rate: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.Currency || !formData.Rate) {
            setSnackbar({ open: true, message: 'חובה למלא את כל השדות', severity: 'error' });
            return;
        }

        try {
            const rate = parseFloat(formData.Rate);
            if (isNaN(rate) || rate <= 0) {
                setSnackbar({ open: true, message: 'השער חייב להיות מספר חיובי', severity: 'error' });
                return;
            }

            if (editingCurrency) {
                // Update existing currency
                const response = await fetch(`http://localhost:5000/rates/${editingCurrency.Currency}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ Rate: rate })
                });

                if (!response.ok) throw new Error('Failed to update');

                setSnackbar({ open: true, message: `שער ${formData.Currency} עודכן בהצלחה`, severity: 'success' });
            } else {
                // Add new currency
                const response = await fetch('http://localhost:5000/rates', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ Currency: formData.Currency, Rate: rate })
                });

                if (!response.ok) throw new Error('Failed to add');

                setSnackbar({ open: true, message: `המטבע ${formData.Currency} נוסף בהצלחה`, severity: 'success' });
            }

            await fetchCurrencies();
            handleCloseDialog();
        } catch (err) {
            setSnackbar({ open: true, message: 'שגיאה בשמירת המטבע', severity: 'error' });
        }
    };

    const handleDelete = async (currency) => {
        if (!window.confirm(`האם אתה בטוח שברצונך למחוק את ${currency}?`)) return;

        try {
            const response = await fetch(`http://localhost:5000/rates/${currency}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Failed to delete');

            setSnackbar({ open: true, message: `המטבע ${currency} נמחק בהצלחה`, severity: 'success' });
            await fetchCurrencies();
        } catch (err) {
            setSnackbar({ open: true, message: 'שגיאה במחיקת המטבע', severity: 'error' });
        }
    };

    return (
        <Box sx={{ direction: 'rtl', p: 3 }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CurrencyExchangeIcon /> {TITLE}
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                        sx={{ fontWeight: 700 }}
                    >
                        הוסף מטבע
                    </Button>
                </Box>

                {currencies.length > 0 ? (
                    <TableContainer sx={{ mt: 2 }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f5f6fa' }}>
                                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                                        מטבע
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                                        שער
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                                        פעולות
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {currencies.map((currency, index) => (
                                    <TableRow
                                        key={currency.Currency}
                                        sx={{ bgcolor: index % 2 === 0 ? 'white' : '#f5f6fa' }}
                                        hover
                                    >
                                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                                            {currency.Currency}
                                        </TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 600 }}>
                                            {typeof currency.Rate === 'number'
                                                ? currency.Rate.toFixed(2)
                                                : parseFloat(currency.Rate).toFixed(2)
                                            }
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => handleOpenDialog(currency)}
                                                title="עריכה"
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleDelete(currency.Currency)}
                                                title="מחיקה"
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        אין מטבעות מוגדרים כרגע
                    </Alert>
                )}
            </Paper>

            {/* Add/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ direction: 'rtl', textAlign: 'right', fontWeight: 700 }}>
                    {editingCurrency ? `עדכן שער: ${editingCurrency.Currency}` : 'הוסף מטבע חדש'}
                </DialogTitle>
                <DialogContent sx={{ direction: 'rtl', pt: 3, pb: 2, px: 3 }}>
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {!editingCurrency && (
                            <TextField
                                label="קוד המטבע"
                                placeholder="לדוגמה: USD, EUR, GBP"
                                value={formData.Currency}
                                onChange={(e) => setFormData({ ...formData, Currency: e.target.value.toUpperCase() })}
                                fullWidth
                                disabled={editingCurrency}
                                variant="outlined"
                                margin="normal"
                                sx={{
                                    direction: 'rtl',
                                    '& .MuiOutlinedInput-root': { direction: 'rtl' },
                                    '& .MuiOutlinedInput-input': { 
                                        textAlign: 'right',
                                        '&::placeholder': {
                                            opacity: 0.7,
                                            paddingRight: '16px'
                                        }
                                    },
                                    '& .MuiInputLabel-root': {
                                        right: '14px',
                                        left: 'auto',
                                        transformOrigin: 'right top',
                                        textAlign: 'right'
                                    },
                                    '& .MuiInputLabel-root.Mui-focused': {
                                        right: '14px'
                                    },
                                    '& .MuiInputLabel-shrink': {
                                        right: '14px',
                                        transform: 'translate(0, -9px) scale(0.75)',
                                        backgroundColor: 'white',
                                        padding: '0 6px'
                                    },
                                    '& .MuiNotchedOutline-root legend': {
                                        width: 0
                                    }
                                }}
                            />
                        )}
                        <TextField
                            label="שער חליפין"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.Rate}
                            onChange={(e) => setFormData({ ...formData, Rate: e.target.value })}
                            fullWidth
                            variant="outlined"
                            margin="normal"
                            sx={{
                                direction: 'rtl',
                                '& .MuiOutlinedInput-root': { direction: 'rtl' },
                                '& .MuiOutlinedInput-input': { 
                                    textAlign: 'right',
                                    '&::placeholder': {
                                        opacity: 0.7,
                                        paddingRight: '16px'
                                    }
                                },
                                '& .MuiInputLabel-root': {
                                    right: '14px',
                                    left: 'auto',
                                    transformOrigin: 'right top',
                                    textAlign: 'right'
                                },
                                '& .MuiInputLabel-root.Mui-focused': {
                                    right: '14px'
                                },
                                '& .MuiInputLabel-shrink': {
                                    right: '14px',
                                    transform: 'translate(0, -9px) scale(0.75)',
                                    backgroundColor: 'white',
                                    padding: '0 6px'
                                },
                                '& .MuiNotchedOutline-root legend': {
                                    width: 0
                                }
                            }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog} color="inherit">
                        ביטול
                    </Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary">
                        {editingCurrency ? 'עדכן' : 'הוסף'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{
                        width: '100%',
                        direction: 'rtl',
                        '& .MuiAlert-action': { mr: 'auto', ml: -1 }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}

export default CurrenciesPage;
