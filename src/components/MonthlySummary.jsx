import {
    Typography,
    Paper, Grow,
    Grid, alpha
} from '@mui/material';

const TITLE = 'סיכום חודשי';

function MonthlyCard({ title, amount, type }) {
    // Format: always show minus sign before the number for negatives
    const formatted = new Intl.NumberFormat('he-IL', {
        style: 'currency',
        currency: 'ILS',
        minimumFractionDigits: 2,
    }).format(amount);

    const colorMap = {
        income: 'success',
        outcome: 'error',
        net: amount >= 0 ? 'info' : 'warning',
        other: 'secondary',
    };

    const colorPath = colorMap[type];

    return (
        <Paper elevation={0} sx={{ 
                p: 2, 
                borderRadius: 3, 
                textAlign: 'center', 
                bgcolor: (theme) => alpha(theme.palette[colorPath].main, 0.08),
                border: (theme) => `1px solid ${alpha(theme.palette[colorPath].main, 0.2)}`,
                boxSizing: 'border-box',
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
        boxShadow: 4,
        transform: 'translateY(-4px)' 
    }
            }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600} gutterBottom>{title}</Typography>
            <Typography variant="h5" 
                sx={{ 
                    fontWeight: 800, 
                    color: `${colorPath}.main`,
                    whiteSpace: 'nowrap'
                }}>
                {formatted}
            </Typography>
        </Paper>
    );
}

function MonthlySummary({ income, outcome, net, totalCalculated }) {
    const summaryData = [
        { label: 'הכנסות', value: income, type: 'income' },
        { label: 'הוצאות', value: outcome, type: 'outcome' },
        { label: 'נטו', value: net, type: 'net' },
        { label: 'סה"כ מחושב', value: totalCalculated, type: 'other' },
    ];

    const hasData = income !== 0 || outcome !== 0 || net !== 0 || totalCalculated !== 0;

    return (
        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, mb: 2, direction: 'rtl', height: '100%', width: '100%', boxSizing: 'border-box' }}>
            <Typography variant="h5" fontWeight={800} align="center" sx={{ mb: 4, color: 'text.primary' }}>
                {TITLE}
            </Typography>
            <Grid container spacing={2} justifyContent="center">
                {summaryData.map((item, index) => (
                    <Grid item xs={12} sm={6} md={3} key={item.label}>
                        <Grow in={hasData} timeout={(index + 1) * 500}>
                            <div style={{ width: '100%' }}>
                        <MonthlyCard 
                            title={item.label} 
                            amount={item.value} 
                            type={item.type} 
                        /></div>
                        </Grow>
                    </Grid>
                ))}
            </Grid>
        </Paper>
    );
}

export default MonthlySummary;