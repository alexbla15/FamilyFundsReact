import useState from 'react';
import { useTheme } from '@mui/material/styles';
import { Tooltip, XAxis, YAxis, Legend } from 'recharts';

export function MoneyXAxis({dataKey}) {
    return (
        <XAxis 
            dataKey={dataKey}
            reversed={true} 
            tickLine={false}
            axisLine={{ stroke: '#E0E0E0', strokeWidth: 1 }}
            padding={{ left: 30, right: 30 }} 
            tick={{ 
                dy: 12, 
                fill: '#666', 
                fontWeight: 500,
                fontFamily: 'system-ui'
            }} 
        />
    );
}

export function MoneyYAxis() {
    return (
        <YAxis 
            orientation="left"
            tickLine={false} // מראה נקי בלי צ'ופצ'יקים
            axisLine={false} // מראה מודרני בלי הקו האנכי הראשי
            tick={{ 
                dx: -10, 
                fill: '#888', 
                fontWeight: 500,
                fontFamily: 'system-ui',
                style: { direction: 'ltr' } // מבטיח שהמינוס יופיע משמאל: -5
            }}
            tickFormatter={(val) => `${val.toLocaleString()} ₪`} 
            width={100}
        />
    );
}

export function CustomLegend(){
    return (<Legend verticalAlign="top" height={36} formatter={(value) => (
                                <span style={{ marginRight: '8px', marginLeft: '20px', color: '#333' }}>
                                    {value}
                                </span>
                            )} />);
}

export function MoneyToolTip() {
    return (<Tooltip cursor={{ fill: '#f5f5f5' }}
        contentStyle={{
            direction: 'rtl',
            textAlign: 'right',
            borderRadius: '8px',
            border: 'none',
            boxShadow: '0px 4px 12px rgba(0,0,0,0.1)'
        }}
        itemStyle={{
            textAlign: 'right',
            padding: '2px 0'
        }}
        labelStyle={{
            fontWeight: 'bold',
            marginBottom: '5px',
            color: '#333'
        }}
        formatter={(value, name) => {
            const formattedValue = `\u200E${value.toLocaleString()} ₪`
            return ([formattedValue, name]);
        }} />);
}

export function useColorPalette() {
    const theme = useTheme();
    
    const palette = [
        theme.palette.primary.main,
        theme.palette.secondary.main,
        theme.palette.success.main,
        theme.palette.error.main,
        theme.palette.warning.main,
        theme.palette.info.main,
    ];

    return (index) => palette[index % palette.length];
}
