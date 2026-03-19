import { Typography, Container, Box } from '@mui/material';

import MonthlySummary from '../components/MonthlySummary';
import CategorySummaries from '../components/CategorySummeries';
import MovementsTable from '../components/MovementsTable';

const TITLE = 'ברוכים הבאים לאתר ניהול הכספים המשפחתי!';

function Home({ income, outcome, net, categorySummaries, thisMonthMovements, handleDelete, handleUpdate }) {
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
                <section>
                    <MonthlySummary income={income} outcome={outcome} net={net} />
                </section>

                <section>
                    <CategorySummaries categorySummaries={categorySummaries} />
                </section>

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