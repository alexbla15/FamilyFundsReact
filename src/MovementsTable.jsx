import { useState } from 'react';
import {
    Typography,
    Paper,
    Button,
    InputBase,
    TablePagination,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel
} from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const initialOrderBy = 'date';
const initialOrder = 'asc';
const title = 'תנועות החודש';

const cardStyle = { p: 3, borderRadius: 3 };
const headerStyle = { fontWeight: 700, verticalAlign: 'top', textAlign: 'center' };

const COLUMN_CONFIG = {
    comments: { label: 'הערות' },
    person: { label: 'אדם' },
    payment: { label: 'אמצעי תשלום' },
    currency: { label: 'מטבע' },
    amount: { label: 'סכום', isNumeric: true },
    category: { label: 'קטגוריה' },
    description: { label: 'תיאור' },
    date: { label: 'תאריך' },
};

const COLUMNS = Object.keys(COLUMN_CONFIG);

// Function to filter movements based on multiple criteria
function FilterMovements(movements, filters) {
    return movements.filter(m =>
        m.date.includes(filters.date) &&
        m.description.includes(filters.description) &&
        m.category.includes(filters.category) &&
        String(m.amount).includes(filters.amount) &&
        (m.comments || '').includes(filters.comments) &&
        (m.currency || '').includes(filters.currency) &&
        (m.person || '').includes(filters.person) &&
        (m.payment || '').includes(filters.payment)
    );
}

// Function to sort movements based on a specified column and order
function SortMovements(movements, orderBy, order) {
    return movements.sort((a, b) => {
        let aVal = a[orderBy];
        let bVal = b[orderBy];
        if (orderBy === 'amount') {
            aVal = Number(aVal);
            bVal = Number(bVal);
        }
        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
}

function TableHeaderCell({ column, orderBy, order, onSort, filterValue, onFilterChange }) {
    const columnLabels = {
        date: 'תאריך',
        description: 'תיאור',
        category: 'קטגוריה',
        amount: 'סכום',
        comments: 'הערות',
        currency: 'מטבע',
        person: 'אדם',
        payment: 'אמצעי תשלום'
    };

    return (
        <TableCell align="center" sx={headerStyle}>
            <TableSortLabel
                active={orderBy === column}
                direction={orderBy === column ? order : 'asc'}
                onClick={() => onSort(column)}
            >
                {columnLabels[column]}
            </TableSortLabel>
            <InputBase
                placeholder="סנן..."
                value={filterValue}
                onChange={e => onFilterChange(column, e.target.value)}
                sx={{ width: '100%', fontSize: 14, mt: 1, bgcolor: '#f5f6fa', borderRadius: 1, px: 1 }}
            />
        </TableCell>
    );
}

function MovementsTable({ thisMonthMovements }) {
    const [orderBy, setOrderBy] = useState(initialOrderBy);
    const [order, setOrder] = useState(initialOrder);
    const [filters, setFilters] = useState({ date: '', description: '', category: '', amount: '', comments: '', currency: '', person: '', payment: '' });
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const handleSort = (column) => {
        if (orderBy === column) {
            setOrder(order === 'asc' ? 'desc' : 'asc');
        } else {
            setOrderBy(column);
            setOrder('asc');
        }
    };

    const handleFilterChange = (column, value) => {
        setFilters({ ...filters, [column]: value });
    };

    // IMPORTANT - MUST BE IMPLEMENTED!
    const handleEdit = (id) => {
        alert('עריכת שורה: ' + id);
    };

    // IMPORTANT - MUST BE IMPLEMENTED!
    const handleDelete = (id) => {
        alert('מחיקת שורה: ' + id);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    let filtered = FilterMovements(thisMonthMovements, filters);
    let filteredAndSorted = SortMovements(filtered, orderBy, order);

    // Pagination
    const paginated = filteredAndSorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
        <Paper elevation={1} sx={cardStyle}>
            <Typography variant="h5" fontWeight={600} gutterBottom align="center">
                {title}
            </Typography>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow sx={{ direction: 'rtl' }}>
                            <TableCell align="center" sx={headerStyle}>עריכה</TableCell>
                            <TableCell align="center" sx={headerStyle}>מחיקה</TableCell>
                            {COLUMNS.map((col) => (
                                <TableHeaderCell
                                    key={col}
                                    column={col}
                                    orderBy={orderBy}
                                    order={order}
                                    onSort={handleSort}
                                    filterValue={filters[col]}
                                    onFilterChange={handleFilterChange}
                                />
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginated.map((m, idx) => (
                            <TableRow key={m.id} sx={{ bgcolor: idx % 2 === 0 ? '#f5f6fa' : '#e0f9ff' }}>
                                <TableCell align="center">
                                    <Button size="small" onClick={() => alert(m.id)}><EditIcon /></Button>
                                </TableCell>
                                <TableCell align="center">
                                    <Button size="small" color="error" onClick={() => alert(m.id)}><DeleteIcon /></Button>
                                </TableCell>
                                {COLUMNS.map(col => (
                                    <TableCell key={col} align="center" sx={col === 'amount' ? { 
                                        color: m.amount > 0 ? 'success.main' : 'error.main', 
                                        fontWeight: 600 
                                    } : {}}>
                                        {col === 'amount' ? `${m.amount > 0 ? '+' : ''}${m.amount}` : m[col]}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                sx={{ mt: 2, direction: 'rtl', 
                    justifySelf: 'right',
                }}
                component="div"
                count={filtered.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="שורות לעמוד: "
                labelDisplayedRows={({ from, to, count }) => 
        `${from}-${to} מתוך ${count !== -1 ? count : `יותר מ-${to}`}`}
            />
        </Paper>
    );
}

export default MovementsTable;