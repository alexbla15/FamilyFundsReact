import {
    Typography,
    Paper,
    Grid,
} from '@mui/material';

const title = 'סיכום חודשי';
const titleIncome = 'הכנסות';
const titleOutcome = 'הוצאות';
const titleNet = 'נטו';

const incomeBg = '#e3fcec';
const outcomeBg = '#ffeaea';
const netBg = '#e3f9ff';
const cardStyle = { p: 2, borderRadius: 3, textAlign: 'center', direction: 'rtl' };

function MonthlyCard({ title, amount, bgcolor }) {
    // Format: always show minus sign before the number for negatives
    const formatted = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
    const cardStyleWithBg = { ...cardStyle, bgcolor: bgcolor };
    const color = amount >= 0 ? 'success.main' : 'error.main';
    
    return (
        <Paper sx={cardStyleWithBg}>
            <Typography variant="subtitle1">{title}</Typography>
            <Typography variant="h6" color={color} sx={{
                fontWeight: 800,
                direction: 'ltr'
            }}>
                {formatted} ₪
            </Typography>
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
                <MonthlyCard title={titleNet} amount={net} bgcolor={netBg} />
                <MonthlyCard title={titleOutcome} amount={outcome} bgcolor={outcomeBg} />
                <MonthlyCard title={titleIncome} amount={income} bgcolor={incomeBg} />
            </Grid>
        </Paper>
    );
}

export default MonthlySummary;