import InputAdornment from '@mui/material/InputAdornment';

import {
    TextField,
    MenuItem
} from '@mui/material';

const fieldHeight = '56px';

const formFieldSx = {
    direction: 'rtl',
    '& .MuiInputBase-root': {
        minHeight: fieldHeight,
        minWidth: '100px',
    },
    '& label': {
        left: 'auto',
        transformOrigin: 'right',
        transform: "translate(-5px, 16px) scale(1)"
    }, '& legend': {
        textAlign: 'right',
    },
    '& .MuiInputLabel-shrink': {
        transform: "translate(5px, -12px) scale(0.75)",
        right: 20,
    }, '& .MuiInputBase-input': {
        textAlign: "center",
        unicodeBidi: 'plaintext'
    },
    '& .MuiSelect-select': {
        display: 'flex',
        pl: 5
    },
    '& .MuiSelect-icon': {
        right: 'auto',
        left: 5,
    },
    "& input::-webkit-calendar-picker-indicator": {
        cursor: "pointer",
        marginRight: "auto",
        marginLeft: 0,
        filter: "none",
    }
};

function BaseFormField({ label, name, value, icon, options, multiline, rows = 1, handleChange, type = "text" }) {
    const isSelect = Boolean(options && options.length > 0);

    return (
        <TextField
            sx={formFieldSx}
            fullWidth
            label={label}
            name={name}
            value={value}
            onChange={handleChange}
            select={isSelect}
            multiline={multiline}
            rows={rows}
            type={type}
            InputLabelProps={type === 'date' ? { shrink: true } : undefined}
            slotProps={{
                input: {
                    startAdornment: icon && (
                        <InputAdornment position="start" sx={{ mt: multiline ? -2 : 0 }}>
                            {icon}
                        </InputAdornment>
                    ),
                },
            }}
            SelectProps={isSelect ? {
                MenuProps: {
                    PaperProps: { sx: { direction: 'rtl' } },
                    MenuListProps: { sx: { textAlign: 'right' } }
                }
            } : undefined}
        >
            {isSelect && options.map(p => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
        </TextField>
    );
}

export default BaseFormField;