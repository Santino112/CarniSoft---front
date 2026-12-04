import { useState } from 'react';
import {
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Box,
} from '@mui/material';
import { PieChart, pieClasses } from '@mui/x-charts/PieChart';
import { chartsTooltipClasses } from '@mui/x-charts/ChartsTooltip';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

type Metrica = 'kg' | 'ganancia';

interface TopCorte {
  nombre: string;
  kg: number;
  ingreso: number;
  ganancia: number;
}

const StyledText = styled('text')(({ theme }: { theme: Theme }) => ({
  fill: theme.palette.text.primary,
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontSize: 15,
  fontWeight: 'bold',
}));

interface PieCenterLabelProps {
  children: React.ReactNode;
}

function PieCenterLabel({ children }: PieCenterLabelProps): React.ReactElement {
  const { width, height, left, top } = useDrawingArea();
  return (
    <StyledText x={left + width / 2} y={top + height / 2}>
      {children}
    </StyledText>
  );
}

export const TopCortesPie = ({ cortes }: { cortes: TopCorte[] }) => {
  const [metrica, setMetrica] = useState<Metrica>('kg');

  const formatPesos = (n: number) =>
    n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

  const totalMetrica = cortes.reduce((acc, c) => {
    const val = metrica === 'kg' ? c.kg : Math.max(c.ganancia, 0);
    return acc + val;
  }, 0);

  const coloresBase = ['#fa938e', '#98bf45', '#51cbcf', '#d397ff', '#ffb347', '#83af9b', '#f8b195'];

  const dataDonut = cortes.map((c, i) => {
    const valor = metrica === 'kg' ? c.kg : Math.max(c.ganancia, 0);
    return {
      id: c.nombre,
      label: c.nombre,
      value: valor,
      percentage: totalMetrica > 0 ? (valor / totalMetrica) * 100 : 0,
      color: coloresBase[i % coloresBase.length],
    };
  });

  return (
    <Box
      sx={{
        width: '100%',
        textAlign: 'center',
        minWidth: 0,
        p: { xs: 1.5 },
        backgroundColor: '#181818',
      }}
    >
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mb: 2,
      }}>
        <Typography
          variant="h6"
          sx={{
            textAlign: 'center',
            fontWeight: 600,
            color: '#ffffff',
            fontSize: { xs: '1rem', sm: '1.25rem' },
            mr: 2
          }}
        >
          Top cortes
        </Typography>

        <ToggleButtonGroup
          value={metrica}
          disabled={!cortes || cortes.length === 0}
          exclusive
          size="small"
          onChange={(_, nueva: Metrica | null) => nueva && setMetrica(nueva)}
          sx={{ mb: 1, mt: 0.5 }}
        >
          <ToggleButton value="kg">Kg vendidos</ToggleButton>
          <ToggleButton value="ganancia">Ganancia</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {!cortes || cortes.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center' }}>
          Todavía no tenés ventas realizadas para mostrar.
          <br />
          Hacé una venta para ver el gráfico.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'center', height: 350, alignItems: 'center' }}>
          <PieChart
            series={[
              {
                innerRadius: 85,
                outerRadius: 160,
                data: dataDonut,
                paddingAngle: 2,
                arcLabelMinAngle: 24,
                arcLabelRadius: '72%',
                arcLabel: (item) => {
                  const pct = (item as { percentage?: number }).percentage ?? 0;
                  return pct >= 12 ? `${item.label} (${pct.toFixed(0)}%)` : `${pct.toFixed(0)}%`;
                },
                valueFormatter: ({ value }) =>
                  metrica === 'kg' ? `${value} kg` : formatPesos(value),
                highlightScope: { fade: 'global', highlight: 'item' },
                highlighted: { additionalRadius: 4 },
                cornerRadius: 3,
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
              [`& .${pieClasses.arcLabel}`]: {
                fontSize: '12px',
                fontWeight: 600,
                fill: '#ffffff',
              },
            }}
            width={450}
            height={350}
            hideLegend
          >
            <PieCenterLabel>
              {metrica === 'kg' ? 'Total Kg' : 'Ganancia Total'}
            </PieCenterLabel>
          </PieChart>
        </Box>
      )}
    </Box>
  );
};