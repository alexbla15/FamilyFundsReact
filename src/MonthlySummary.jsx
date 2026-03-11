import {
  Typography,
  Paper,
  Grid,
} from '@mui/material';

const title = 'סיכום חודשי';
const titleIncome = 'הכנסות';
const titleOutcome = 'הוצאות';
const titleNet = 'נטו';

function MonthlyCard({ title, amount, bgcolor }) {
    // Format: always show minus sign before the number for negatives
    const formatted = amount < 0 ? `${Math.abs(amount).toFixed(2)}-` : `${amount.toFixed(2)}`;
    return (
        <Paper sx={{ p: 2, bgcolor: bgcolor, textAlign: 'center', direction: 'rtl' }  }>
            <Typography variant="subtitle1">{title}</Typography>
            <Typography variant="h6" color={amount >= 0 ? 'success.main' : 'error.main'}>{formatted} ₪</Typography>
        </Paper>
    );
}

function MonthlySummary({ income, outcome, net }) {
    return (
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Typography variant="h5" fontWeight={600} gutterBottom align="center">
                {title}
            </Typography>
            <Grid container spacing={2} justifyContent="center" alignItems="center">
                <MonthlyCard title={titleIncome} amount={income} bgcolor="#e3fcec" />   
                <MonthlyCard title={titleOutcome} amount={outcome} bgcolor="#ffeaea" />
                <MonthlyCard title={titleNet} amount={net} bgcolor="#e3eaff" />
            </Grid>
        </Paper>
    );
}

export default MonthlySummary;