import { Autocomplete, TextField, InputAdornment, MenuItem } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const fieldHeight = '56px';

function BaseSlotProps({icon, params = {}}){
    return ({
        input: {
            ...(params.InputProps || {}),
            startAdornment: icon && (
                <InputAdornment position="start" sx={{ color: 'info.main' }}>
                    {icon}
                </InputAdornment>
            ),
        },
    });
}

function BaseFormField({ label, name, value, icon, options, rows = 1, handleChange, type = "text" }) {
    const isSearchable = Boolean(options && options.length > 0);

    const theme = useTheme();

const formFieldSx = {
    direction: 'rtl',
    '& .MuiInputBase-root': {
        minHeight: fieldHeight,
        minWidth: '50vh',
    },
    '& label': {
        left: 'auto',
        transformOrigin: 'right',
        transform: "translate(-5px, 16px) scale(1)"
    },
    '& legend': { textAlign: 'right' },
    '& .MuiInputLabel-shrink': {
        transform: "translate(5px, -12px) scale(0.75)",
        right: 20,
    },
    '& .MuiInputBase-input': {
        textAlign: "center",
        unicodeBidi: 'plaintext'
    },
    '& .MuiAutocomplete-endAdornment': {
        right: 'auto',
        left: '8px', // מרחק מהקצה השמאלי
        display: 'flex',
        flexDirection: 'row-reverse' // הופך את סדר ה-X והחץ אם שניהם קיימים
    },
    "& input::-webkit-calendar-picker-indicator": {
        cursor: "pointer",
        marginRight: "auto",
        marginLeft: 0,
    }
}

    if (!isSearchable) {
        return (
            <TextField
                sx={{ ...formFieldSx, minWidth: '50vh' }}
                fullWidth
                label={label}
                name={name}
                value={value}
                onChange={handleChange}
                rows={rows}
                type={type}
                InputLabelProps={type === 'date' ? { shrink: true } : undefined}
                slotProps={(BaseSlotProps({icon}))}
            />
        );
    }

    // use autocomplete where there are options
    return (
        <Autocomplete
            freeSolo // to add new values
            options={options}
            value={value || ''}
            onInputChange={(event, newValue) => {
                handleChange({ target: { name, value: newValue } });
            }}
            componentsProps={{
                paper: { sx: { direction: 'rtl', textAlign: 'right' } }
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    sx={{ ...formFieldSx, 
                        minWidth: '50vh',
                '& .MuiInputBase-root': {
                    paddingLeft: '40px', 
                    paddingRight: '0px !important'
                }}}
                    fullWidth
                    label={label}
                    name={name}
                    InputLabelProps={{ shrink: true }}
                    slotProps={(BaseSlotProps({icon, params}))}
                />
            )}
        />
    );
}

export default BaseFormField;
