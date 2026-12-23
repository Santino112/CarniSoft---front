import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { chartsTooltipClasses } from '@mui/x-charts/ChartsTooltip';


interface Props {
  datos: { proveedor: string; fecha: string; ganancia: number }[];
}

const formatPesos = (n: number) =>
  n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

const formatearDia = (fecha: string) => {
  const [, m, d] = fecha.slice(0, 10).split('-');
  return `${d}/${m}`;
};

export const GananciaPorRes = ({ datos }: Props) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setContainerWidth(nextWidth);
      }
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);

    return () => observer.disconnect();
  }, [datos.length > 0]);

  const dataset = [...datos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(-8)
    .map((r) => ({
      etiqueta: `${r.proveedor} ${formatearDia(r.fecha)}`,
      ganancia: r.ganancia,
    }));

  const minReadableWidth = Math.max(360, dataset.length * 95);

  const chartWidth =
    containerWidth > 0 ? Math.max(containerWidth, minReadableWidth) : minReadableWidth;

  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        p: { xs: 1.5, sm: 2.5 },
        backgroundColor: '#1c1c1c',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 1.5,
          textAlign: 'center',
          fontWeight: 600,
          color: '#ffffff',
          fontSize: { xs: '1rem', sm: '1.25rem' },
        }}
      >
        Ganancia por res
      </Typography>

      {!datos || datos.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center' }}>
          Todavía no tenés reses despostadas para mostrar.
        </Typography>
      ) : (
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2.5,
              mb: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                component="span"
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: '4px',
                  backgroundColor: '#2e7d32',
                  boxShadow: '0 0 10px rgba(46, 125, 50, 0.45)',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: '#e0e0e0', fontWeight: 500 }}>
                Ganancias
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                component="span"
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: '4px',
                  backgroundColor: '#d32f2f',
                  boxShadow: '0 0 10px rgba(211, 47, 47, 0.45)',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: '#e0e0e0', fontWeight: 500 }}>
                Pérdida
              </Typography>
            </Box>
          </Box>

          <Box
            ref={scrollContainerRef}
            sx={{
              width: '100%',
              minWidth: 0,
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <Box sx={{ width: chartWidth }}>
              <BarChart
                width={chartWidth}
                height={400}
                dataset={dataset}
                hideLegend
                xAxis={[
                  {
                    scaleType: 'band',
                    dataKey: 'etiqueta',
                    tickLabelStyle: {
                      fill: '#e0e0e0',
                      fontSize: 11,
                    },
                  },
                ]}
                yAxis={[
                  {
                    width: 82,
                    valueFormatter: (v: number) => formatPesos(v),
                    tickLabelStyle: {
                      fill: '#b0b0b0',
                      fontSize: 12,
                    },
                    colorMap: {
                      type: 'piecewise',
                      thresholds: [0],
                      colors: ['#d32f2f', '#2e7d32'],
                    },
                  },
                ]}
                series={[
                  {
                    dataKey: 'ganancia',
                    label: 'Ganancia',
                    color: '#2e7d32',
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
                sx={{
                  '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': {
                    stroke: 'rgba(255,255,255,0.2)',
                  },
                  '& .MuiChartsGrid-line': {
                    stroke: 'rgba(255,255,255,0.08)',
                  },
                  '& svg': { touchAction: 'pan-x pan-y !important' },
                }}
              />
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
};