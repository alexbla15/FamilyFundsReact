import MovementsTable from './MovementsTable';

const title = 'תנועות כספיות';

function AllMovements({ movements }) {
    return (
        <MovementsTable title={title} selectedMovements={movements} />
    );
}

export default AllMovements;