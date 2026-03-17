import { Autocomplete, TextField, InputAdornment } from '@mui/material';

const FIELD_HEIGHT = '56px';

const formFieldSx = {
    direction: 'rtl',
    '& .MuiInputBase-root': {
        minHeight: FIELD_HEIGHT,
        minWidth: '50vh',
    },
    '& label': {
        left: 'auto',
        transform: "translate(-5px, 16px) scale(1)",
        transformOrigin: 'right',
    },
    '& legend': { textAlign: 'right' },
    '& .MuiInputLabel-shrink': {
        transform: "translate(5px, -12px) scale(0.75)",
        right: 20,
    },
    '& .MuiInputBase-input': {
        textAlign: "right",
        unicodeBidi: 'plaintext'
    },
    '& .MuiAutocomplete-endAdornment': {
        right: 'auto',
        left: '8px',
        display: 'flex',
        flexDirection: 'row-reverse'
    }
};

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

function BaseFormField({ label, name, value, icon, options = [], rows = 1, handleChange, type = "text" }) {
    const isSearchable = options.length > 0;

    const startAdornment = icon ? (
        <InputAdornment position="start" sx={{ color: 'info.main' }}>
            {icon}
        </InputAdornment>
    ) : null;

    if (!isSearchable) {
        return (
            <TextField
                sx={formFieldSx}
                fullWidth
                label={label}
                name={name}
                value={value}
                onChange={handleChange}
                multiline={rows > 1}
                rows={rows}
                type={type}
                InputLabelProps={type === 'date' ? { shrink: true } : undefined}
                slotProps={{
                    input: { startAdornment },
                    inputLabel: { shrink: type === 'date' || undefined }
                }}
            />
        );
    }

    // use autocomplete where there are options
    return (
        <Autocomplete
            freeSolo // to add new values
            options={options}
            value={value || ''}
            onInputChange={(e, newValue) => handleChange({ target: { name, value: newValue } })}
            onChange={(e, newValue) => handleChange({ target: { name, value: newValue } })}
            slotProps={{
                paper: { sx: { direction: 'rtl', textAlign: 'right' } }
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    sx={{
                        ...formFieldSx,
                        minWidth: '50vh',
                        '& .MuiInputBase-root': {
                            paddingRight: '0px !important'
                        }
                    }}
                    fullWidth
                    label={label}
                    name={name}
                    slotProps={{
                        ...params.slotProps,
                        input: {
                            ...params.InputProps,
                            startAdornment: (
                                <>
                                    {startAdornment}
                                    {params.InputProps.startAdornment}
                                </>
                            ),
                        },
                        inputLabel: { shrink: true }
                    }}
                />
            )}
        />
    );
}

export default BaseFormField;
