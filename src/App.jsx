//#region Imports
import { useState, useMemo } from 'react';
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
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
//#endregion

import {TopNavBar, BurgerDrawer} from './components/TopNavBar';
import Home from './pages/Home'
import AllMovements from './pages/AllMovements';
import AddMovement from './pages/AddMovement';
import YearlySummary from './pages/YearlySummary'
import SummaryPage from './pages/SummaryPage'
import CategorySummaryPage from './pages/CategorySummaryPage'
import CurrenciesPage from './pages/CurrenciesPage'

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
  return movements.filter(m => m.Amount > 0).reduce((acc, m) => acc + m.AmountILS, 0);
}

function GetMonthlyOutcome(movements) {
  return movements.filter(m => m.Amount < 0).reduce((acc, m) => acc + m.AmountILS, 0);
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
  const [rates, setRates] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
  fetch('http://localhost:5000/movements')
    .then(res => res.json())
    .then(data => setMovements(data));

    fetch('http://localhost:5000/rates')
      .then(res => res.json())
      .then(data => {
        const ratesMap = data.reduce((acc, r) => ({ ...acc, [r.Currency]: r.Rate }), {});
        setRates(ratesMap);
      })
      .catch(err => console.error("Failed to fetch rates:", err));
  }, []);
  
const movementsWithILS = useMemo(() => {
    return movements.map(m => {
      const rate = rates[m.Currency] || 1;
      return {
        ...m,
        AmountILS: Number(m.Amount || 0) * rate
      };
    });
  }, [movements, rates]);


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

  const handleUpdate = async (updatedMovement) => {
    try {
        const response = await fetch(`http://localhost:5000/movements/${updatedMovement.Id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedMovement),
        });

        if (response.ok) {
            // so that the change will appear immeadiatly within the table, update the state
            setMovements(prev => 
                prev.map(m => m.Id === updatedMovement.Id ? updatedMovement : m)
            );
            console.log("התנועה עודכנה בהצלחה");
        } else {
            console.error("נכשלה הוראת העדכון בשרת");
            alert("שגיאה בעדכון הנתונים בשרת");
        }
    } catch (err) {
        console.error("Update failed:", err);
    }
};

  const thisMonthMovements = GetMonthlyMovements(movementsWithILS);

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
    { label: 'שערים', icon: <CurrencyExchangeIcon />, view: 'currencies' },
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
            handleUpdate={handleUpdate}
          />
        );
      case 'addMovement':
        return (<AddMovement 
          movements={movements} 
          handleDelete={handleDelete}
          handleUpdate={handleUpdate}
          onAdd={async (newM) => {
            try {
              const response = await fetch('http://localhost:5000/movements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  Id: newM.Id,
                  Description: newM.Description,
                  Category: newM.Category,
                  Subcategory: newM.Subcategory,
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
            handleDelete={handleDelete} handleUpdate={handleUpdate}/>;
      case 'categories':
        return <CategorySummaryPage movements={movementsWithILS}/>;
      case 'yearly':
        return <YearlySummary movements={movementsWithILS}/>;
      case 'summary':
        return <SummaryPage movements={movementsWithILS} rates={rates}/>;
      case 'currencies':
        return <CurrenciesPage />;
      default:
        return <Home income={income} outcome={outcome} net={net} categorySummaries={categorySummaries} 
        thisMonthMovements={thisMonthMovements} handleDelete={handleDelete} handleUpdate={handleUpdate}/>;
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
