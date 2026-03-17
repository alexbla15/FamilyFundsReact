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

const initialOrderBy = 'Date';
const initialOrder = 'asc';
const DefaultTitle = 'תנועות החודש';
const filterText = 'סנן...';
const editText = 'עריכה';
const deleteText = 'מחיקה';
const nextText = 'הבא';
const previousText = 'הקודם';
const firstText = 'ראשון';
const lastText = 'אחרון';

const cardStyle = { p: 3, borderRadius: 3 };
const headerStyle = { fontWeight: 700, verticalAlign: 'top', textAlign: 'center' };
const filterInputStyle = { width: '100%', fontSize: 14, mt: 1, bgcolor: '#f5f6fa', borderRadius: 1, px: 1 };
const paginationSx = {
    mt: 2,
    width: '100%',
    direction: 'rtl',
    '& .MuiTablePagination-toolbar': {
        display: 'flex',
        justifyContent: 'center',
        px: 2
    },
    '& .MuiTablePagination-spacer': {
        display: 'none', // this is required in order to properly align the other elements when using justifyContent: 'right'
    },
    '& .MuiTablePagination-displayedRows, & .MuiTablePagination-actions': {
        marginRight: '100px', // add some space between the page info and the pagination buttons to prevent them from being too close together
    },
    '& .MuiTablePagination-actions': {
        transform: 'scaleX(-1)', 
        display: 'flex',
        flexDirection: 'row-reverse', // שומר על סדר הכפתורים הלוגי
    },
};
const rowsPerPageOptions = [5, 10, 20, 25, 50];
const rowsPerPageDefault = 10;
const rowsPerPageLabel = 'שורות לעמוד: ';

const COLUMN_CONFIG = {
    Comments: { label: 'הערות' },
    BillingPerson: { label: 'מי?' },
    BillingSource: { label: 'אמצעי' },
    Currency: { label: 'מטבע' },
    Amount: { label: 'סכום', isNumeric: true },
    Category: { label: 'קטגוריה' },
    Description: { label: 'תיאור' },
    Date: { label: 'תאריך' },
};

const COLUMNS = Object.keys(COLUMN_CONFIG);

// Function to filter movements based on multiple criteria
function FilterMovements(movements, filters) {
    return movements.filter(m =>
        m.Date.includes(filters.Date) &&
        m.Description.includes(filters.Description) &&
        m.Category.includes(filters.Category) &&
        String(m.Amount).includes(filters.Amount) &&
        (m.Comments || '').includes(filters.Comments) &&
        (m.Currency || '').includes(filters.Currency) &&
        (m.BillingPerson || '').includes(filters.BillingPerson) &&
        (m.BillingSource || '').includes(filters.BillingSource)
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
    let label = COLUMN_CONFIG[column].label;

    return (
        <TableCell align="center" sx={headerStyle}>
            <TableSortLabel
                active={orderBy === column}
                direction={orderBy === column ? order : 'asc'}
                onClick={() => onSort(column)}
            >
                {label}
            </TableSortLabel>
            <InputBase
                placeholder={filterText}
                value={filterValue}
                onChange={e => onFilterChange(column, e.target.value)}
                sx={filterInputStyle}
            />
        </TableCell>
    );
}

function EditButton(id) {
    // IMPORTANT - MUST BE IMPLEMENTED!
    const handleEdit = (id) => {
        alert('עריכת שורה: ' + id);
    };

    return (
        <TableCell align="center">
            <Button size="small" onClick={() => handleEdit(id)}>
                <EditIcon />
            </Button>
        </TableCell>
    );
}

function DeleteButton({id, handleDelete}) {

    return (
        <TableCell align="center">
            <Button size="small" onClick={() => handleDelete(id)} color="error">
                <DeleteIcon />
            </Button>
        </TableCell>
    );
}

function MovementCell({ movement, column }) {
    const isAmount = column === 'Amount';
    const isDate = column === 'Date';
    const color = isAmount ? (movement.amount > 0 ? 'success.main' : 'error.main') : 'text.primary';
    const value = isDate && movement[column] 
    ? new Date(movement[column]).toLocaleDateString('he-IL')  
    : (movement[column] ?? '');

    return (
        <TableCell align="center" sx={{ color: color, fontWeight: isAmount ? 700 : 400, direction: isAmount ? 'ltr' : 'rtl' }}>
            {isAmount && movement.amount > 0 ? `+${value}` : value}
        </TableCell>
    );
}

function MovementsTablePagination({ count, page, rowsPerPage, onPageChange, onRowsPerPageChange }) {
    return (
        <TablePagination
            slotProps={{
                actions: {
                    nextButton: { title: nextText },
                    previousButton: { title: previousText },
                    firstButton: { title: firstText },
                    lastButton: { title: lastText },
                }
            }}
            sx={paginationSx}
            component="div"
            count={count}
            page={page}
            onPageChange={onPageChange}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={rowsPerPageOptions}
            onRowsPerPageChange={onRowsPerPageChange}
            labelRowsPerPage={rowsPerPageLabel}
            labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} מתוך ${count !== -1 ? count : `יותר מ-${to}`}`
            }
            showFirstButton={true}
            showLastButton={true}
        />
    );
}

function MovementsTableHeader({ handleSort, orderBy, order, filters, handleFilterChange }) {
    return (
        <TableHead>
            <TableRow sx={{ direction: 'rtl' }}>
                <TableCell align="center" sx={headerStyle}>{editText}</TableCell>
                <TableCell align="center" sx={headerStyle}>{deleteText}</TableCell>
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
    );
}

function MovementsTable({ title = DefaultTitle, selectedMovements, handleDelete }) {
    const [orderBy, setOrderBy] = useState(initialOrderBy);
    const [order, setOrder] = useState(initialOrder);
    const [filters, setFilters] = useState({ Date: '', Description: '', Category: '', Amount: '', Comments: '', Currency: '', BillingPerson: '', BillingSource: '' });
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageDefault);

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

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    let filtered = FilterMovements(selectedMovements, filters);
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
                    <MovementsTableHeader handleSort={handleSort} orderBy={orderBy} order={order} filters={filters} handleFilterChange={handleFilterChange} />
                    <TableBody>
                        {paginated.map((m, idx) => (
                            <TableRow key={m.Id} sx={{ bgcolor: idx % 2 === 0 ? '#f5f6fa' : '#e0f9ff' }}>
                                <EditButton id={m.Id} />
                                <DeleteButton id={m.Id} handleDelete={handleDelete}/>
                                {COLUMNS.map(col => (
                                    <MovementCell key={`${m.Id}-${col}`} movement={m} column={col} />
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <MovementsTablePagination
                count={filtered.length}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </Paper>
    );
}

export default MovementsTable;