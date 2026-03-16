import {
    Typography,
    Box,
    Paper,
    Grid,
    Chip
} from '@mui/material';

const title = 'סיכומי קטגוריות';
const incomeTitle = 'הכנסות';
const outcomeTitle = 'הוצאות';

// Grid breakpoint for category summaries on extra small screens (mobile)
const gridXs = 12;
// Grid breakpoint for category summaries on small screens
const gridSm = 6;
// Grid breakpoint for category summaries on medium and larger screens
const gridMd = 4;
// Grid gap between category summary cards
const gridGap = 2;

const cardStyle = { p: 3, borderRadius: 3, mb: 4 };
const gridStyle = {direction: 'rtl', display: 'flex', justifyContent: 'space-around'};

function ChipLabel(net) {
    return (net >= 0 ? incomeTitle : outcomeTitle) + `: ₪${Math.abs(net).toFixed(2)}`;
}

function ChipColor(net) {
    return net >= 0 ? 'success' : 'error';
}

/// Component to display a summary card for a specific category, showing the category name and a chip indicating the net amount (income or outcome) for that category
function CategorySummaryCard({ category }) {
    let chipLabel = ChipLabel(category.net);
    let chipColor = ChipColor(category.net);

    return (
        <Grid item xs={gridXs} sm={gridSm} md={gridMd} key={category.category} sx={{ display: 'flex' }}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#f8f9fa' }}>
                <Typography variant="subtitle2" fontWeight={600}>{category.category}</Typography>
                <Chip label={chipLabel} color={chipColor} />
            </Paper>
        </Grid>
    );
}

/// Component to display summaries of financial movements by category for the current month
/// @param {Object} props - Component props
/// @param {Array} props.categorySummaries - Array of category summary objects, each containing category name, income, outcome, and net amount
function CategorySummaries({ categorySummaries }) {
    return (
        <Paper elevation={2} sx={cardStyle}>
            <Typography variant="h5" fontWeight={600} gutterBottom align="center">
                {title}
            </Typography>
            <Grid container spacing={gridGap} sx={gridStyle}>
                {categorySummaries.map(cat => 
                    <CategorySummaryCard category={cat} />              
                )}
            </Grid>
        </Paper>
    );
}

export default CategorySummaries;