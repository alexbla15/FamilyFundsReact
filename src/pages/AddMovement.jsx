import { useState, useEffect, useMemo } from 'react';
import { Box, Button, Paper, Typography, Grid, Alert, Snackbar } from '@mui/material';
import { 
    Add as AddIcon, Description as DescriptionIcon, Category as CategoryIcon, 
    Payments as PaymentsIcon, CreditCard as CreditCardIcon, Person as PersonIcon 
} from '@mui/icons-material';

import {BaseFormField, MovementsTable} from '../components';

const INITIAL_FORM_STATE = {
    Date: new Date().toISOString().split('T')[0],
    Description: '',
    Category: '',
    Subcategory: '',
    Amount: '',
    Currency: '₪',
    BillingSource: '',
    BillingPerson: '',
    Comments: ''
};

function AddMovement({ movements, onAdd, handleDelete, handleUpdate }) {
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [selectedMovements, setSelectedMovements] = useState([]);

    // calculate lists only when data changes
    const options = useMemo(() => {
        const getUniques = (key) => [...new Set(movements.map(m => m[key]).filter(Boolean))];
        return {
            descriptions: getUniques('Description'),
            categories: getUniques('Category'),
            subcategories: getUniques('Subcategory'),
            sources: getUniques('BillingSource'),
            persons: getUniques('BillingPerson'),
            currencies: getUniques('Currency'),
            comments: getUniques('Comments'),
        };
    }, [movements]);

    // Filter subcategories by selected category
    const filteredSubcategories = useMemo(() => {
        if (!formData.Category) return options.subcategories;
        return [...new Set(
            movements
                .filter(m => m.Category === formData.Category)
                .map(m => m.Subcategory)
                .filter(Boolean)
        )];
    }, [formData.Category, movements, options]);

    useEffect(() => {
    if (formData.Description) {
        const filtered = movements.filter(m => m.Description === formData.Description);
        setSelectedMovements([...filtered].sort((a, b) => (b.Id || 0) - (a.Id || 0)));
        }
    }, [movements, formData.Description]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        // validate the amount
        if (name === 'Amount' && value !== '' && !/^-?\d*\.?\d*$/.test(value)) return;

        let newFormData = { ...formData, [name]: value };

        // auto-fill automated logic based on description
        if (name === 'Description') {
            const history = movements.filter(m => m.Description === value);
            setSelectedMovements(history);

            if (history.length > 0) {
                const last = [...history].sort((a, b) => (b.Id || 0) - (a.Id || 0))[0];
                newFormData = {
                    ...newFormData,
                    Category: last.Category || formData.Category,
                    Subcategory: last.Subcategory,
                    BillingSource: last.BillingSource || formData.BillingSource,
                    BillingPerson: last.BillingPerson || formData.BillingPerson,
                    Currency: last.Currency || formData.Currency,
                    Amount: last.Amount || formData.Amount,
                    Comments: last.Comments
                };
            }
        }

        setFormData(newFormData);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.Amount || !formData.Description) {
            setSnackbar({ open: true, message: 'חובה למלא סכום ותיאור!', severity: 'error' });
            return;
        }
        
        
        const maxId = movements.length > 0
                ? Math.max(...movements.map(m => m.Id || 0))
                : 0;
        const nextId = maxId + 1;

        onAdd({ ...formData, Id: nextId });
        setSnackbar({ open: true, message: 'התנועה נוספה בהצלחה!', severity: 'success' });
    };

    return (
        <Box sx={{ direction: 'rtl' }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 4 }}>
                <Typography variant="h5" fontWeight={800} gutterBottom sx={{ mb: 3 }}>
                    הוספת תנועה חדשה
                </Typography>
                
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField type="date" label="תאריך" name="Date" value={formData.Date} handleChange={handleChange} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<DescriptionIcon />} label="תיאור" name="Description" value={formData.Description} handleChange={handleChange} options={options.descriptions} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<CategoryIcon />} label="קטגוריה" name="Category" value={formData.Category} handleChange={handleChange} options={options.categories} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<CategoryIcon />} label="תת-קטגוריה" name="Subcategory" value={formData.Subcategory} handleChange={handleChange} options={filteredSubcategories} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<PaymentsIcon />} label="סכום" name="Amount" value={formData.Amount} handleChange={handleChange} /></Grid>
                        
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<PaymentsIcon />} label="מטבע" name="Currency" value={formData.Currency} handleChange={handleChange} options={options.currencies} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<PersonIcon />} label="מי?" name="BillingPerson" value={formData.BillingPerson} handleChange={handleChange} options={options.persons} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<CreditCardIcon />} label="אמצעי" name="BillingSource" value={formData.BillingSource} handleChange={handleChange} options={options.sources} /></Grid>
                        <Grid item xs={12} sm={6} md={3}><BaseFormField icon={<CreditCardIcon />} label="הערות" name="Comments" value={formData.Comments} handleChange={handleChange} options={options.comments} /></Grid>

                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                                variant="contained"
                                type="submit"
                                size="large"
                                startIcon={<AddIcon sx={{ ml: 1 }} />}
                                sx={{ px: 4, fontWeight: 700, borderRadius: 2, height: 56 }}
                            >
                                שמור תנועה
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar(p => ({ ...p, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={() => setSnackbar(p => ({ ...p, open: false }))} 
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

            {selectedMovements.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom color="primary">
                        תנועות קודמות עם תיאור דומה:
                    </Typography>
                    <MovementsTable handleDelete={handleDelete} selectedMovements={selectedMovements} handleUpdate={handleUpdate}/>
                </Box>
            )}
        </Box>
    );
}

export default AddMovement;
