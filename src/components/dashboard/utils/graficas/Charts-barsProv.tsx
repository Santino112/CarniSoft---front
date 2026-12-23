import { useEffect, useRef, useState } from 'react';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { chartsTooltipClasses } from '@mui/x-charts/ChartsTooltip';

interface Props {
  datos: { proveedor: string; ganancia: number }[];
}

const formatPesos = (n: number) =>
  n.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  });

export const GananciaPorProveedor = ({ datos }: Props) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setMeasuredWidth(nextWidth);
      }
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const chartHeight = Math.max(220, 70 + datos.length * 52);
  const minMobileWidth = 560;
  const resolvedChartWidth =
    measuredWidth > 0
      ? Math.max(measuredWidth, isMobile ? minMobileWidth : 0)
      : minMobileWidth;

  const MIN_ANCHO_GRAFICO = 520;   // ajustalo mirando el celular
  const anchoGrafico = Math.max(resolvedChartWidth, MIN_ANCHO_GRAFICO);

  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        p: { xs: 1.5, sm: 2.5 },
        backgroundColor: '#1c1c1c',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          m: 2,
          textAlign: 'center',
          fontWeight: 600,
          color: '#ffffff',
          fontSize: { xs: '1rem', sm: '1.25rem' },
        }}
      >
        Ganancia total por proveedor
      </Typography>
      {!datos || datos.length === 0 ? (
        <Typography variant='body1' sx={{ textAlign: 'center' }}>Todavía no tenés ventas realizadas para mostrar.<br></br>Hace una venta para ver el gráfico.</Typography>
      ) : (
        <Box ref={containerRef} sx={{ width: '100%', minWidth: 0, flex: 1, display: 'flex', alignItems: 'center' }}>
          <Box
            sx={{
              width: '100%',
              minWidth: 0,
              overflowX: 'auto',
              overflowY: 'hidden',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <Box sx={{ width: anchoGrafico}}>
              {resolvedChartWidth > 0 && (
                <BarChart
                  width={anchoGrafico}
                  height={chartHeight}
                  borderRadius={6}
                  dataset={datos}
                  layout="horizontal"
                  margin={{
                    left: isMobile ? 8 : 12,
                    right: isMobile ? 64 : 72,
                    top: 12,
                    bottom: 24,
                  }}
                  series={[
                    {
                      dataKey: 'ganancia',
                      valueFormatter: (value: number | null) => formatPesos(value ?? 0),
                      barLabel: (v) => {
                        const val = v.value ?? 0;
                        return Math.abs(val) > 0 ? formatPesos(val) : '';
                      },
                      barLabelPlacement: 'outside',
                    },
                  ]}
                  yAxis={[
                    {
                      scaleType: 'band',
                      dataKey: 'proveedor',
                      width: isMobile ? 85 : 105,
                      tickLabelStyle: {
                        fill: '#e0e0e0',
                        fontSize: isMobile ? 11 : 12,
                      },
                    },
                  ]}
                  xAxis={[
                    {
                      colorMap: {
                        type: 'piecewise',
                        thresholds: [0],
                        colors: ['#ef4444', '#22c55e'],
                      },
                      valueFormatter: (value: number) => formatPesos(value),
                      tickLabelStyle: {
                        fill: '#b0b0b0',
                        fontSize: isMobile ? 10 : 12,
                      },
                    },
                  ]}
                  slotProps={{
                    tooltip: {
                      sx: {
                        [`& .${chartsTooltipClasses.paper}`]: {
                          backgroundColor: '#141414',
                          border: '1px solid #333333',
                          borderRadius: '8px',
                        },
                        [`& .${chartsTooltipClasses.labelCell}`]: {
                          color: '#ffffff',
                        },
                        [`& .${chartsTooltipClasses.valueCell}`]: {
                          color: '#ffffff',
                        },
                      },
                    },
                  }}
                  sx={{
                    '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': {
                      stroke: 'rgba(255,255,255,0.2)',
                    },
                  }}
                />
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};