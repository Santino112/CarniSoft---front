import { Box, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { chartsTooltipClasses } from '@mui/x-charts/ChartsTooltip';

interface Props {
  datos: { proveedor: string; mermaPct: number }[];
}

const LIMITE_PROVEEDORES_SIN_SCROLL = 6;
const ALTURA_POR_FILA = 50;
const ALTURA_BASE = 60;

export const MermaPorProveedor = ({ datos }: Props) => {

  const conMerma = datos
    .filter((d) => d.mermaPct > 0)
    .sort((a, b) => b.mermaPct - a.mermaPct)
    .slice(0, 8);

  // de mayor a menor merma, para ver primero al que más desperdicia
  const ordenados = [...datos].sort((a, b) => b.mermaPct - a.mermaPct);
  const maxScrollHeight = ALTURA_BASE + LIMITE_PROVEEDORES_SIN_SCROLL * ALTURA_POR_FILA; // 560px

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
          mb: 2,
          textAlign: 'center',
          fontWeight: 600,
          color: '#ffffff',
          fontSize: { xs: '1rem', sm: '1.25rem' },
        }}
      >
        Merma por proveedor
      </Typography>
      {!conMerma || conMerma.length === 0 ? (
        <Typography variant='body1' sx={{textAlign: 'center'}}>Todavía no tenés mermas de despostes para mostrar.</Typography>
      ) : (
      <Box
        sx={{
          width: '100%',
          maxHeight: maxScrollHeight,
          overflowY: ordenados.length > LIMITE_PROVEEDORES_SIN_SCROLL ? 'auto' : 'visible',
          overflowX: 'auto',
        }}
      >
        <BarChart
          height={60 + conMerma.length * 50}
          dataset={conMerma}
          layout="horizontal"
          series={[
            {
              dataKey: 'mermaPct',
              label: 'Merma',
              color: '#ed6c02',
              valueFormatter: (v: number | null) => `${v ?? 0}%`,
              barLabel: (v) => `${v.value ?? 0}%`,
            },
          ]}
          yAxis={[
            {
              scaleType: 'band',
              dataKey: 'proveedor',
              width: 70,
              tickLabelStyle: {
                fill: '#e0e0e0',
                fontSize: 12,
              },
            },
          ]}
          xAxis={[
            {
              min: 0,
              valueFormatter: (v: number) => `${v}%`,
              tickLabelStyle: {
                fill: '#b0b0b0',
                fontSize: 12,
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
          }}
        />
      </Box>
    )}
    </Box>
  );
};