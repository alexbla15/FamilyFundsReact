import MovementsTable from '../components/MovementsTable';

const title = 'תנועות כספיות';

function AllMovements({ movements, handleDelete }) {
    return (
        <MovementsTable title={title} selectedMovements={movements} handleDelete={handleDelete}/>
    );
}

export default AllMovements;