import { useState, useMemo } from 'react';
import {
    Autocomplete, TextField,
    Paper, InputBase, TablePagination, Table,
    TableBody, TableCell, TableContainer, TableHead, TableRow,
    TableSortLabel, IconButton, alpha, Box
} from '@mui/material';
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Check as CheckIcon,
    Close as CloseIcon
} from '@mui/icons-material';

// --- CONFIGURATION AND DESIGN ---
const COLUMN_CONFIG = {
    Date: { label: 'תאריך', width: '12%' },
    Description: { label: 'תיאור', width: '15%' },
    Category: { label: 'קטגוריה', width: '12%' },
    Amount: { label: 'סכום', isNumeric: true, width: '12%' },
    BillingSource: { label: 'אמצעי', width: '12%' },
    BillingPerson: { label: 'מי?', width: '10%' },
    Currency: { label: 'מטבע', width: '8%' },
    Comments: { label: 'הערות', width: '15%' },
};

const COLUMNS = Object.keys(COLUMN_CONFIG);

function MovementsTable({ selectedMovements = [], handleDelete, handleUpdate }) {
    const [orderBy, setOrderBy] = useState('Date');
    const [order, setOrder] = useState('desc');
    const [filters, setFilters] = useState(Object.fromEntries(COLUMNS.map(c => [c, ''])));
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [editRowId, setEditRowId] = useState(null);
    const [editFormData, setEditFormData] = useState({});

    const handleEditStart = (row) => {
        setEditRowId(row.Id);
        setEditFormData({ ...row });
    };

    const handleEditCancel = () => {
        setEditRowId(null);
        setEditFormData({});
    };

    const handleEditSave = async () => {
        await handleUpdate(editFormData);
        setEditRowId(null);
    };

    const handleFieldChange = (col, value) => {
        setEditFormData(prev => ({ ...prev, [col]: value }));
    };

    const processedData = useMemo(() => {
        let filtered = selectedMovements.filter(item =>
            COLUMNS.every(col => String(item[col] || '').toLowerCase().includes(filters[col].toLowerCase()))
        );
        return [...filtered].sort((a, b) => {
            let aVal = a[orderBy], bVal = b[orderBy];
            if (COLUMN_CONFIG[orderBy]?.isNumeric) { aVal = Number(aVal); bVal = Number(bVal); }
            return order === 'asc' ? (aVal < bVal ? -1 : 1) : (aVal > bVal ? -1 : 1);
        });
    }, [selectedMovements, filters, orderBy, order]);

    const paginatedData = processedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
        <Paper elevation={3} sx={{ p: 2, borderRadius: 3, direction: 'rtl', width: '100%', boxSizing: 'border-box' }}>
            <TableContainer sx={{ maxHeight: 500, height: 480, }}>
                <Table stickyHeader size="small" sx={{ tableLayout: 'fixed', width: '100%' }}>
                    <TableHead>
                        <TableRow >
                            {COLUMNS.map((col) => (
                                <TableCell key={col} align="center" sx={{ fontWeight: 700, p: 1, width: COLUMN_CONFIG[col].width, bgcolor: 'white' }}>
                                    <TableSortLabel active={orderBy === col} direction={orderBy === col ? order : 'asc'} onClick={() => {
                                        setOrder(orderBy === col && order === 'asc' ? 'desc' : 'asc');
                                        setOrderBy(col);
                                    }}>
                                        {COLUMN_CONFIG[col].label}
                                    </TableSortLabel>
                                    <InputBase
                                        placeholder="סנן"
                                        value={filters[col]}
                                        onChange={(e) => { setFilters({ ...filters, [col]: e.target.value }); setPage(0); }}
                                        sx={{ fontSize: 11, bgcolor: '#f5f6fa', borderRadius: 1, px: 0.5, width: '100%' }}
                                    />
                                </TableCell>
                            ))}
                            <TableCell align="center" sx={{ fontWeight: 700, width: '4%', bgcolor: 'white' }}>{editRowId ? 'שמור' : 'ערוך'}</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, width: '4%', bgcolor: 'white' }}>{editRowId ? 'בטל' : 'מחק'}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedData.map((row, index) => {

                            const isEditing = editRowId === row.Id;

                            return (
                                <TableRow
                                    key={row.id}
                                    hover
                                    // zebra colors
                                    sx={{ bgcolor: index % 2 === 0 ? 'inherit' : alpha('#f5f6fa', 0.5) }}
                                >
                                    {COLUMNS.map((col) => {
                                        const isAmount = col === 'Amount';
                                        return (
                                            <TableCell key={col} align="center" sx={{ p: 0.5 }}>
                                                {isEditing ? (
                                                    ['Category', 'BillingSource', 'BillingPerson', 'Currency', 'Comments'].includes(col) ? (
                                                        <Autocomplete
                                                            freeSolo
                                                            size="small"
                                                            options={[...new Set(selectedMovements.map(m => m[col]))].filter(Boolean)}
                                                            value={editFormData[col] || ''}
                                                            onChange={(event, newValue) => handleFieldChange(col, newValue)}
                                                            onInputChange={(event, newValue) => handleFieldChange(col, newValue)}
                                                            renderInput={(params) => (
                                                                <TextField
                                                                    {...params}
                                                                    variant="standard"
                                                                    InputProps={{
                                                                        ...params.InputProps,
                                                                        disableUnderline: true
                                                                    }}
                                                                    sx={{
                                                                        width: '90%',
                                                                        bgcolor: 'white',
                                                                        border: '1px solid',
                                                                        borderColor: 'primary.light',
                                                                        borderRadius: 1,
                                                                        px: 1,
                                                                        height: '32px',
                                                                        display: 'flex',
                                                                        justifyContent: 'center',
                                                                        '& input': {
                                                                            fontSize: 13,
                                                                            textAlign: 'center',
                                                                            p: '0 !important'
                                                                        }
                                                                    }}
                                                                />
                                                            )}
                                                            componentsProps={{
                                                                paper: { sx: { direction: 'rtl', textAlign: 'right', fontSize: 13 } }
                                                            }}
                                                        />
                                                    ) : (
                                                        <InputBase
                                                            value={col === 'Date' && editFormData[col]
                                                                ? new Date(editFormData[col]).toISOString().split('T')[0]
                                                                : editFormData[col] || ''
                                                            }
                                                            onChange={(e) => handleFieldChange(col, e.target.value)}
                                                            type={col === 'Date' ? 'date' : (isAmount ? 'number' : 'text')}
                                                            sx={{
                                                                fontSize: 13, bgcolor: 'white', border: '1px solid',
                                                                borderColor: 'primary.light', borderRadius: 1, px: 0.5,
                                                                width: '90%', height: '32px',
                                                                direction: (isAmount || col === 'Date') ? 'ltr' : 'inherit',
                                                                '& input': { textAlign: 'center' }
                                                            }}
                                                        />
                                                    )
                                                ) : (
                                                    <Box sx={{
                                                        fontSize: 13,
                                                        color: isAmount ? (row.Amount >= 0 ? 'success.main' : 'error.main') : 'inherit',
                                                        fontWeight: isAmount ? 700 : 400,
                                                        direction: isAmount ? 'ltr' : 'rtl',
                                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                                    }}>
                                                        {isAmount ?
                                                            (
                                                                (row.Amount > 0 ? '+' : '') + Number(row.Amount).toLocaleString('en-US', {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2
                                                                })
                                                            ) :
                                                            (col === 'Date' ? new Date(row[col]).toLocaleDateString('he-IL') : row[col])}
                                                    </Box>
                                                )}
                                            </TableCell>
                                        );
                                    })}
                                    <TableCell align="center" sx={{ p: 0 }}>
                                        {isEditing ? (
                                            <IconButton size="small" color="success" onClick={handleEditSave}><CheckIcon fontSize="small" /></IconButton>
                                        ) : (
                                            <IconButton size="small" color="primary" onClick={() => handleEditStart(row)}><EditIcon fontSize="small" /></IconButton>
                                        )}
                                    </TableCell>
                                    <TableCell align="center" sx={{ p: 0 }}>
                                        {isEditing ? (
                                            <IconButton size="small" color="default" onClick={handleEditCancel}><CloseIcon fontSize="small" /></IconButton>
                                        ) : (
                                            <IconButton size="small" color="error" onClick={() => handleDelete(row.Id)}><DeleteIcon fontSize="small" /></IconButton>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={processedData.length}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={(_, n) => setPage(n)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                // translating english to hebrew
                labelRowsPerPage="שורות בעמוד:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} מתוך ${count !== -1 ? count : `יותר מ-${to}`}`}
                getItemAriaLabel={(type) => {
                    if (type === 'first') return 'עמוד ראשון';
                    if (type === 'last') return 'עמוד אחרון';
                    if (type === 'next') return 'עמוד הבא';
                    return 'עמוד קודם';
                }}
                showFirstButton
                showLastButton
                slotProps={{
                    actions: {
                        nextButton: { title: 'הבא' },
                        previousButton: { title: 'הקודם' },
                        firstButton: { title: 'ראשון' },
                        lastButton: { title: 'אחרון' },
                    }
                }}
                sx={{
                    mt: 1, width: '100%', direction: 'rtl',
                    '& .MuiTablePagination-toolbar': { display: 'flex', justifyContent: 'center' },
                    '& .MuiTablePagination-spacer': { display: 'none' },
                    // keeping arrows RTL
                    '& .MuiTablePagination-actions': { transform: 'scaleX(-1)', display: 'flex', flexDirection: 'row-reverse' }
                }}
            />
        </Paper>
    );
}

export default MovementsTable;
