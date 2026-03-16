import { useState, useMemo } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, Stack,
    TableHead, TableRow, Grid
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LineChart, Line, CartesianGrid, ResponsiveContainer } from 'recharts';
import BaseFormField from '../components/BaseFormField';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { MoneyToolTip, MoneyXAxis, MoneyYAxis, CustomLegend } from '../components/GraphComponents';

const title = 'ניתוח קטגוריות';

const getCategoryYearlyTrend = (movements, category) => {
    if (!category)
        return [];

    const years = Array.from(new Set(movements.map(m => new Date(m.Date).getFullYear()))).sort();
    let values = years.map(year => {
        const yearMovs = movements.filter(m =>
            m.Category === category && new Date(m.Date).getFullYear() === year
        );
        const income = yearMovs.filter(m => m.Amount > 0).reduce((s, m) => s + m.Amount, 0);
        const outcome = yearMovs.filter(m => m.Amount < 0).reduce((s, m) => s + Math.abs(m.Amount), 0);
        return { year, הכנסה: income, הוצאה: outcome, נטו: income - outcome };
    });

    values = values.filter(row => row.הכנסה !== 0 || row.הוצאה !== 0 || row.נטו !== 0);

    return values;
};


const CategorySummaryPage = ({ movements }) => {
    // 1. list of categories and years available for filtering
    const categories = useMemo(() => Array.from(new Set(movements.map(m => m.Category))), [movements]);
    const years = useMemo(() => Array.from(new Set(movements.map(m => new Date(m.Date).getFullYear()))).sort().reverse(), [movements]);

    // 2. save the state of the filtering
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    // 3. Process data to a table (grouped by description, category)
    const tableData = useMemo(() => {
        const filtered = movements.filter(m =>
            m.Category === selectedCategory &&
            new Date(m.Date).getFullYear() === selectedYear
        );

        const groups = {};
        filtered.forEach(m => {
            groups[m.description] = (groups[m.description] || 0) + Number(m.amount);
        });

        return Object.entries(groups).map(([desc, total]) => ({ desc, total }));
    }, [movements, selectedCategory, selectedYear]);

    // 4. Process data for a graph (multi-year view for a chosen category)
    const graphData = useMemo(() => getCategoryYearlyTrend(movements, selectedCategory), [movements, selectedCategory]);

    const theme = useTheme();

    return (
        <Box sx={{ direction: 'rtl', p: 1 }}>
            <Typography variant="h4" fontWeight={900} mb={4}>{title}</Typography>

            <Stack spacing={4}>
                {/* Filters Section */}
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                    <Stack spacing={4}>
                        <Grid container spacing={3} alignItems="center">
                            <Grid item xs={12} sm={6}>
                                <BaseFormField icon={<CategoryIcon fontSize="small" />} label="בחר קטגוריה" name="category"
                                    handleChange={(e) => setSelectedCategory(e.target.value)} options={categories} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <BaseFormField icon={<CalendarMonthIcon fontSize="small" />} type='date' label="בחר שנה" name="year" value={new Date().getFullYear()}
                                    handleChange={(e) => setSelectedYear(e.target.value)} options={years} />
                            </Grid>
                        </Grid>

                        {/* Table: Grouped by Description */}
                        <TableContainer component={Paper} sx={{ borderRadius: 3, height: '100%', width: '100%', boxSizing: 'border-box' }}>
                            <Typography sx={{ p: 2, fontWeight: 800, bgcolor: 'primary.light', color: 'white' }}>
                                פירוט לפי תיאור ({selectedYear})
                            </Typography>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>תיאור</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700 }}>סה"כ</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tableData.map((row) => (
                                        <TableRow key={row.desc} hover>
                                            <TableCell align="right">{row.desc}</TableCell>
                                            <TableCell align="center" sx={{
                                                fontWeight: 700,
                                                color: row.total >= 0 ? 'success.main' : 'error.main',
                                                direction: 'ltr'
                                            }}>
                                                {row.total.toLocaleString()} ₪
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Stack>
                </Paper>

                {/* Graph: Yearly Trend */}
                <Paper sx={{ p: 4, borderRadius: 4, height: 500, width: '100%', boxSizing: 'border-box' }}>
                    <Typography variant="h6" fontWeight={800} mb={3}>מגמה רב-שנתית: {selectedCategory}</Typography>
                    <ResponsiveContainer width="100%" height="90%">
                        <LineChart data={graphData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <MoneyXAxis dataKey='year'/>
                            <MoneyYAxis/>
                            <MoneyToolTip />
                            <CustomLegend />
                            <Line type="monotone" dataKey="הכנסה" stroke={theme.palette.success.main} strokeWidth={2} dot={{ r: 6 }} />
                            <Line type="monotone" dataKey="הוצאה" stroke={theme.palette.error.main} strokeWidth={2} dot={{ r: 6 }} />
                            <Line type="monotone" dataKey="נטו" stroke={theme.palette.info.main} strokeWidth={4} dot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </Paper>
            </Stack>
        </Box>
    );
};

export default CategorySummaryPage;
