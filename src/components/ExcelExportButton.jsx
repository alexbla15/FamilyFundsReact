import { Button } from '@mui/material';
import GridOnIcon from '@mui/icons-material/GridOn'; // Excel style

import * as XLSX from 'xlsx';

const exportButtonStyle = {
    borderRadius: 2, fontWeight: 700, px: 1, boxShadow: 3, mx: 1,
    '& .MuiButton-startIcon': {
        px: 1,
        margin: 0
    }
};

function ExcelExportButton({ data, title }) {
    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, `${title}.xlsx`);
    };

    return (
        <Button
            variant="contained"
            color="success"
            startIcon={<GridOnIcon />}
            onClick={exportToExcel}
            sx={exportButtonStyle}
        >
            ייצוא ל-Excel
        </Button>);
}

export default ExcelExportButton;
