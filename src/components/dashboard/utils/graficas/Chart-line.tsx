import { useState } from 'react';
import { Box, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import { chartsTooltipClasses } from '@mui/x-charts/ChartsTooltip';

interface Props {
    porMes: { mes: string; total: number }[];
    porDia: { dia: string; total: number }[];
}

type Vista = 'dia' | 'mes';

const formatPesos = (n: number) =>
    n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

// "2026-11" -> "nov 26"
const formatearMes = (mes: string) => {
    const [anio, m] = mes.split('-').map(Number);
    const nombre = new Date(anio, m - 1, 1)
        .toLocaleDateString('es-AR', { month: 'short' })
        .replace('.', '');
    return `${nombre} ${String(anio).slice(2)}`;
};

// "2026-11-24" -> "24/11" (sin pasar por Date, así no hay problemas de zona horaria)
const formatearDia = (dia: string) => {
    const [, m, d] = dia.split('-');
    return `${d}/${m}`;
};

// rellena los meses sin ventas con 0 (la misma función de antes)
const rellenarMeses = (datos: { mes: string; total: number }[]) => {
    const primero = datos[0];
    const ultimo = datos[datos.length - 1];
    if (!primero || !ultimo) return datos;

    const porMes = new Map(datos.map((d) => [d.mes, d.total]));
    let anio = Number(primero.mes.slice(0, 4));
    let mes = Number(primero.mes.slice(5, 7));
    const anioFin = Number(ultimo.mes.slice(0, 4));
    const mesFin = Number(ultimo.mes.slice(5, 7));

    const resultado: { mes: string; total: number }[] = [];
    while (anio < anioFin || (anio === anioFin && mes <= mesFin)) {
        const clave = `${anio}-${String(mes).padStart(2, '0')}`;
        resultado.push({ mes: clave, total: porMes.get(clave) ?? 0 });
        mes++;
        if (mes > 12) {
            mes = 1;
            anio++;
        }
    }
    return resultado;
};

export const IngresosPorPeriodo = ({ porMes, porDia }: Props) => {
    const [vista, setVista] = useState<Vista>('mes');

    const hayDatos = porMes.length > 0 || porDia.length > 0;

    const dataset =
        vista === 'mes'
            ? rellenarMeses(porMes).map((d) => ({ etiqueta: formatearMes(d.mes), total: d.total }))
            : porDia.map((d) => ({ etiqueta: formatearDia(d.dia), total: d.total }));

    return (
        <Box sx={{
            width: '100%',
            minWidth: 0,
            borderRadius: 4,
            p: { xs: 1.5, sm: 2.5 },
            backgroundColor: '#1c1c1c',
        }}>
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 2,
            }}>
                <Typography variant="h6"
                    sx={{
                        m: 2,
                        textAlign: 'center',
                        fontWeight: 600,
                        color: '#ffffff',
                        fontSize: { xs: '1rem', sm: '1.25rem' },
                    }}>Ingresos por {vista === 'mes' ? 'mes' : 'día'}</Typography>
                <ToggleButtonGroup
                    value={vista}
                    exclusive
                    size="small"
                    disabled={!hayDatos}
                    onChange={(_, nueva: Vista | null) => nueva && setVista(nueva)}
                    sx={{ m: 1 }}
                >
                    <ToggleButton value="dia">Por día</ToggleButton>
                    <ToggleButton value="mes">Por mes</ToggleButton>
                </ToggleButtonGroup>
            </Box>
            {hayDatos ? (
                <>
                    <Box sx={{
                        minWidth: 0,
                        overflowX: 'auto',
                        WebkitOverflowScrolling: 'touch',
                    }}>
                        <LineChart
                            height={350}
                            dataset={dataset}
                            xAxis={[{ scaleType: 'point', dataKey: 'etiqueta' }]}
                            yAxis={[{ width: 76, valueFormatter: (v: number) => formatPesos(v) }]}
                            series={[
                                {
                                    dataKey: 'total',
                                    label: 'Ingresos',
                                    area: true,
                                    showMark: true,
                                    valueFormatter: (v: number | null) => formatPesos(v ?? 0),
                                },
                            ]}
                            grid={{ horizontal: true }}
                            slotProps={{
                                tooltip: {
                                    sx: {
                                        [`& .${chartsTooltipClasses.paper}`]: {
                                            backgroundColor: '#141414',
                                            border: '1px solid #333333',
                                            borderRadius: '8px',
                                            color: '#ffffff',
                                        },
                                        [`& .${chartsTooltipClasses.labelCell}`]: {
                                            color: '#ffffff',
                                        },
                                        [`& .${chartsTooltipClasses.valueCell}`]: {
                                            color: '#ffffff',
                                        },
                                        '& .MuiTypography-root': {
                                            color: '#ffffff',
                                        },
                                    },
                                },
                            }}
                        />
                    </Box>
                </>
            ) : (
                <Typography variant='body1' sx={{textAlign: 'center'}}>Todavía no tenés ventas realizadas para mostrar.<br></br>Hace una venta para ver el gráfico.</Typography>
            )}
        </Box>
    );
};