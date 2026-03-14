import { Typography } from '@mui/material';

import MonthlySummary from './MonthlySummary';
import CategorySummaries from './CategorySummeries';
import MovementsTable from './MovementsTable';

const title = 'ברוכים הבאים לאתר ניהול הכספים המשפחתי!';

function Home({ income, outcome, net, categorySummaries, thisMonthMovements }) {
    return (
        <>
            <Typography variant="h4" align="center" sx={{ mt: 4, direction: 'rtl', mb: 4 }}>
                {title}
            </Typography>
            <MonthlySummary income={income} outcome={outcome} net={net} />
            <CategorySummaries categorySummaries={categorySummaries} />
            <MovementsTable selectedMovements={thisMonthMovements} />
        </>
    );
}

export default Home;