import { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    Paper,
    Typography,
    Grid,
    MenuItem
} from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import CategoryIcon from '@mui/icons-material/Category';
import PaymentsIcon from '@mui/icons-material/Payments';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PersonIcon from '@mui/icons-material/Person';
import CommentIcon from '@mui/icons-material/Comment';
import MovementsTable from './MovementsTable';

const title = 'הוספת תנועה חדשה';
const fieldHeight = '56px';

const initialFormState = {
    date: new Date().toISOString().split('T')[0], // default to today
    description: '',
    category: '',
    amount: '',
    currency: '₪',
    payment: '',
    person: '',
    comments: ''
};

const formFieldSx = {
    direction: 'rtl',
    '& .MuiInputBase-root': {
        minHeight: fieldHeight,
        minWidth: '100px',
    },
    '& label': {
        left: 'auto',
        transformOrigin: 'right',
        transform: "translate(-5px, 16px) scale(1)"
    }, '& legend': {
        textAlign: 'right',
    },
    '& .MuiInputLabel-shrink': {
        transform: "translate(5px, -12px) scale(0.75)",
        right: 20,
    }, '& .MuiInputBase-input': {
        textAlign: "center",
        unicodeBidi: 'plaintext'
    },
    '& .MuiSelect-select': {
        display: 'flex',
        pl: 5
    },
    '& .MuiSelect-icon': {
        right: 'auto',
        left: 5,
    },
    "& input::-webkit-calendar-picker-indicator": {
        cursor: "pointer",
        marginRight: "auto",
        marginLeft: 0,
        filter: "none",
    }
};

const CURRENCIES = ['₪', '$', '€'];
const PAYMENTS = ['מזומן', 'כרטיס אשראי', 'העברה בנקאית', 'ביט'];
const PERSONS = ['אבא', 'אמא', 'ילד'];

function WrapFormField({ children, md = 4, sm = 6, xs = 12 }) {
    return (
        <Grid item xs={xs} sm={sm} md={md}>
            {children}
        </Grid>
    );
}

function BaseFormField({ label, name, value, icon, options, multiline, rows = 1, handleChange, type = "text" }) {
    const isSelect = Boolean(options && options.length > 0);

    return (
        <TextField
            sx={formFieldSx}
            fullWidth
            label={label}
            name={name}
            value={value}
            onChange={handleChange}
            select={isSelect}
            multiline={multiline}
            rows={rows}
            type={type}
            InputLabelProps={type === 'date' ? { shrink: true } : undefined}
            slotProps={{
                input: {
                    startAdornment: icon && (
                        <InputAdornment position="start" sx={{ mt: multiline ? -2 : 0 }}>
                            {icon}
                        </InputAdornment>
                    ),
                },
            }}
            SelectProps={isSelect ? {
                MenuProps: {
                    PaperProps: { sx: { direction: 'rtl' } },
                    MenuListProps: { sx: { textAlign: 'right' } }
                }
            } : undefined}
        >
            {isSelect && options.map(p => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
        </TextField>
    );
}

function AddMovement({ onAdd }) {
    const [formData, setFormData] = useState(initialFormState);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const handleClose = () => setSnackbar(prev => ({ ...prev, open: false }));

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

        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.amount || !formData.description) {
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
                        <WrapFormField><BaseFormField type="date" label="תאריך" value={formData.date} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<DescriptionIcon fontSize="small" />} label="תיאור" name="description" value={formData.description} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<CategoryIcon fontSize="small" />} label="קטגוריה" name="category" value={formData.category} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<PaymentsIcon fontSize="small" />} label="סכום" type="text" name="amount" value={formData.amount} handleChange={handleChange} /></WrapFormField>
                        <WrapFormField><BaseFormField label="מטבע" name="currency" value={formData.currency} handleChange={handleChange} options={CURRENCIES} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<CreditCardIcon fontSize="small" />} label="אמצעי" name="payment" value={formData.payment} handleChange={handleChange} options={PAYMENTS} /></WrapFormField>
                        <WrapFormField><BaseFormField icon={<PersonIcon fontSize="small" />} label="מי?" name="person" value={formData.person} handleChange={handleChange} options={PERSONS} /></WrapFormField>
                        <WrapFormField><BaseFormField label="הערות" name="comments" value={formData.comments} handleChange={handleChange} multiline={true} /></WrapFormField>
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