import MovementsTable from '../components/MovementsTable';

const title = 'תנועות כספיות';

function AllMovements({ movements }) {
    return (
        <MovementsTable title={title} selectedMovements={movements} />
    );
}

export default AllMovements;