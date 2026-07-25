import React, { useMemo, useState } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Stack, FormControlLabel, Checkbox
} from '@mui/material';
import { blue, orange, purple, grey, amber, red } from '@mui/material/colors';
import { LineChart, Line, CartesianGrid, ResponsiveContainer } from 'recharts';
import { MoneyToolTip, MoneyXAxis, MoneyYAxis, CustomLegend, useColorPalette, ExcelExportButton } from '../components';

// COLOR PALLETE FOR EACH FAMILY MEMBER
const PERSON_CONFIG = {
    'אלכס': { color: 'info.dark', bg: blue[50], plot: 'blue' },
    'רוית': { color: 'secondary.dark', bg: purple[50], plot: 'purple' },
    'כפיר': { color: 'warning.dark', bg: orange[50], plot: 'orange' }
};

const MONTH_NAMES = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

const title = 'סיכום שנתי';
const monthTitle = 'חודש';
const totalNetTitle = 'סה"כ נטו';
const netTitle = 'נטו';
const incomeTitle = 'הכנסה';
const outcomeTitle = 'הוצאה';
const plotTitle = 'התפלגות נטו חודשי לפי בן משפחה';

const tableHeaderBg = '#263238';

const headerCellStyle = { color: 'white', fontWeight: 900, fontSize: '1rem', textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.1)' };
const subHeaderCellStyle = { fontWeight: 900, fontSize: '0.7rem' };
const incomeColor = 'success.light';
const outcomeColor = 'error.light';

