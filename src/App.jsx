//#region Imports
import { useState } from 'react';
import {
  Box,
  Container,
} from '@mui/material';

//#region Icons
import HomeIcon from '@mui/icons-material/Home';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CategoryIcon from '@mui/icons-material/Category';
import TableChartIcon from '@mui/icons-material/TableChart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SummarizeIcon from '@mui/icons-material/Summarize';
//#endregion

import {TopNavBar, BurgerDrawer} from './components/TopNavBar';
import Home from './pages/Home'
import AllMovements from './pages/AllMovements';
import AddMovement from './pages/AddMovement';
import YearlySummary from './pages/YearlySummary'
import SummaryPage from './pages/SummaryPage'
import CategorySummaryPage from './pages/CategorySummaryPage'

import { useEffect } from 'react';

//#endregion

//#region Constants

const layoutBackground = '#e0f9ff';
const pageMargin = 4;

//#endregion

// Function to get movements for the current month
function GetMonthlyMovements(movements) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  return movements.filter(m => {
    const d = new Date(m.Date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
}

function GetMonthlyIncome(movements) {
  return movements.filter(m => m.Amount > 0).reduce((acc, m) => acc + m.Amount, 0);
}

function GetMonthlyOutcome(movements) {
  return movements.filter(m => m.Amount < 0).reduce((acc, m) => acc + m.Amount, 0);
}

function GetCategoriesSummaries(movements) {
  const categories = Array.from(new Set(movements.map(m => m.Category)));
  return categories.map(cat => {
    const catMovs = movements.filter(m => m.Category === cat);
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
  const [currentView, setCurrentView] = useState('home');
  const [movements, setMovements] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
  fetch('http://localhost:5000/movements')
    .then(res => res.json())
    .then(data => {
      setMovements(data);
    });
}, []);

  const handleDelete = async (id) => {
    // confirm deletion
    if (!window.confirm(`האם למחוק את התנועה ${id}?`)) return;

    try {
      console.log(id);
        const response = await fetch(`http://localhost:5000/movements/${id}`, {
            method: 'DELETE',
        });
        console.log(response);

        if (response.ok) {
            // update state
            setMovements(prev => prev.filter(m => m.Id !== id));
        }
    } catch (err) {
        console.error("Delete failed:", err);
    }
  };

  const thisMonthMovements = GetMonthlyMovements(movements);

  const income = GetMonthlyIncome(thisMonthMovements);
  const outcome = GetMonthlyOutcome(thisMonthMovements);
  const net = income + outcome;

  const categorySummaries = GetCategoriesSummaries(thisMonthMovements);
  
  const navItems = [
    { label: 'בית', icon: <HomeIcon />, view: 'home' },
    { label: 'הוספת תנועה', icon: <AddCircleIcon />, view: 'addMovement' },
    { label: 'תנועות', icon: <TableChartIcon />, view: 'movements' },
    { label: 'קטגוריות', icon: <CategoryIcon />, view: 'categories' },
    { label: 'שנתי', icon: <CalendarMonthIcon />, view: 'yearly' },
    { label: 'סיכום', icon: <SummarizeIcon />, view: 'summary' },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <Home 
            income={income} 
            outcome={outcome} 
            net={net} 
            categorySummaries={categorySummaries} 
            thisMonthMovements={thisMonthMovements}
            handleDelete={handleDelete} 
          />
        );
      case 'addMovement':
        return (<AddMovement 
          movements={movements} 
          handleDelete={handleDelete}
          onAdd={async (newM) => {
            try {
              const response = await fetch('http://localhost:5000/movements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  Id: newM.Id,
                  Description: newM.Description,
                  Category: newM.Category,
                  Amount: parseFloat(newM.Amount),
                  BillingSource: newM.BillingSource,
                  BillingPerson: newM.BillingPerson,
                  Comments: newM.Comments,
                  Date: newM.Date,
                  Currency: newM.Currency
                }),
              });

              if (response.ok) {
                const result = await response.json();
                // update state
                setMovements(prev => [...prev, result.data || result]);
              } else {
                throw new Error('Server returned an error');
              }
            } catch (err) {
              console.error("Failed to add movement to SQL:", err, newM);
              alert("שגיאה בשמירת התנועה בבסיס הנתונים");
            }
          }} 
        />
      );
      case 'movements':
        return <AllMovements movements={movements} 
            handleDelete={handleDelete} />;
      case 'categories':
        return <CategorySummaryPage movements={movements}/>;
      case 'yearly':
        return <YearlySummary movements={movements}/>;
      case 'summary':
        return <SummaryPage movements={movements}/>;
      default:
        return <Home income={income} outcome={outcome} net={net} categorySummaries={categorySummaries} thisMonthMovements={thisMonthMovements} />;
    }
  };

  return (
    <Box sx={{minHeight: '100vh', bgcolor: layoutBackground }}>
      <TopNavBar currentView={currentView} navItems={navItems} handleDrawerOpen={() => setDrawerOpen(true)} onNavigate={(view) => setCurrentView(view)} />
      <BurgerDrawer currentView={currentView} navItems={navItems} drawerOpen={drawerOpen} handleDrawerClose={() => setDrawerOpen(false)} onNavigate={(view) => setCurrentView(view)}/>
      <Container maxWidth="xl" sx={{ my: pageMargin}}>
        {renderContent()}
      </Container>
    </Box>
  );
}

export default App;
