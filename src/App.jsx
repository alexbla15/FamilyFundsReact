//#region Imports
import { useState } from 'react';
import {
  Typography,
  Box,
  Container,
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

//#region Icons
import HomeIcon from '@mui/icons-material/Home';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CategoryIcon from '@mui/icons-material/Category';
import TableChartIcon from '@mui/icons-material/TableChart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SummarizeIcon from '@mui/icons-material/Summarize';
//#endregion

import {TopNavBar, BurgerDrawer} from './TopNavBar';
import MonthlySummary from './MonthlySummary';
import CategorySummaries from './CategorySummeries';
import MovementsTable from './MovementsTable';

import { useEffect } from 'react';

//#endregion

//#region Constants

const layoutBackground = '#e0f9ff';
const pageMargin = 4;

const navItems = [
  { label: 'בית', icon: <HomeIcon /> },
  { label: 'הוספת תנועה', icon: <AddCircleIcon /> },
  { label: 'תנועות', icon: <TableChartIcon /> },
  { label: 'קטגוריות', icon: <CategoryIcon /> },
  { label: 'שנתי', icon: <CalendarMonthIcon /> },
  { label: 'סיכום', icon: <SummarizeIcon /> },
];

//#endregion

// Function to get movements for the current month
function GetMonthlyMovements(movements) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  return movements.filter(m => {
    const d = new Date(m.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
}

function GetMonthlyIncome(movements) {
  return movements.filter(m => m.amount > 0).reduce((acc, m) => acc + m.amount, 0);
}

function GetMonthlyOutcome(movements) {
  return movements.filter(m => m.amount < 0).reduce((acc, m) => acc + m.amount, 0);
}

function GetCategoriesSummaries(movements) {
  const categories = Array.from(new Set(movements.map(m => m.category)));
  return categories.map(cat => {
    const catMovs = movements.filter(m => m.category === cat);
    const catIncome = GetMonthlyIncome(catMovs);
    const catOutcome = GetMonthlyOutcome(catMovs);
    return {
      category: cat,
      income: catIncome,
      outcome: catOutcome,
      net: catIncome + catOutcome,
      
    };
  });
}

function App() {
  const [movements, setMovements] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetch('/src/movements.json')
      .then(res => res.json())
      .then(data => setMovements(data));
  }, []);

  const thisMonthMovements = GetMonthlyMovements(movements);

  const income = GetMonthlyIncome(thisMonthMovements);
  const outcome = GetMonthlyOutcome(thisMonthMovements);
  const net = income + outcome;

  const categorySummaries = GetCategoriesSummaries(thisMonthMovements);

  return (
    <Box sx={{minHeight: '100vh', bgcolor: layoutBackground }}>
      <TopNavBar navItems={navItems} handleDrawerOpen={() => setDrawerOpen(true)} />
      <BurgerDrawer navItems={navItems} drawerOpen={drawerOpen} handleDrawerClose={() => setDrawerOpen(false)} />
      <Container maxWidth="xl" sx={{ my: pageMargin}}>
        <MonthlySummary income={income} outcome={outcome} net={net} />
        <CategorySummaries categorySummaries={categorySummaries} />
        <MovementsTable thisMonthMovements={thisMonthMovements} />
      </Container>
    </Box>
  );
}

export default App;
