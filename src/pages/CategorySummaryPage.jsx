import React, { useState, useMemo } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, Stack,
    TableHead, TableRow, Grid, Alert, alpha
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LineChart, Line, CartesianGrid, ResponsiveContainer } from 'recharts';
import BaseFormField from '../components/BaseFormField';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { MoneyToolTip, MoneyXAxis, MoneyYAxis, CustomLegend } from '../components/GraphComponents';

const TITLE = 'ניתוח קטגוריות';

// פונקציית עזר לחישוב מגמות רב-שנתיות
const calculateYearlyTrend = (movements, category) => {
    if (!category) return [];

    const years = [...new Set(movements.map(m => new Date(m.Date).getFullYear()))].sort((a, b) => a - b);
    
    return years.map(year => {
        const yearMovs = movements.filter(m =>
            m.Category === category && new Date(m.Date).getFullYear() === year
        );
        const income = yearMovs.filter(m => m.Amount > 0).reduce((s, m) => s + m.Amount, 0);
        const outcome = yearMovs.filter(m => m.Amount < 0).reduce((s, m) => s + m.Amount, 0);
        return { year, הכנסה: income, הוצאה: outcome, נטו: income + outcome };
    }).filter(row => row.הכנסה !== 0 || row.הוצאה !== 0);
};

const CategorySummaryPage = ({ movements = [] }) => {
    const theme = useTheme();
    
    const categories = useMemo(() => [...new Set(movements.map(m => m.Category))].filter(Boolean).sort(), [movements]);
    const years = useMemo(() => [...new Set(movements.map(m => new Date(m.Date).getFullYear()))].sort((a, b) => b - a), [movements]);

    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    // עיבוד נתונים לטבלה כולל חישוב סכום כולל לקטגוריה
    const { tableData, categoryTotal } = useMemo(() => {
        if (!selectedCategory) return { tableData: [], categoryTotal: 0 };
        
        const filtered = movements.filter(m =>
            m.Category === selectedCategory &&
            new Date(m.Date).getFullYear() === Number(selectedYear)
        );

        const groups = {};
        let total = 0;
        filtered.forEach(m => {
            const desc = m.Description || m.description || 'ללא תיאור';
            const amount = Number(m.Amount || m.amount || 0);
            groups[desc] = (groups[desc] || 0) + amount;
            total += amount;
        });

        const data = Object.entries(groups)
            .map(([desc, total]) => ({ desc, total }))
            .sort((a, b) => Math.abs(b.total) - Math.abs(a.total));

        return { tableData: data, categoryTotal: total };
    }, [movements, selectedCategory, selectedYear]);

    const graphData = useMemo(() => calculateYearlyTrend(movements, selectedCategory), [movements, selectedCategory]);

    return (
        <Box sx={{ direction: 'rtl', p: 1 }}>
            <Typography variant="h4" fontWeight={900} mb={4} color="primary.main">
                {TITLE}
            </Typography>

            <Stack spacing={4}>
                <Paper sx={{ p: 3, borderRadius: 3, elevation: 2 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <BaseFormField 
                                icon={<CategoryIcon fontSize="small" />} 
                                label="בחר קטגוריה" 
                                name="category"
                                value={selectedCategory}
                                handleChange={(e) => setSelectedCategory(e.target.value)} 
                                options={categories} 
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <BaseFormField 
                                icon={<CalendarMonthIcon fontSize="small" />} 
                                label="בחר שנה לטבלה" 
                                name="year" 
                                value={selectedYear}
                                handleChange={(e) => setSelectedYear(e.target.value)} 
                                options={years.map(String)} 
                            />
                        </Grid>
                    </Grid>
                </Paper>

                {selectedCategory ? (
                    <>
                        <Paper sx={{ p: 0, borderRadius: 3, overflow: 'hidden' }}>
                            <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
                                <Typography fontWeight={700} variant="h6">
                                    פירוט לפי תיאור: {selectedCategory} ({selectedYear})
                                </Typography>
                            </Box>
                            
                            {tableData.length > 0 ? (
                                <TableContainer sx={{ maxHeight: 400 }}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align="right" sx={{ fontWeight: 800, bgcolor: 'grey.50' }}>תיאור</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 800, bgcolor: 'grey.50' }}>סה"כ</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {/* שורת סיכום קטגוריה בולטת */}
                                            <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                <TableCell align="right" sx={{ fontWeight: 900 }}>סה"כ שנתי לקטגוריה</TableCell>
                                                <TableCell align="center" sx={{ 
                                                    fontWeight: 900, 
                                                    color: categoryTotal >= 0 ? 'success.main' : 'error.main',
                                                    direction: 'ltr' 
                                                }}>
                                                    {categoryTotal.toLocaleString()} ₪
                                                </TableCell>
                                            </TableRow>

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
                            ) : (
                                <Box sx={{ p: 4, textAlign: 'center' }}>
                                    <Alert severity="info">אין נתונים עבור קטגוריית "{selectedCategory}" בשנת {selectedYear}</Alert>
                                </Box>
                            )}
                        </Paper>

                        <Paper sx={{ p: 4, borderRadius: 4, height: 500 }}>
                            <Typography variant="h6" fontWeight={800} mb={3}>
                                מגמה רב-שנתית: {selectedCategory}
                            </Typography>
                            <ResponsiveContainer width="100%" height="90%">
                                <LineChart data={graphData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                    <MoneyXAxis dataKey='year' reversed={false} />
                                    <MoneyYAxis/>
                                    <MoneyToolTip />
                                    <CustomLegend />
                                    <Line 
                                        type="monotone" 
                                        dataKey="נטו" 
                                        stroke={theme.palette.info.main} 
                                        strokeWidth={4} 
                                        dot={{ r: 6 }} 
                                        activeDot={{ r: 10 }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="הכנסה" 
                                        stroke={theme.palette.success.main} 
                                        strokeWidth={2} 
                                        strokeDasharray="5 5"
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="הוצאה" 
                                        stroke={theme.palette.error.main} 
                                        strokeWidth={2} 
                                        strokeDasharray="5 5"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </Paper>
                    </>
                ) : (
                    <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, 0.03), border: '2px dashed', borderColor: 'grey.300' }}>
                        <CategoryIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" fontWeight={600}>
                            אנא בחר קטגוריה מהתפריט למעלה כדי לצפות בניתוח הנתונים
                        </Typography>
                    </Paper>
                )}
            </Stack>
        </Box>
    );
};

export default CategorySummaryPage;
