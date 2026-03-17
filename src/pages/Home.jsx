import { Typography } from '@mui/material';

import MonthlySummary from '../components/MonthlySummary';
import CategorySummaries from '../components/CategorySummeries';
import MovementsTable from '../components/MovementsTable';

const title = 'ברוכים הבאים לאתר ניהול הכספים המשפחתי!';

function Home({ income, outcome, net, categorySummaries, thisMonthMovements, handleDelete }) {
    return (
        <>
            <Typography variant="h4" align="center" sx={{ mt: 4, direction: 'rtl', mb: 4 }}>
                {title}
            </Typography>
            <MonthlySummary income={income} outcome={outcome} net={net} />
            <CategorySummaries categorySummaries={categorySummaries} />
            <MovementsTable selectedMovements={thisMonthMovements} handleDelete={handleDelete}/>
        </>
    );
}

export default Home;