import { Typography, Container, Box } from '@mui/material';
import { useState, useEffect, useMemo } from 'react';

import { MonthlySummary, CategorySummaries, MovementsTable } from '../components';

const TITLE = 'ברוכים הבאים לאתר ניהול הכספים המשפחתי!';

function Home({ income, outcome, net, categorySummaries, thisMonthMovements, handleDelete, handleUpdate }) {
    const [serverData, setServerData] = useState({});
    const [rates, setRates] = useState({});
    const [lastUpdateDate, setLastUpdateDate] = useState(null);

    // Fetch last summary and rates
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch last summary
                const summaryResponse = await fetch('http://localhost:5000/lastsummary');
                const summaryData = await summaryResponse.json();
                if (summaryData && summaryData.length > 0) {
                    setLastUpdateDate(new Date(summaryData[0].Date));
                    const serverDataMap = Object.fromEntries(
                        summaryData.map(item => [item.Source, { value: item.ActualSummary, currency: item.Currency }])
                    );
                    setServerData(serverDataMap);
                }

                // Fetch rates
                const ratesResponse = await fetch('http://localhost:5000/rates');
                const ratesData = await ratesResponse.json();
                const ratesMap = ratesData.reduce((acc, r) => ({ ...acc, [r.Currency]: r.Rate }), {});
                setRates(ratesMap);
            } catch (err) {
                console.error("Failed to fetch data:", err);
            }
        };
        fetchData();
    }, []);

    // Calculate total calculated sum similar to SummaryPage
    const totalCalculatedSum = useMemo(() => {
        if (!lastUpdateDate) return 0;

        const relevantMovements = thisMonthMovements.filter(m => new Date(m.Date) > lastUpdateDate);
        const calculatedGroups = {};
        
        relevantMovements.forEach(m => {
            const key = `${m.BillingPerson} - ${m.BillingSource}`;
            if (!calculatedGroups[key]) {
                calculatedGroups[key] = { sum: 0 };
            }
            calculatedGroups[key].sum += Number(m.AmountILS || 0);
        });

        const allSources = new Set([...Object.keys(serverData), ...Object.keys(calculatedGroups)]);
        let total = 0;
        
        allSources.forEach(source => {
            const recent = calculatedGroups[source] || { sum: 0 };
            const last = serverData[source] || { value: 0, currency: 'ש"ח' };
            const lastValueILS = last.value * (rates[last.currency] || 1);
            const calculated = lastValueILS + recent.sum;
            total += calculated;
        });

        return total;
    }, [serverData, rates, lastUpdateDate, thisMonthMovements]);

    return (
        <Container maxWidth="lg" sx={{ py: 4, direction: 'rtl' }}>
            <Typography 
                variant="h4" 
                align="center" 
                fontWeight={800}
                sx={{ 
                    mb: 5, 
                    color: 'primary.main',
                }}
            >
                {TITLE}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <MonthlySummary income={income} outcome={outcome} net={net} totalCalculated={totalCalculatedSum} />

                <CategorySummaries categorySummaries={categorySummaries} />

                <section>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                        תנועות אחרונות החודש
                    </Typography>
                    <MovementsTable 
                        selectedMovements={thisMonthMovements} 
                        handleDelete={handleDelete}
                        handleUpdate={handleUpdate}
                    />
                </section>
                
            </Box>
        </Container>
    );
}

export default Home;