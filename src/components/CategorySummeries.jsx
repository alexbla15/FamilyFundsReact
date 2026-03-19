import { useMemo } from 'react';

import {
    Typography,
    Paper,
    Grid,
    Chip, Grow
} from '@mui/material';

const TITLE = 'סיכומי קטגוריות';
const INCOME_TITLE = 'הכנסות';
const OUTCOME_TITLE = 'הוצאות';

const CARD_CONTAINER_STYLE = { p: 3, borderRadius: 3, mb: 4, direction: 'rtl' };
const ITEM_PAPER_STYLE = {
    p: 2,
    textAlign: 'center',
    bgcolor: 'grey.50',
    borderRadius: 2,
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
    transition: 'transform 0.2s ease-in-out, box-shadow 0.2s',
    '&:hover': {
        boxShadow: 4,
        transform: 'translateY(-4px)' // אפקט הרמה בריחוף
    }
};

/// Component to display a summary card for a specific category, showing the category name and a chip indicating the net amount (income or outcome) for that category
const CategorySummaryCard = ({ category, net }) => {
    const { label, color } = useMemo(() => {
        const isIncome = net >= 0;
        const formattedAmount = Math.abs(net).toLocaleString('he-IL', {
            style: 'currency',
            currency: 'ILS',
        });

        return {
            label: `${isIncome ? INCOME_TITLE : OUTCOME_TITLE}: ${formattedAmount}`,
            color: isIncome ? 'success' : 'error'
        };
    }, [net]);

    return (
        <Paper sx={ITEM_PAPER_STYLE} variant="outlined">
            <Typography variant="subtitle1" fontWeight={700}>
                {category}
            </Typography>
            <Chip
                label={label}
                color={color}
                variant="soft"
                size="small"
                sx={{ fontWeight: 'bold' }}
            />
        </Paper>
    );
}

/// Component to display summaries of financial movements by category for the current month
/// @param {Object} props - Component props
/// @param {Array} props.categorySummaries - Array of category summary objects, each containing category name, income, outcome, and net amount
function CategorySummaries({ categorySummaries }) {
    const sortedSummaries = useMemo(() => {
        return [...categorySummaries].sort((a, b) => a.net - b.net); 
    }, [categorySummaries]);

    return (
        <Paper elevation={3} sx={CARD_CONTAINER_STYLE}>
            <Typography variant="h5" fontWeight={700} gutterBottom align="center" sx={{ mb: 4 }}>
                {TITLE}
            </Typography>
            <Grid container spacing={3}>
                {sortedSummaries.map((cat, index) => (
                    <Grid item xs={12} sm={6} md={4} key={cat.category} sx={{ display: 'flex' }} >
                        <Grow in={true} style={{ transformOrigin: '0 0 0' }} {...({ timeout: (index + 1) * 300 })}>
                            <div style={{ display: 'flex', width: '100%' }}>
                                <CategorySummaryCard category={cat.category} net={cat.net} />
                            </div>
                        </Grow>
                    </Grid>
                ))}
            </Grid>
        </Paper>
    );
}

export default CategorySummaries;