const YearlySummary = ({ movements }) => {
    const PERSONS = Object.keys(PERSON_CONFIG);
    const [visiblePlots, setVisiblePlots] = useState({
        ...Object.fromEntries(PERSONS.map(p => [p, true])),
        total: true
    });

    const year = new Date().getFullYear();

    const yearlyData = useMemo(() => {

        return MONTH_NAMES.map((name, index) => {
            const monthMovs = movements.filter(m => {
                const d = new Date(m.Date);

                if (isNaN(d.getTime())) {
                    alert('ERROR!')
                    return false;
                }

                return d.getMonth() === index && d.getFullYear() === year;
            });

            const data = { name };
            PERSONS.forEach(p => {
                data[`${p}_income`] = monthMovs.filter(m => m.BillingPerson === p && m.AmountILS > 0).reduce((s, m) => s + m.AmountILS, 0);
                data[`${p}_outcome`] = monthMovs.filter(m => m.BillingPerson === p && m.AmountILS < 0).reduce((s, m) => s + Math.abs(m.AmountILS), 0);
                data[`${p}_net`] = data[`${p}_income`] - data[`${p}_outcome`];
            });

            data.total_net = PERSONS.reduce((acc, p) => acc + data[`${p}_net`], 0);
            return data;
        });
    }, [movements, PERSONS]);

    const getColor = useColorPalette();

    const handleTogglePlot = (plotName) => {
        setVisiblePlots(prev => ({
            ...prev,
            [plotName]: !prev[plotName]
        }));
    };

    return (
        <Box sx={{ direction: 'rtl', width: '100%' }}>
            {/* Header & Buttons */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" fontWeight={900}>{title} - {year}</Typography>
                <ExcelExportButton data={yearlyData} title={`Yearly_Summary_${year}`} />
            </Stack>

            {/* Yearly Table */}
            <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 4, mb: 6 }}>
                <Table size="small">
                    <YearlySummaryTableHeader />
                    <TableBody>
                        {yearlyData.map((row, idx) => {
                            const rowBg = idx % 2 === 0 ? 'white' : grey[100];

                            return (
                                <TableRow key={row.name} sx={{ bgcolor: rowBg }}>
                                    {/* MONTH */}
                                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>{row.name}</TableCell>
                                    {PERSONS.map(p => (
                                        <React.Fragment key={p}>
                                            <TableCell align="center" sx={{ color: incomeColor }}>{row[`${p}_income`].toLocaleString()}</TableCell>
                                            <TableCell align="center" sx={{ color: outcomeColor }}>{row[`${p}_outcome`].toLocaleString()}</TableCell>
                                            <TableCell align="center" sx={{ direction: 'ltr', fontWeight: 'bold', bgcolor: PERSON_CONFIG[p].bg }}>
                                                {row[`${p}_net`].toLocaleString()}
                                            </TableCell>
                                        </React.Fragment>
                                    ))}
                                    <TableCell align="center" sx={{ direction: 'ltr', fontWeight: 900, bgcolor: amber[100] }}>
                                        {row.total_net.toLocaleString()} ₪
                                    </TableCell>
                                </TableRow>
                            )
                        }
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Full Width Graphs */}
            <Paper sx={{ p: 4, borderRadius: 4, elevation: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={3}>
                    <Typography variant="h6" fontWeight={800} align="right">{plotTitle}</Typography>
                    <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        {PERSONS.map(p => (
                            <FormControlLabel
                                key={p}
                                control={
                                    <Checkbox
                                        checked={visiblePlots[p]}
                                        onChange={() => handleTogglePlot(p)}
                                        sx={{
                                            color: getColor(PERSONS.indexOf(p)),
                                            '&.Mui-checked': {
                                                color: getColor(PERSONS.indexOf(p))
                                            }
                                        }}
                                    />
                                }
                                label={p}
                            />
                        ))}
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={visiblePlots.total}
                                    onChange={() => handleTogglePlot('total')}
                                    sx={{
                                        color: red[500],
                                        '&.Mui-checked': {
                                            color: red[500]
                                        }
                                    }}
                                />
                            }
                            label="סה״כ"
                        />
                    </Stack>
                </Stack>
                <Box sx={{ height: 400 }}>
                    <ResponsiveContainer >
                        <LineChart data={yearlyData} margin={{ top: 10, right: 20, left: 20, bottom: 40 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <MoneyXAxis dataKey="name"/>
                            <MoneyYAxis />
                            <MoneyToolTip />
                            {PERSONS.map(p => {
                                if (!visiblePlots[p]) return null;
                                const index = PERSONS.indexOf(p);

                                return (
                                <Line
                                    key={p}
                                    type="monotone"
                                    dataKey={`${p}_net`}
                                    name={p}
                                    stroke={getColor(index)}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            );
                        })}
                        {visiblePlots.total && (
                            <Line
                                type="monotone"
                                dataKey="total_net"
                                name="סה״כ"
                                stroke={red[500]}
                                strokeWidth={3}
                                dot={{ r: 5 }}
                                activeDot={{ r: 7 }}
                            />
                        )}
                        </LineChart>
                    </ResponsiveContainer>
                </Box>
            </Paper>
        </Box>
    );
};

function YearlySummaryTableHeader() {
    const PERSONS = Object.keys(PERSON_CONFIG);

    return (<TableHead sx={{ bgcolor: tableHeaderBg }}>
        <TableRow>
            <TableCell align="right" sx={headerCellStyle}>{monthTitle}</TableCell>
            {PERSONS.map(p => (
                <TableCell key={p} align="center" colSpan={3} sx={{ ...headerCellStyle, color: PERSON_CONFIG[p].bg }}>
                    {p}
                </TableCell>
            ))}
            <TableCell align="center" sx={{ ...headerCellStyle, color: amber[100] }}>{totalNetTitle}</TableCell>
        </TableRow>
        <TableRow sx={{ bgcolor: '#37474f' }}>
            <TableCell />
            {PERSONS.map(p => (
                <React.Fragment key={p}>
                    <TableCell align="center" sx={{ ...subHeaderCellStyle, color: incomeColor, borderRight: '1px solid rgba(255,255,255,0.1)' }}>{incomeTitle}</TableCell>
                    <TableCell align="center" sx={{ ...subHeaderCellStyle, color: outcomeColor }}>{outcomeTitle}</TableCell>
                    <TableCell align="center" sx={{ ...subHeaderCellStyle, backgroundColor: PERSON_CONFIG[p].color, color: PERSON_CONFIG[p].bg }}>{netTitle}</TableCell>
                </React.Fragment>
            ))}
            <TableCell />
        </TableRow>
    </TableHead>);
}

export default YearlySummary;
