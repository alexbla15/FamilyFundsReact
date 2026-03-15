import React, { useMemo } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Button, Stack
} from '@mui/material';
import { blue, orange, purple, grey, amber } from '@mui/material/colors';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

import MicrosoftIcon from '@mui/icons-material/GridOn'; // Excel style

import * as XLSX from 'xlsx';

// COLOR PALLETE FOR EACH FAMILY MEMBER
const PERSON_CONFIG = {
    'אבא': { color: 'info.dark', bg: blue[50], plot: 'blue' },
    'אמא': { color: 'secondary.dark', bg: purple[50], plot: 'purple' },
    'ילד': { color: 'warning.dark', bg: orange[50], plot: 'orange' }
};

const MONTH_NAMES = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

const title = 'סיכום שנתי';
const exportToExcelTitle = 'ייצוא ל-Excel';
const monthTitle = 'חודש';
const totalNetTitle = 'סה"כ נטו';
const netTitle = 'נטו';
const incomeTitle = 'הכנה';
const outcomeTitle = 'הוצאה';
const plotTitle = 'התפלגות נטו חודשי לפי בן משפחה';

const tableHeaderBg = '#263238';

const exportButtonStyle = {
    borderRadius: 2, fontWeight: 700, px: 1, boxShadow: 3, mx: 1,
    '& .MuiButton-startIcon': {
        px: 1,
        margin: 0
    }
};

const headerCellStyle = { color: 'white', fontWeight: 900, fontSize: '1rem', textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.1)' };
const subHeaderCellStyle = { fontWeight: 900, fontSize: '0.7rem' };
const incomeColor = 'success.light';
const outcomeColor = 'error.light';

function ExcelExportButton({ data, title }) {
    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Yearly");
        XLSX.writeFile(wb, `${title}.xlsx`);
    };

    return (
        <Button
            variant="contained"
            color="success"
            startIcon={<MicrosoftIcon />}
            onClick={exportToExcel}
            sx={exportButtonStyle}
        >
            {exportToExcelTitle}
        </Button>);
}

const YearlySummary = ({ movements }) => {
    const PERSONS = Object.keys(PERSON_CONFIG);

    const year = new Date().getFullYear();

    const yearlyData = useMemo(() => {

        return MONTH_NAMES.map((name, index) => {
            const monthMovs = movements.filter(m => {
                const d = new Date(m.date);

                if (isNaN(d.getTime())) {
                    alert('ERROR!')
                    return false;
                }

                return d.getMonth() === index && d.getFullYear() === year;
            });

            const data = { name };
            PERSONS.forEach(p => {
                data[`${p}_income`] = monthMovs.filter(m => m.person === p && m.amount > 0).reduce((s, m) => s + m.amount, 0);
                data[`${p}_outcome`] = monthMovs.filter(m => m.person === p && m.amount < 0).reduce((s, m) => s + Math.abs(m.amount), 0);
                data[`${p}_net`] = data[`${p}_income`] - data[`${p}_outcome`];
            });

            data.total_net = PERSONS.reduce((acc, p) => acc + data[`${p}_net`], 0);
            return data;
        });
    }, [movements, PERSONS]);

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
            <Paper sx={{ p: 4, borderRadius: 4, height: 500, elevation: 4 }}>
                <Typography variant="h6" fontWeight={800} mb={3} align="right">{plotTitle}</Typography>
                <ResponsiveContainer >
                    <BarChart data={yearlyData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" reversed={true} />
                        <YAxis orientation="right" tick={{
                            textAnchor: 'start',
                            direction: 'ltr'
                        }}
                            tickFormatter={(value) => {
                                if (value === 0) return '0';
                                return value.toLocaleString();
                            }} />
                        <Tooltip cursor={{ fill: '#f5f5f5' }}
                            contentStyle={{
                                direction: 'rtl',
                                textAlign: 'right',
                                borderRadius: '8px',
                                border: 'none',
                                boxShadow: '0px 4px 12px rgba(0,0,0,0.1)'
                            }}
                            itemStyle={{
                                textAlign: 'right',
                                padding: '2px 0'
                            }}
                            labelStyle={{
                                fontWeight: 'bold',
                                marginBottom: '5px',
                                color: '#333'
                            }}
                            formatter={(value, name) => {
                                const formattedValue = `\u200E${value.toLocaleString()} ₪`
                                return ([formattedValue, name]);
                            }} />
                        <Legend verticalAlign="top" height={36} formatter={(value) => (
                            <span style={{ marginRight: '8px', marginLeft: '20px', color: '#333' }}>
                                {value}
                            </span>
                        )} />
                        {PERSONS.map(p => (
                            <Bar
                                key={p}
                                dataKey={`${p}_net`}
                                name={`נטו ${p}`}
                                fill={PERSON_CONFIG[p].plot}
                                radius={[4, 4, 0, 0]}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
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
