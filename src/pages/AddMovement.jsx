import { useState } from 'react';
import {
    Box,
    Button,
    Paper,
    Typography,
    Grid
} from '@mui/material';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import CategoryIcon from '@mui/icons-material/Category';
import PaymentsIcon from '@mui/icons-material/Payments';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PersonIcon from '@mui/icons-material/Person';
import BaseFormField from '../components/BaseFormField'

const title = 'הוספת תנועה חדשה';

const initialFormState = {
    Date: new Date().toISOString().split('T')[0], // default to today
    Description: '',
    Category: '',
    Amount: '',
    Currency: '₪',
    BillingSource: '',
    BillingPerson: '',
    Comments: ''
};

const fieldHeight = '56px';

function WrapFormField({ children, md = 4, sm = 6, xs = 12 }) {
    return (
        <Grid item xs={xs} sm={sm} md={md}>
            {children}
        </Grid>
    );
}

function AddMovement({ movements, onAdd }) {
    const [formData, setFormData] = useState(initialFormState);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const comments = Array.from(new Set(movements.map(m => m.Comments).filter(Boolean)));
    const descriptions = Array.from(new Set(movements.map(m => m.Description).filter(Boolean)));
    const categories = Array.from(new Set(movements.map(m => m.Category).filter(Boolean)));
    const sources = Array.from(new Set(movements.map(m => m.BillingSource).filter(Boolean)));
    const persons = Array.from(new Set(movements.map(m => m.BillingPerson).filter(Boolean)));
    const currencies =  Array.from(new Set(movements.map(m => m.Currency).filter(Boolean)));

    const showNotification = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'amount') {
            const regex = /^-?\d*\.?\d*$/;
            if (value !== '' && !regex.test(value))
                return;
        }

        if (name === 'description' && value) {
        // מציאת התנועה האחרונה עם התיאור הזה
        const lastMov = [...movements]
            .reverse() // הופכים כדי למצוא את הכי חדש
            .find(m => m.Description === value);

        if (lastMov) {
                setFormData(prev => ({
                    ...prev,
                    Description: value,
                    Category: lastMov.Category || prev.category,
                    BillingSource: lastMov.BillingSource || prev.BillingSource,
                    BillingPerson: lastMov.BillingPerson || prev.BillingPerson,
                    Currency: lastMov.Currency || prev.Currency,
                    Amount: lastMov.Amount || prev.Amount,
                    Comments: lastMov.Comments || prev.Comments
                }));
                return; // stop here, since the state is updated
            }
        }

        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.Amount || !formData.Description) {
            showNotification('חובה למלא סכום ותיאור!', 'error'); 
            return;
        }

        try {
            onAdd({ ...formData, id: Date.now(), amount: parseFloat(formData.amount) });
            setFormData(initialFormState);
            showNotification('התנועה נוספה בהצלחה!', 'success'); 
        } catch (err) {
            showNotification('שגיאה בשמירת הנתונים', 'error'); 
        }
    };

    return (
        <>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 4, direction: 'rtl' }}>
                <Typography variant="h6" fontWeight={700} gutterBottom align="right">
                    {title}
                </Typography>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Grid container spacing={2}>
                        <WrapFormField><BaseFormField type="date" label="תאריך" value={formData.Date} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<DescriptionIcon fontSize="small" />} label="תיאור" name="description" value={formData.Description} handleChange={handleChange} options={descriptions}/></WrapFormField>
                        <WrapFormField><BaseFormField icon={<CategoryIcon fontSize="small" />} label="קטגוריה" name="category" value={formData.Category} handleChange={handleChange} options={categories}/></WrapFormField>
                        <WrapFormField><BaseFormField icon={<PaymentsIcon fontSize="small" />} label="סכום" type="text" name="amount" value={formData.Amount} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField label="מטבע" name="currency" value={formData.Currency} handleChange={handleChange} options={currencies} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<PersonIcon fontSize="small" />} label="מי?" name="person" value={formData.BillingPerson} handleChange={handleChange} options={persons} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<CreditCardIcon fontSize="small" />} label="אמצעי" name="payment" value={formData.BillingSource} handleChange={handleChange} options={sources} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<CreditCardIcon fontSize="small" />} label="הערות" name="comments" value={formData.Comments} handleChange={handleChange} options={comments}/></WrapFormField>
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                type="submit"
                                startIcon={<AddIcon sx={{ ml: 1 }} />}
                                sx={{ maxHeight: fieldHeight, fontWeight: 700, borderRadius: 2 }}
                            >
                                הוסף תנועה
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} variant="filled" severity={snackbar.severity} 
                sx={{ 
            width: '100%', 
            direction: 'rtl', 
            fontSize: '1.2rem', 
            fontWeight: 700,
            boxShadow: 6,   
            position: 'relative',
            pl: 6,
            '& .MuiAlert-action': { 
            position: 'absolute',
            top: '50%', // יורד לחצי הגובה
            transform: 'translateY(-50%)',
            left: 8, // make the X in the LEFT side
            right: 'auto',
            padding: 0
        },
            '& .MuiAlert-icon': { fontSize: '1.8rem', ml: 2 } 
        }}>
            {snackbar.message}
                </Alert>
            </Snackbar>

            {/* <MovementsTable selectedMovements={}/> */}
        </>
    );
}

export default AddMovement;