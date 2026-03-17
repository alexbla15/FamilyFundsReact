import React, { useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import { Tooltip, XAxis, YAxis, Legend } from 'recharts';

const CHART_CONFIG = {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    axisStroke: '#E0E0E0',
    tickColor: '#666',
    tooltipShadow: '0px 4px 12px rgba(0,0,0,0.1)',
};

export function MoneyXAxis({ dataKey }) {
    return (
        <XAxis
            dataKey={dataKey}
            tickLine={false}
            axisLine={{ stroke: CHART_CONFIG.axisStroke, strokeWidth: 1 }}
            padding={{ left: 30, right: 30 }}
            tick={{
                dy: 12,
                fill: CHART_CONFIG.tickColor,
                fontWeight: 500,
                fontFamily: CHART_CONFIG.fontFamily
            }}
        />
    );
}

export function MoneyYAxis() {
    return (
        <YAxis
            orientation="left"
            tickLine={false}
            axisLine={false}
            tick={{
                dx: -10,
                fill: CHART_CONFIG.tickColor,
                fontWeight: 500,
                fontFamily: CHART_CONFIG.fontFamily,
                style: { direction: 'ltr' } // fix negative values
            }}
            tickFormatter={(val) => `${val.toLocaleString()} ₪`}
            width={90}
        />
    );
}

export function CustomLegend() {
    return (<Legend verticalAlign="top" height={45} formatter={(value) => (
        <span style={{ marginRight: '8px', marginLeft: '20px', color: '#333', fontWeight: 500 }}>
            {value}
        </span>
    )} />);
}

export function MoneyToolTip() {
    return (<Tooltip cursor={{ fill: '#f5f5f5' }}
        contentStyle={{
            direction: 'rtl',
            textAlign: 'right',
            borderRadius: '12px',
            border: 'none',
            boxShadow: CHART_CONFIG.tooltipShadow,
            padding: '10px'
        }}
        itemStyle={{
            textAlign: 'right',
            padding: '2px 0',
            fontSize: '14px'
        }}
        labelStyle={{
            fontWeight: 'bold',
            marginBottom: '8px',
            color: '#1A1A1A',
            borderBottom: `1px solid ${CHART_CONFIG.axisStroke}`,
            paddingBottom: '4px'
        }}
        formatter={(value, name) => [
            <span key={name} style={{ direction: 'ltr', display: 'inline-block' }}>
                {`₪${value.toLocaleString()}`}
            </span>,
            name
        ]}
    />);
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

    // stable function that won't change in each rendering
    return useCallback((index) => palette[index % palette.length], [palette]);
}
