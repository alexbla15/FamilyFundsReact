import MovementsTable from '../components/MovementsTable';

const title = 'תנועות כספיות';

function AllMovements({ movements, handleUpdate, handleDelete }) {
    return (
        <MovementsTable title={title} selectedMovements={movements} handleDelete={handleDelete} handleUpdate={handleUpdate}/>
    );
}

export default AllMovements;