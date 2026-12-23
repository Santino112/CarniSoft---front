import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Chip,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  InputAdornment,
  Alert,
  TextField,
  Stack,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useHistorialReses } from "../../hooks/historialReses";
import { useFiltrarCortes } from "../../hooks/filtrarCortes";
import { useRegistrarVenta } from "../../hooks/registrarVenta";
import { useSnackbar } from "../../../../context/SnackbarContext";
import type { Corte } from "../../types";
import { CampoNumerico } from "../../../../shared/components/CampoNumerico";
import PointOfSaleRoundedIcon from '@mui/icons-material/PointOfSaleRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import ScaleIcon from "@mui/icons-material/Scale";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const DIAS_ALERTA = 2;
const DIAS_CRITICO = 4;

const Seguimiento = ({ }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCorteId, setSelectedCorteId] = useState<string | null>(null);
  const [kgVenta, setKgVenta] = useState("");
  const [res, setRes] = useState('');
  const { reses, loadingReses } = useHistorialReses(true);
  const resSeleccionada = reses.find((r) => r.id === res) ?? null;
  const { cortesFiltrados, filtrarCortes, loadingCortes } = useFiltrarCortes();
  const { registrarVentaRealizada, loadingVenta } = useRegistrarVenta();
  const { showSnackbar } = useSnackbar();
  let [hayResSeleccionada, setHayResSeleccionada] = useState(false);
  const todosAgotados = cortesFiltrados.every(c =>
    Math.round(c.kgVendido * 1000) >= Math.round(c.kgTotal * 1000)
  );

  const costoTotal = (resSeleccionada?.peso_total ?? 0) * (resSeleccionada?.precio_kg ?? 0);
  const cantidadDeCortes = cortesFiltrados.length;
  const ingresoRecuperado = cortesFiltrados.reduce(
    (sum, c) => sum + c.kgVendido * c.precioPorKg, 0
  );
  const ingresoRestante = cortesFiltrados.reduce(
    (sum, c) => sum + Math.max(c.kgTotal - c.kgVendido, 0) * c.precioPorKg, 0
  );
  const todoVendido = ingresoRestante === 0;
  const pctEquilibrio = Math.min(Math.round((ingresoRecuperado / costoTotal) * 100), 100);
  const superoPuntoEquilibrio = ingresoRecuperado >= costoTotal;
  const gananciaActual = ingresoRecuperado - costoTotal;

  const selectedCorte = cortesFiltrados.find((c) => c.id === selectedCorteId) ?? null;

  const diasDesdeCompra = resSeleccionada?.fecha_compra
    ? Math.floor(
      (Date.now() - new Date(resSeleccionada.fecha_compra).getTime()) / (1000 * 60 * 60 * 24)
    )
    : '-/-';

  const formatPesos = (n: number) =>
    n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

  const getEstado = (c: Corte) => {
    if (c.kgVendido >= c.kgTotal) return "agotado";
    if (c.diasSinMovimiento >= DIAS_CRITICO) return "critico";
    if (c.diasSinMovimiento >= DIAS_ALERTA) return "lento";
    return "activo";
  };

  const estadoChipConDias = (c: Corte) => {
    const estado = getEstado(c);

    const labels: Record<string, string> = {
      agotado: "Agotado",
      activo: "Activo",
      lento: `${c.diasSinMovimiento}d sin mover`,
      critico: `${c.diasSinMovimiento}d sin mover`,
    };

    const colors: Record<string, "success" | "warning" | "error" | "default"> = {
      agotado: "success",
      activo: "default",
      lento: "warning",
      critico: "error",
    };

    const customStyles: Record<string, object> = {
      activo: {
        bgcolor: 'rgba(34, 197, 94, 0.15)',
        color: '#4ade80',
        border: '1px solid rgba(34, 197, 94, 0.3)',
        fontWeight: 600,
      },
    };

    return (
      <Chip
        label={labels[estado]}
        color={colors[estado]}
        size="medium"
        sx={customStyles[estado]}
      />
    );
  };

  const handleAbrirVenta = (c: Corte) => {
    setSelectedCorteId(c.id);
    setKgVenta("");
    setDialogOpen(true);
  };

  const handleConfirmarVenta = async () => {
    if (!selectedCorte) return;
    const kg = parseFloat(kgVenta) || 0;
    if (kg <= 0) return;

    const kgRestante = Math.round(selectedCorte.kgRestante * 1000) / 1000;
    if (kg > kgRestante) {
      showSnackbar(`No podés vender más de ${kgRestante} kg disponibles.`, 'error');
      return;
    }

    await registrarVentaRealizada(selectedCorte.id, kg, selectedCorte.precioPorKg, new Date().toISOString().split('T')[0]);

    await filtrarCortes(res);
    setDialogOpen(false);
    setKgVenta('');
    setSelectedCorteId(null);
  };

  const cortesConAlerta = cortesFiltrados.filter((c) => c.diasSinMovimiento >= DIAS_ALERTA && c.kgVendido < c.kgTotal);

  //TODO: Esto lo que hace es formatear la fecha que viene de supabase a algo entendible
  const formatearFecha = (fechaTexto: unknown): string => {
    if (!fechaTexto || fechaTexto === '-/-') return '-/-';

    const raw = String(fechaTexto).trim();

    // Caso 1: YYYY-MM-DD o medianoche UTC (T00:00:00Z / +00:00 / .000Z)
    const matchMedianocheUtc = /^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.0+)?(?:Z|\+00:00))?$/.exec(raw);
    if (matchMedianocheUtc) {
      const fechaUtc = new Date(`${matchMedianocheUtc[1]}T00:00:00Z`);
      return fechaUtc.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
      });
    }

    // Caso 2: timestamp con hora real
    const fecha = new Date(raw);
    if (Number.isNaN(fecha.getTime())) return '-/-';

    return fecha.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'America/Argentina/Buenos_Aires',
    });
  };


  const ActionSelect = ({ isMobile = false }) => (
    <Stack
      direction="column"
      sx={{
        display: isMobile ? { xs: "flex", md: "none" } : { xs: "none", md: "flex" },
        mt: isMobile ? 2 : 0,
        mb: isMobile ? 1 : 0,
        width: isMobile ? "100%" : "auto",
      }}
    >
      <Autocomplete
        options={reses}
        value={resSeleccionada}
        loading={loadingReses}
        onChange={(_, nueva) => {
          if (!nueva) {
            setRes('');
            setHayResSeleccionada(false);
            return;
          }
          setRes(nueva.id);
          filtrarCortes(nueva.id);
          setHayResSeleccionada(true);
        }}
        getOptionLabel={(r) =>
          `${r.proveedor} - ${r.peso_total} Kg - ${formatearFecha(r.fecha_compra)}`
        }
        isOptionEqualToValue={(a, b) => a.id === b.id}
        noOptionsText="No hay reses que coincidan"
        loadingText="Cargando reses..."
        sx={{
          width: { xs: '100%', sm: 400 },
          maxWidth: '100%',
          mb: 1,
          mt: { xs: 1, sm: 1, md: 0 },
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#1c1c1c',
            color: '#ffffff',
            borderRadius: 3,
            boxShadow: 4,
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3f3f46' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#ff0101',
              borderWidth: '1.5px',
            },
          },
          '& .MuiInputBase-input::placeholder': {
            color: '#ffffff',
            opacity: 0.9,
          },
        }}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: '#1c1c1c',
              color: '#f4f4f5',
              borderRadius: 3,
              mt: 1,
              border: '1px solid #1c1c1c',
              boxShadow: 4,
            },
          },
          listbox: {
            sx: {
              p: 1,
              maxHeight: 300,
              '& .MuiAutocomplete-option': {
                borderRadius: 3,
                py: 1,
                px: 2,
                my: 0.7,
                fontSize: '0.925rem',
                whiteSpace: 'normal',
                wordBreak: 'break-word',
                '&:hover, &.Mui-focused': { backgroundColor: '#454546' },
                '&[aria-selected="true"]': { backgroundColor: '#454546', fontWeight: 600 },
              },
            },
          },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Lista de reses compradas"
            slotProps={{
              input: {
                ...params.InputProps,
                startAdornment: (
                  <>
                    <LocalShippingRoundedIcon
                      fontSize="medium"
                      sx={{ color: '#90caf9', m: 1 }}
                    />
                    {params.InputProps.startAdornment}
                  </>
                ),
              },
            }}
          />
        )}
      />
    </Stack>
  );

  const BoxTitutloDatosSeguimiento = ({ isMobile = false }) => (
    <Stack sx={{
      display: isMobile ? { xs: "flex", md: "none" } : { xs: "none", md: "flex" },
      width: isMobile ? "100%" : "auto",
      m: 0,
      position: 'relative',
      top: '17px',
      left: '2px'
    }}
    >
      <Typography variant="overline" fontWeight={600}>
        Control de progreso
      </Typography>
    </Stack>
  );

  return (
    <Box sx={{
      flexGrow: 1,
      width: "100%",
      height: "100%",
      overflow: "auto",
      p: { xs: 2, sm: 3, md: 4 },
      mt: { xs: 1, sm: 0 },
      animation: "slideDown 0.4s ease",
      "@keyframes slideDown": {
        from: {
          opacity: 0,
          transform: "translateY(-40px)"
        },
        to: {
          opacity: 1,
          transform: "translateY(0)"
        }
      }
    }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <TrackChangesRoundedIcon fontSize='small' sx={{ mr: 1, color: '#80cbc4' }} />Seguimiento
          </Typography>
          <Typography variant="body2">
            Res del {formatearFecha(resSeleccionada?.fecha_compra)} | Día {diasDesdeCompra}
          </Typography>
        </Box>
        <ActionSelect isMobile={false} />
        <Button
          variant="contained"
          startIcon={<PointOfSaleRoundedIcon />}
          onClick={() => setDialogOpen(true)}
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            borderRadius: 3,
            fontWeight: 600,
            textTransform: 'none',
            px: { xs: 1.5, sm: 2.5 },
            py: { xs: 1, sm: 1.25 },
            fontSize: { xs: '0.85rem', sm: '0.95rem' },
            boxShadow: '0 0 16px rgba(252, 0, 0, 0.35)',
            transition: 'box-shadow 0.25s ease, transform 0.2s ease',
            '&:hover': {
              boxShadow: '0 0 22px rgba(252, 0, 0, 0.5)',
              transform: 'translateY(-1px)',
            },
          }}
        >
          Registrar venta
        </Button>
      </Box>
      <ActionSelect isMobile={true} />
      <Box mt={3} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="overline" fontWeight={600}>
            Cortes asociados a la res seleccionada
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'none', md: 'block' } }}>
          <Typography variant="overline" fontWeight={600}>
            Control de progreso
          </Typography>
        </Box>
      </Box>
      <Stack flexDirection={{ xs: 'column', sm: 'column', md: 'column', lg: 'column', xl: 'row' }} gap={2} sx={{ mb: 2, width: '100%' }}>
        <Paper
          variant="outlined"
          sx={{
            borderRadius: 3,
            backgroundColor: '#1c1c1c',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            width: '100%',
            minWidth: 0,
            fontSize: '1rem',
            overflow: 'hidden',
          }}
        >
          <TableContainer sx={{ maxHeight: 405, minHeight: 160 }}>
            <Table stickyHeader aria-label="tabla de seguimiento de cortes">
              <TableHead>
                <TableRow>
                  {[
                    'Nombre del corte',
                    'Kg asignados',
                    'Precio por kg',
                    'Proveedor',
                    'Fecha de desposte',
                  ].map((col) => (
                    <TableCell
                      key={col}
                      align="center"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        letterSpacing: '0.03em',
                        textTransform: 'uppercase',
                        color: '#b0b0b0',
                        backgroundColor: '#141414',
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                        py: 1.5,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {loadingCortes ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ border: 'none', py: 6 }}>
                      <CircularProgress size={42} sx={{ color: '#ffffff' }} />
                    </TableCell>
                  </TableRow>
                ) : !hayResSeleccionada ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ border: 'none', py: 5 }}>
                      <Typography variant="body2" fontWeight={500} sx={{ color: '#b0b0b0', fontSize: '0.95rem' }}>
                        No hay una res seleccionada.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : cortesFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ border: 'none', py: 5 }}>
                      <Typography variant="body2" fontWeight={500} sx={{ color: '#b0b0b0', fontSize: '0.95rem' }}>
                        No hay cortes registrados para esta res.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  cortesFiltrados.map((c) => (
                    <TableRow
                      key={c.id}
                      hover
                      sx={{
                        '& td': {
                          borderBottom: '1px solid rgba(255,255,255,0.06)',
                          py: 1.4,
                          color: '#f5f5f5',
                          whiteSpace: 'nowrap',
                        },
                        '&:last-child td': {
                          borderBottom: 'none',
                        },
                        '&.MuiTableRow-hover:hover': {
                          backgroundColor: 'rgba(255,255,255,0.03)',
                        },
                      }}
                    >
                      <TableCell align="center">
                        <Typography fontWeight={600} sx={{ color: '#ffffff' }}>
                          {c.nombre}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ color: '#e0f2f1', fontWeight: 500 }}>
                          {c.kgTotal} Kg
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ color: '#e8f5e9', fontWeight: 600 }}>
                          {formatPesos(c.precioPorKg)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ color: '#cfd8dc' }}>
                          {resSeleccionada?.proveedor || '-/-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ color: '#d4d4d4' }}>
                          {c.creado_en ? formatearFecha(c.creado_en) : '-/-'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
        <BoxTitutloDatosSeguimiento isMobile={true} />
        <Box display="flex" gap={1} flexWrap="wrap">
          <Stack flexDirection={'row'} gap={1.5} sx={{ width: '100%', minWidth: 0 }}>
            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                minWidth: 0,
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                borderRadius: 3,
                bgcolor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(129, 199, 132, 0.55)',
                  boxShadow: '0 0 18px rgba(129, 199, 132, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}
              >
                <SavingsRoundedIcon sx={{ mr: 1, color: '#81c784' }} />
                Recuperado
              </Typography>
              {loadingCortes ? (
                <CircularProgress size={25} sx={{ color: '#ffffff', mt: 0.5 }} />
              ) : hayResSeleccionada ? (
                <Typography variant="h5" fontWeight={700} color="success.main">
                  {formatPesos(ingresoRecuperado)}
                </Typography>
              ) : (
                <Typography variant="h5" fontWeight={700} sx={{ color: '#ffffff' }}>
                  -/-
                </Typography>
              )}
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                minWidth: 140,
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                borderRadius: 3,
                bgcolor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(144, 202, 249, 0.55)',
                  boxShadow: '0 0 18px rgba(144, 202, 249, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}
              >
                <AccountBalanceWalletRoundedIcon sx={{ mr: 1, color: '#90caf9' }} />
                Por vender
              </Typography>
              {loadingCortes ? (
                <CircularProgress size={25} sx={{ color: '#ffffff', mt: 0.5 }} />
              ) : !hayResSeleccionada ? (
                <Typography variant="h5" fontWeight={700} sx={{ color: '#ffffff' }}>
                  -/-
                </Typography>
              ) : todoVendido && ingresoRecuperado !== 0 ? (
                <Typography variant="body2" fontWeight={600} sx={{ color: '#81c784', mt: 0.5 }}>
                  Ya se vendió todo
                </Typography>
              ) : (
                <Typography variant="h5" fontWeight={700} sx={{ color: '#e3f2fd' }}>
                  {formatPesos(ingresoRestante)}
                </Typography>
              )}
            </Paper>
          </Stack>

          <Stack flexDirection={'row'} gap={1.5} sx={{ width: '100%', minWidth: 0 }}>
            {(() => {
              const ganoEquilibrio =
                superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada;
              const glowColor = ganoEquilibrio
                ? 'rgba(102, 187, 106, 0.55)'
                : 'rgba(255, 183, 77, 0.55)';
              const glowShadow = ganoEquilibrio
                ? '0 0 18px rgba(102, 187, 106, 0.28)'
                : '0 0 18px rgba(255, 183, 77, 0.22)';

              return (
                <Paper
                  variant="outlined"
                  sx={{
                    flex: 1,
                    minWidth: 140,
                    p: 2,
                    borderRadius: 3,
                    bgcolor: '#181818',
                    border: ganoEquilibrio
                      ? '1px solid rgba(102, 187, 106, 0.4)'
                      : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: ganoEquilibrio
                      ? '0 0 14px rgba(102, 187, 106, 0.22)'
                      : '0 6px 18px rgba(0,0,0,0.35)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexDirection: 'column',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      backgroundColor: '#212121',
                      borderColor: glowColor,
                      boxShadow: glowShadow,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}
                  >
                    {ganoEquilibrio ? (
                      <>
                        <TrendingUpRoundedIcon sx={{ mr: 1, color: '#66bb6a' }} />
                        Ganancia actual
                      </>
                    ) : (
                      <>
                        <TrendingDownRoundedIcon sx={{ mr: 1, color: '#ffb74d' }} />
                        Falta para igualar
                      </>
                    )}
                  </Typography>
                  {loadingCortes ? (
                    <CircularProgress size={25} sx={{ color: '#ffffff', mt: 0.5 }} />
                  ) : !hayResSeleccionada ? (
                    <Typography variant="h5" fontWeight={700} sx={{ color: '#ffffff' }}>
                      -/-
                    </Typography>
                  ) : (
                    <Typography
                      variant="h5"
                      fontWeight={700}
                      color={ganoEquilibrio ? 'success.main' : 'warning.main'}
                    >
                      {ganoEquilibrio
                        ? formatPesos(gananciaActual)
                        : formatPesos(costoTotal - ingresoRecuperado)}
                    </Typography>
                  )}
                </Paper>
              );
            })()}
            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                minWidth: 140,
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                borderRadius: 3,
                bgcolor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(206, 147, 216, 0.55)',
                  boxShadow: '0 0 18px rgba(206, 147, 216, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}
              >
                <ListAltRoundedIcon sx={{ mr: 1, color: '#ce93d8' }} />
                Num. de cortes
              </Typography>
              {loadingCortes ? (
                <CircularProgress size={25} sx={{ color: '#ffffff', mt: 0.5 }} />
              ) : !hayResSeleccionada ? (
                <Typography variant="h5" fontWeight={700} sx={{ color: '#ffffff' }}>
                  -/-
                </Typography>
              ) : (
                <Typography variant="h5" fontWeight={700} sx={{ color: '#f3e5f5' }}>
                  {cantidadDeCortes}
                </Typography>
              )}
            </Paper>
          </Stack>
        </Box>
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          borderRadius: 3,
          mb: { xs: 2, sm: 2, md: 2.5 },
          bgcolor: '#181818',
          border:
            superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada
              ? '1px solid rgba(102, 187, 106, 0.45)'
              : '1px solid rgba(255,255,255,0.08)',
          boxShadow:
            superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada
              ? (theme) => `0 0 14px ${theme.palette.success.main}`
              : '0 8px 24px rgba(0,0,0,0.35)',
          transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
          '&:hover': {
            borderColor:
              superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada
                ? 'rgba(102, 187, 106, 0.7)'
                : 'rgba(255,255,255,0.16)',
            boxShadow:
              superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada
                ? (theme) => `0 0 20px ${theme.palette.success.main}`
                : '0 10px 28px rgba(0,0,0,0.45)',
          },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" gap={1.5} flexWrap="wrap" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2" fontWeight={600} sx={{ color: '#cfd8dc' }}>
              Equilibrio
            </Typography>
          </Box>
          {ingresoRecuperado !== 0 && resSeleccionada ? (
            <Typography variant="body2" fontWeight={600} sx={{ color: '#ffffff' }}>
              {pctEquilibrio.toFixed(0)}% — {formatPesos(ingresoRecuperado)} de {formatPesos(costoTotal)}
            </Typography>
          ) : (
            <Typography variant="body2" fontWeight={600} sx={{ color: '#b0b0b0' }}>
              Todavía no hay datos cargados.
            </Typography>
          )}
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(pctEquilibrio, 100)}
          color={superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada ? 'success' : 'primary'}
          sx={{
            height: 10,
            borderRadius: 5,
            backgroundColor: 'rgba(255,255,255,0.1)',
          }}
        />
        {superoPuntoEquilibrio && ingresoRecuperado !== 0 && hayResSeleccionada && (
          <Typography
            variant="caption"
            fontWeight={600}
            color="success.main"
            display="block"
            sx={{ fontSize: '1rem', mt: 1.5 }}
          >
            Ya cubriste el costo de la res. Todo lo que vendas de acá en adelante es considerado ganancia.
          </Typography>
        )}
      </Paper>

      <Box>
        {cortesConAlerta.length > 0 && hayResSeleccionada && (
          <Alert
            variant="filled"
            severity="warning"
            icon={<WarningAmberIcon />}
            sx={{ mb: 2, borderRadius: 3, boxShadow: 4, fontSize: '1rem' }}
          >
            {cortesConAlerta.map((c) => c.nombre).join(", ")}{" "}
            {cortesConAlerta.length === 1 ? "lleva" : "llevan"} varios días sin venderse.
            Considerá bajar el precio antes de que se pierda.
          </Alert>
        )}
      </Box>

      <Box px={0.25} mt={2}>
        <Typography variant="overline" fontWeight={600}>
          Estado por corte
        </Typography>
      </Box>
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          bgcolor: '#1c1c1c',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
          width: '100%',
          minWidth: 0,
          fontSize: '1rem',
          minHeight: 100,
          mb: { xs: 3.7, sm: 3, md: 2 },
        }}
      >
        <TableContainer sx={{ maxHeight: 600, minHeight: 200 }}>
          <Table stickyHeader aria-label="tabla de ventas por corte">
            <TableHead>
              <TableRow>
                {[
                  'Corte',
                  'Cantidad vendida',
                  'Kg que restan',
                  'Ingreso total',
                  'Estado',
                  'Acción',
                ].map((col) => (
                  <TableCell
                    key={col}
                    align="center"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                      color: '#b0b0b0',
                      backgroundColor: '#141414',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      py: 1.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loadingCortes ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ border: 'none', py: 7 }}>
                    <CircularProgress size={44} sx={{ color: '#ffffff' }} />
                  </TableCell>
                </TableRow>
              ) : !hayResSeleccionada ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ border: 'none', py: 6 }}>
                    <Typography variant="body2" fontWeight={500} sx={{ color: '#b0b0b0', fontSize: '0.95rem' }}>
                      No hay una res seleccionada.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : cortesFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ border: 'none', py: 6 }}>
                    <Typography variant="body2" fontWeight={500} sx={{ color: '#b0b0b0', fontSize: '0.95rem' }}>
                      No hay cortes disponibles para vender en esta res.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                cortesFiltrados.map((c) => {
                  const pct = Math.min(Math.round((c.kgVendido / c.kgTotal) * 100), 100);
                  const agotado = Math.round(c.kgVendido * 1000) >= Math.round(c.kgTotal * 1000);

                  return (
                    <TableRow
                      key={c.id}
                      hover
                      sx={{
                        '& td': {
                          borderBottom: '1px solid rgba(255,255,255,0.06)',
                          py: 1.4,
                          color: '#f5f5f5',
                          whiteSpace: 'nowrap',
                        },
                        '&:last-child td': {
                          borderBottom: 'none',
                        },
                        '&.MuiTableRow-hover:hover': {
                          backgroundColor: 'rgba(255,255,255,0.03)',
                        },
                      }}
                    >
                      <TableCell align="center">
                        <Typography fontWeight={600} sx={{ color: '#ffffff' }}>
                          {c.nombre}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#9e9e9e', display: 'block' }}>
                          {formatPesos(c.precioPorKg)}/kg
                        </Typography>
                      </TableCell>

                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={600} sx={{ color: '#e0f2f1' }}>
                          {c.kgVendido.toFixed(1)} / {c.kgTotal} Kg
                        </Typography>
                        <Box display="flex" justifyContent="center">
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            color={agotado ? 'success' : 'primary'}
                            sx={{
                              height: 5,
                              borderRadius: 3,
                              mt: 0.6,
                              width: 86,
                              backgroundColor: 'rgba(255,255,255,0.1)',
                            }}
                          />
                        </Box>
                      </TableCell>

                      <TableCell align="center">
                        {!agotado ? (
                          <Typography variant="body2" fontWeight={500} sx={{ color: '#ffcc80' }}>
                            Restan {parseFloat((Math.round(c.kgRestante * 1000) / 1000).toFixed(3))} kg
                          </Typography>
                        ) : (
                          <Typography variant="body2" sx={{ color: '#757575' }}>
                            ---/---
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell align="center">
                        <Typography color="success.main" fontWeight={700} sx={{ fontSize: '1rem' }}>
                          {formatPesos(c.ingreso)}
                        </Typography>
                      </TableCell>

                      <TableCell align="center">
                        {estadoChipConDias(c)}
                      </TableCell>

                      <TableCell align="center">
                        {!agotado ? (
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleAbrirVenta(c)}
                            sx={{
                              borderRadius: 3,
                              textTransform: 'none',
                              fontWeight: 600,
                              fontSize: '0.9rem',
                              px: 2,
                              py: 0.6,
                              boxShadow: '0 0 14px rgba(252, 0, 0, 0.3)',
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                boxShadow: '0 0 20px rgba(252, 0, 0, 0.48)',
                                transform: 'translateY(-1px)',
                              },
                            }}
                          >
                            Vender
                          </Button>
                        ) : (
                          <Typography variant="body2" fontWeight={600} sx={{ color: '#81c784' }}>
                            Ya vendiste todo el corte
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: '#1c1c1c',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 14px 36px rgba(0,0,0,0.6)',
          },
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogContent sx={{ p: { xs: 2.2, sm: 3 }, bgcolor: '#1c1c1c' }}>
          <Typography
            variant="h5"
            mb={0.5}
            fontWeight={700}
            sx={{ display: 'flex', alignItems: 'center', color: '#ffffff' }}
          >
            {selectedCorte ? (
              <>
                <span>Vender —</span>
                <Box component="span" sx={{ color: '#ef5350', ml: 1 }}>
                  {selectedCorte.nombre}
                </Box>
              </>
            ) : (
              <>
                <PointOfSaleRoundedIcon sx={{ mr: 1, color: '#81c784' }} />
                <span>Registrar venta</span>
              </>
            )}
          </Typography>

          <Typography variant="body2" sx={{ color: '#b0b0b0', fontSize: '0.92rem' }}>
            {!resSeleccionada
              ? 'Seleccioná una res para ver los cortes disponibles.'
              : !selectedCorte
                ? 'Elegí un corte con kilos disponibles para registrar la venta.'
                : 'Ingresá la cantidad vendida para calcular el ingreso.'}
          </Typography>

          <Divider sx={{ my: 1.8, borderColor: 'rgba(255,255,255,0.08)' }} />

          {!resSeleccionada ? (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <Typography variant="body2" fontWeight={500} sx={{ color: '#cfd8dc', fontSize: '0.95rem' }}>
                No hay una res seleccionada. Seleccione una para ver los cortes a vender.
              </Typography>
            </Paper>
          ) : !selectedCorte ? (
            !todosAgotados ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 1.75,
                  borderRadius: 3,
                  bgcolor: '#181818',
                  border: '1px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.3)',
                }}
              >
                <Box display="flex" flexWrap="wrap" flexDirection="row" gap={1}>
                  {cortesFiltrados
                    .filter((c) => c.kgVendido < c.kgTotal)
                    .map((c) => (
                      <Chip
                        key={c.id}
                        label={`${c.nombre} (${(c.kgTotal - c.kgVendido).toFixed(1)} kg)`}
                        onClick={() => setSelectedCorteId(c.id)}
                        sx={{
                          cursor: 'pointer',
                          bgcolor: '#141414',
                          color: '#f5f5f5',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          borderRadius: 2.5,
                          border: '1px solid rgba(255,255,255,0.14)',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            bgcolor: '#242424',
                            borderColor: 'rgba(129, 199, 132, 0.6)',
                            boxShadow: '0 0 14px rgba(129, 199, 132, 0.22)',
                            transform: 'translateY(-1px)',
                          },
                        }}
                      />
                    ))}
                </Box>
              </Paper>
            ) : (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: '#181818',
                  border: '1px solid rgba(129, 199, 132, 0.3)',
                }}
              >
                <Typography variant="body2" fontWeight={600} sx={{ color: '#81c784', fontSize: '0.95rem' }}>
                  Ya vendiste todos los cortes
                </Typography>
              </Paper>
            )
          ) : (
            <Box sx={{ bgcolor: 'transparent', width: '100%' }}>
              <Paper
                variant="outlined"
                sx={{
                  p: 1.5,
                  mb: 2,
                  borderRadius: 3,
                  bgcolor: '#181818',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Typography variant="body2" fontWeight={500} sx={{ color: '#cfd8dc', fontSize: '0.92rem' }}>
                  Disponible:{' '}
                  <Box component="span" sx={{ color: '#ffffff', fontWeight: 700 }}>
                    {parseFloat((Math.round(selectedCorte.kgRestante * 1000) / 1000).toFixed(3))} Kg
                  </Box>
                </Typography>
                <Typography variant="body2" fontWeight={600} sx={{ color: '#a5d6a7', fontSize: '0.92rem' }}>
                  {formatPesos(selectedCorte.precioPorKg)}/Kg
                </Typography>
              </Paper>

              <CampoNumerico
                label="Kilos vendidos"
                value={kgVenta}
                onChange={setKgVenta}
                maxEnteros={5}
                maxDecimales={3}
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    backgroundColor: '#141414',
                    color: '#ffffff',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' },
                    '&:hover fieldset': { borderColor: 'rgba(128, 203, 196, 0.55)' },
                    '&.Mui-focused': {
                      boxShadow: '0 0 14px rgba(128, 203, 196, 0.2)',
                    },
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScaleIcon fontSize="small" sx={{ color: '#80cbc4' }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography variant="caption" sx={{ color: '#9e9e9e' }}>
                          Kg
                        </Typography>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {kgVenta && parseFloat(kgVenta) > 0 && (
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 2,
                    p: 1.75,
                    borderRadius: 3,
                    bgcolor: '#141414',
                    border: '1px solid rgba(129, 199, 132, 0.35)',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.3)',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      bgcolor: '#212121',
                      borderColor: 'rgba(129, 199, 132, 0.65)',
                      boxShadow: '0 0 18px rgba(129, 199, 132, 0.22)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#b0b0b0', display: 'block', fontWeight: 600 }}>
                    Ingreso por esta venta
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="success.main" sx={{ mt: 0.25 }}>
                    {formatPesos(parseFloat(kgVenta) * selectedCorte.precioPorKg)}
                  </Typography>
                </Paper>
              )}
            </Box>
          )}
        </DialogContent>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

        <DialogActions
          sx={{
            display: 'flex',
            gap: 1.5,
            flexDirection: { xs: 'column-reverse', sm: 'column-reverse', md: 'row' },
            alignItems: 'stretch',
            justifyContent: 'flex-end',
            px: { xs: 2.2, sm: 3 },
            py: 2,
            bgcolor: '#1c1c1c',
            '& > :not(:first-of-type)': {
              ml: 0,
            },
          }}
        >
          <Button
            onClick={() => {
              setDialogOpen(false);
              setSelectedCorteId(null);
            }}
            size="large"
            sx={{
              fontSize: '0.98rem',
              fontWeight: 600,
              width: { xs: '100%', sm: '100%', md: selectedCorte ? '38%' : '100%' },
              borderRadius: 3,
              textTransform: 'none',
              backgroundColor: '#181818',
              border: '1px solid rgba(255,255,255,0.14)',
              boxShadow: 'none',
              color: '#e0e0e0',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: '#252525',
                borderColor: 'rgba(255,255,255,0.28)',
              },
            }}
          >
            {!resSeleccionada ? 'Aceptar' : 'Cancelar'}
          </Button>

          {selectedCorte && (
            <Button
              variant="contained"
              size="large"
              endIcon={!loadingVenta ? <ArrowForwardIcon fontSize="small" /> : undefined}
              onClick={handleConfirmarVenta}
              disabled={!selectedCorte || !kgVenta || parseFloat(kgVenta) <= 0 || loadingVenta}
              sx={{
                borderRadius: 3,
                color: '#ffffff',
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '0.98rem',
                width: { xs: '100%', sm: '100%', md: '62%' },
                boxShadow: '0 0 16px rgba(252, 0, 0, 0.35)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  boxShadow: '0 0 22px rgba(252, 0, 0, 0.5)',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              {loadingVenta ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={20} sx={{ color: '#ffffff' }} />
                  <span>Confirmando...</span>
                </Box>
              ) : (
                'Confirmar venta'
              )}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Seguimiento;
