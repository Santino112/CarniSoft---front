import React, { useState, useEffect, type ChangeEvent, type MouseEvent } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  IconButton,
  LinearProgress,
  Chip,
  InputAdornment,
  Dialog,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  Alert,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  TablePagination,
  Tooltip
} from "@mui/material";
import NuevaRes from "../nuevasCarnes/NuevaRes";
import { DialogEliminarRes } from "./elements/DialogEliminarRes";
import { useTheme } from '@mui/material/styles';
import { useGuardarDesposte } from "../../hooks/desposte";
import { useHistorialReses } from "../../hooks/historialReses";
import { useFiltrarCortes } from "../../hooks/filtrarCortes";
import { useBorrarRes } from "../../hooks/eliminarRes";
import type { ResData, CortesNuevos, ResHistorial } from "../../types";
import ContentCutRoundedIcon from '@mui/icons-material/ContentCutRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import ScaleIcon from '@mui/icons-material/Scale';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';

//paginacion de la tabla
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import LastPageIcon from '@mui/icons-material/LastPage';
import { CampoNumerico } from "../../../../shared/components/CampoNumerico";

interface DesposteProps {
  onGuardar?: (cortes: CortesNuevos[]) => void;
};

//TODO: Esto es parte de la paginacion de la tabla
interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: MouseEvent<HTMLButtonElement>, newPage: number) => void;
}

function CustomPaginationActions({
  count,
  page,
  rowsPerPage,
  onPageChange,
}: TablePaginationActionsProps) {
  const theme = useTheme();
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  const handleFirstPageButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, lastPage);
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="primera página"
        size="small"
        sx={{ color: '#e0e0e0', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
      >
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="página anterior"
        size="small"
        sx={{ color: '#e0e0e0', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
      >
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= lastPage}
        aria-label="página siguiente"
        size="small"
        sx={{ color: '#e0e0e0', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= lastPage}
        aria-label="última página"
        size="small"
        sx={{ color: '#e0e0e0', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
};


const CORTES_SUGERIDOS = [
  "Asado", "Vacío", "Cuadril", "Lomo", "Bife ancho",
  "Bife angosto", "Nalga", "Peceto", "Paleta", "Osobuco",
  "Matambre", "Tapa de asado", "Recorte", "Hueso",
];

let nextId = 1;

const Desposte: React.FC<DesposteProps> = () => {
  const [resActual, setResActual] = useState<ResData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogBorrarResOpen, setDialogBorrarResOpen] = useState(false);
  const [mermaVendible, setMermaVendible] = useState(false);
  const [cortes, setCortes] = useState<CortesNuevos[]>([]);
  const { reses, loadingReses, refetchReses } = useHistorialReses();
  const { eliminarRes, loadingBorrar } = useBorrarRes(refetchReses);
  const [resABorrar, setResABorrar] = useState<ResHistorial | null>(null)
  const { cortesFiltrados, filtrarCortes, limpiarCortes, loadingCortes } = useFiltrarCortes();
  //TODO: Variables de calculo
  const pesoTotal = resActual?.pesoKg ?? 0;
  const costoTotal = resActual ? resActual?.pesoKg * resActual?.precioPorKg : 0;
  const formatPesos = (n: number) =>
    n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
  const aMilesimas = (n: number) => Math.round(n * 1000);
  const totalKgAsignados = cortes.reduce((sum, c) => sum + (c.kg || 0), 0);
  const hayRes = !!resActual && pesoTotal > 0;
  const todoAsignado = hayRes && aMilesimas(totalKgAsignados) >= aMilesimas(pesoTotal);

  const excedePeso = aMilesimas(totalKgAsignados) > aMilesimas(pesoTotal);
  const mermaKg = Math.max(aMilesimas(pesoTotal) - aMilesimas(totalKgAsignados), 0) / 1000;
  //const mermaPct = pesoTotal > 0 ? (mermaKg / pesoTotal) * 100 : 0;
  const progresoAsignado = pesoTotal > 0 ? Math.min((totalKgAsignados / pesoTotal) * 100, 100) : 0;
  const ingresoTotal = cortes.reduce((sum, c) => sum + (c.kg || 0) * (c.precio_por_kg || 0), 0);
  const costoRealPorKg = totalKgAsignados > 0 ? costoTotal / totalKgAsignados : 0;
  const { guardarDesposte, loadingDesposte } = useGuardarDesposte();

  //TODO: Variables para la busqueda en la tabla
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [busquedaProveedor, setBusquedaProveedor] = useState('');

  const resesFiltradas = reses.filter((r) =>
    r.proveedor.toLowerCase().includes(busquedaProveedor.trim().toLowerCase())
  );

  const resesPaginadas =
    rowsPerPage > 0
      ? resesFiltradas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      : resesFiltradas;

  const handleChangePage = (_event: MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  //TODO: Esto lo que hace es formatear la fecha que viene de supabase a algo entendible
  const formatearFecha = (fechaTexto: any) => {
    if (!fechaTexto || fechaTexto === '-/-') return '-/-';

    const fecha = new Date(fechaTexto);
    if (isNaN(fecha.getTime())) return '-/-';

    return fecha.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC'
    });
  };

  const handleGuardar = async (cortes: CortesNuevos[]) => {
    if (!resActual?.id) return;

    const exito = await guardarDesposte(resActual.id, cortes, mermaVendible ? 0 : Math.max(mermaKg, 0));

    if (exito) {
      finalizarDesposte()
    };
  };

  const handleCargarRes = async (res: ResHistorial) => {
    const resData = {
      id: res.id,
      proveedor: res.proveedor,
      fecha: res.fecha_compra,
      pesoKg: res.peso_total,
      precioPorKg: res.precio_kg
    };
    setResActual(resData);
    localStorage.setItem('desposte_resActual', JSON.stringify(resData));

    filtrarCortes(res.id);
  };

  const handleAbrirBorrar = (res: ResHistorial) => {
    setResABorrar(res);
    setDialogBorrarResOpen(true);
  };

  const handleConfirmarBorrar = async () => {
    if (!resABorrar) return;
    const exito = await eliminarRes(resABorrar.id);
    if (exito) {
      if (resActual?.id === resABorrar.id) finalizarDesposte();
      setDialogBorrarResOpen(false);
      setResABorrar(null);
    }
  };

  const resYaDespostada = resActual ?
    reses.find(r => r.id === resActual.id)?.despostada ?? false
    : false;
  const mostrarCompleto = hayRes && (todoAsignado || resYaDespostada);

  useEffect(() => {
    if (resActual) {
      localStorage.setItem('desposte_resActual_${user.id}', JSON.stringify(resActual));
    }
  }, [resActual]);

  useEffect(() => {
    if (resActual?.id) {
      filtrarCortes(resActual.id)
    }
  }, [resActual])

  useEffect(() => {
    const resGuardada = localStorage.getItem('desposte_resActual_${user.id}');

    if (resGuardada) setResActual(JSON.parse(resGuardada));
  }, []);

  const finalizarDesposte = () => {
    localStorage.removeItem('desposte_resActual_${user.id}');
    localStorage.removeItem('desposte_corte_${user.id}');
    setResActual(null);
    limpiarCortes();
    refetchReses();
  };

  //TODO: Estas son las validaciones que tiene el boton de guardar de desposte para habilitarse.
  const puedeGuardar =
    !resYaDespostada &&
    !loadingDesposte &&
    totalKgAsignados > 0 &&
    !excedePeso &&
    (mermaVendible ? todoAsignado : true);

  //TODO: Manejador para añadir o no el texfield de merma al array de cortes al clickear el check.
  const handleToggleMerma = (checked: boolean) => {
    setMermaVendible(checked);
    if (checked) {
      if (!cortes.some((c) => c.nombre === "Merma")) addCorte("Merma");
    } else {
      setCortes((prev) => prev.filter((c) => c.nombre !== "Merma"));
    }
  };

  const addCorte = (nombre = "") => {
    setCortes((prev) => [...prev, { id: nextId++, nombre, kg: 0, precio_por_kg: 0 }]);
  };

  const removeCorte = (id: number | string) => {
    setCortes((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCorte = (id: number | string, field: keyof CortesNuevos, value: string | number) => {
    setCortes((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  useEffect(() => {
    if (cortesFiltrados.length > 0) {
      setCortes(cortesFiltrados.map(c => ({
        id: c.id,
        nombre: c.nombre,
        kg: c.kgTotal,
        precio_por_kg: c.precioPorKg,
      })))
    } else {
      setCortes([{ id: nextId++, nombre: "Asado", kg: 0, precio_por_kg: 0 }]);
    };
  }, [cortesFiltrados]);

  const handleIniciarDesposte = (data: ResData) => {
    setResActual(data);
    setDialogOpen(false);
    refetchReses();
  };

  const progresoColor =
    progresoAsignado > 100 ? "error" : progresoAsignado > 85 ? "success" : "primary";

  const BoxTitutloUltimaRes = ({ isMobile = false }) => (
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
        Última res cargada
      </Typography>
    </Stack>
  );

  const TextoDeDespotada = ({ isMobile = false }) => {
    return resYaDespostada && (
      <Stack sx={{
        display: isMobile ? { xs: "flex", md: "none" } : { xs: "none", md: "flex" },
        m: 0,
        textAlign: 'center'
      }}
      >
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '1rem', mt: { xs: 1.5, sm: 0, md: 0 } }}>
          Esta res ya fue despostada
        </Typography>
      </Stack>
    );
  }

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
            <ContentCutRoundedIcon fontSize='small' sx={{ mr: 1, color: "#ff8a80" }} />Desposte
          </Typography>
          <Typography variant="body2">
            Desposta y asigna
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon fontSize="small" />}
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
          Agregar Nueva res
        </Button>
      </Box>
      <Box mt={3} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="overline" fontWeight={600}>
            Historial de reses compradas
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'none', md: 'block' } }}>
          <Typography variant="overline" fontWeight={600}>
            Última res cargada
          </Typography>
        </Box>
      </Box>
      <Stack flexDirection={{ xs: 'column', sm: 'column', md: 'column', lg: 'column', xl: 'row' }} gap={2} sx={{ mb: 2.2, width: '100%' }}>
        <Paper
          variant="outlined"
          sx={{
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            width: '100%',
            minWidth: 0,
            overflow: 'hidden',
            backgroundColor: '#1c1c1c',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Box
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1.5,
              backgroundColor: '#171717',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                color: '#ffffff',
                textAlign: { xs: 'center', sm: 'left' },
              }}
            >
              Buscar por nombre de proveedor
            </Typography>

            <TextField
              size="small"
              value={busquedaProveedor}
              onChange={(e) => {
                setBusquedaProveedor(e.target.value);
                setPage(0);
              }}
              placeholder="Escribí el nombre del proveedor..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ color: 'rgba(255,255,255,0.45)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: '100%', sm: 320 },
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#141414',
                  color: '#ffffff',
                  '& fieldset': {
                    borderColor: 'rgba(255,255,255,0.14)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255,255,255,0.28)',
                  },
                },
              }}
            />
          </Box>

          <TableContainer sx={{ maxHeight: 405, minHeight: 160 }}>
            <Table stickyHeader aria-label="tabla de reses">
              <TableHead>
                <TableRow>
                  {[
                    'Proveedor',
                    'Fecha de compra',
                    'Peso total',
                    'Precio por kg',
                    'Costo total',
                    'Estado',
                    'Funciones',
                  ].map((col) => (
                    <TableCell
                      key={col}
                      align="center"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.82rem',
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
                {loadingReses ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ border: 'none', py: 7 }}>
                      <CircularProgress size={42} sx={{ color: '#ffffff' }} />
                    </TableCell>
                  </TableRow>
                ) : resesPaginadas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ border: 'none', py: 6 }}>
                      <Typography variant="body2" sx={{ color: '#b0b0b0', fontSize: '0.95rem' }}>
                        {busquedaProveedor
                          ? 'No se encontraron reses para ese proveedor.'
                          : 'Todavía no tenés reses cargadas. Cargá una para verla aquí.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  resesPaginadas.map((r) => {
                    const totalCorte = r.peso_total * r.precio_kg;
                    console.log('desposte item:', r.id, r.fecha_compra, r.fecha_compra);
                    return (
                      <TableRow
                        key={r.id}
                        hover
                        sx={{
                          '& td': {
                            borderBottom: '1px solid rgba(255,255,255,0.06)',
                            py: 1.5,
                            color: '#f5f5f5',
                            whiteSpace: 'nowrap',
                          },
                          '&:last-child td': {
                            borderBottom: 'none',
                          },
                          '&.MuiTableRow-hover:hover': {
                            backgroundColor: 'rgba(255,255,255,0.04)',
                          },
                        }}
                      >
                        <TableCell align="center">
                          <Typography fontWeight={600} sx={{ color: '#ffffff' }}>
                            {r.proveedor}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" sx={{ color: '#d4d4d4' }}>
                            {formatearFecha(r.fecha_compra)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{r.peso_total} Kg</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{formatPesos(r.precio_kg)}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography fontWeight={600} sx={{ color: '#ffffff' }}>
                            {formatPesos(totalCorte)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            size="small"
                            label={r.despostada ? 'Despostada' : 'No despostada'}
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              backgroundColor: r.despostada
                                ? 'rgba(46, 125, 50, 0.2)'
                                : 'rgba(237, 108, 2, 0.18)',
                              color: r.despostada ? '#66bb6a' : '#ffa726',
                              border: r.despostada
                                ? '1px solid rgba(102, 187, 106, 0.35)'
                                : '1px solid rgba(255, 167, 38, 0.35)',
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0.75 }}>
                            <Tooltip title="Volver a cargar">
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => handleCargarRes(r)}
                                sx={{
                                  minWidth: 38,
                                  px: 1,
                                  borderRadius: 2.5,
                                  textTransform: 'none',
                                }}
                              >
                                <ReplayRoundedIcon fontSize="small" />
                              </Button>
                            </Tooltip>
                            <Tooltip title="Eliminar">
                              <Button
                                size="small"
                                variant="contained"
                                color="error"
                                onClick={() => handleAbrirBorrar(r)}
                                sx={{
                                  minWidth: 38,
                                  px: 1,
                                  borderRadius: 2.5,
                                  textTransform: 'none',
                                }}
                              >
                                <DeleteRoundedIcon fontSize="small" />
                              </Button>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={resesFiltradas.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, { label: 'Todas', value: -1 }]}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
            }
            ActionsComponent={CustomPaginationActions}
            sx={{
              color: '#d4d4d4',
              backgroundColor: '#171717',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              '& .MuiTablePagination-selectIcon': {
                color: '#d4d4d4',
              },
              '& .MuiSelect-select': {
                color: '#ffffff',
              },
            }}
          />
        </Paper>
        <BoxTitutloUltimaRes isMobile={true} />
        <Box display="flex" gap={1} flexWrap="wrap">
          <Stack flexDirection={'row'} gap={1} flexWrap="wrap" sx={{ width: '100%', minWidth: 200 }}>
            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                borderRadius: 3,
                backgroundColor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                minWidth: 200,
                p: 2,
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(144, 202, 249, 0.55)',
                  boxShadow: '0 0 18px rgba(144, 202, 249, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}>
                <LocalShippingRoundedIcon sx={{ mr: 1, color: '#90caf9' }} /> Proveedor
              </Typography>
              <Typography fontWeight={700} sx={{ fontSize: { xs: '1.2rem' }, color: '#e3f2fd' }}>
                {resActual?.proveedor || '-/-'}
              </Typography>
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                borderRadius: 3,
                backgroundColor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                minWidth: 202,
                p: 2,
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(128, 203, 196, 0.55)',
                  boxShadow: '0 0 18px rgba(128, 203, 196, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}>
                <ScaleIcon sx={{ mr: 1, color: '#80cbc4' }} /> Peso total
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#e0f2f1' }}>
                {resActual?.pesoKg || '-/-'} Kg
              </Typography>
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                borderRadius: 3,
                backgroundColor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                minWidth: 170,
                p: 2,
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(165, 214, 167, 0.55)',
                  boxShadow: '0 0 18px rgba(165, 214, 167, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}>
                <PaymentsRoundedIcon sx={{ mr: 1, color: '#a5d6a7' }} /> Precio/Kg
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#e8f5e9' }}>
                {resActual ? formatPesos(resActual?.precioPorKg) : '-/-'}
              </Typography>
            </Paper>
          </Stack>

          <Stack flexDirection={'row'} gap={1} sx={{ width: '100%' }}>
            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                borderRadius: 3,
                backgroundColor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                p: 2,
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(255, 183, 77, 0.6)',
                  boxShadow: '0 0 18px rgba(255, 183, 77, 0.25)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}>
                <ReceiptLongRoundedIcon sx={{ mr: 1, color: '#ffb74d' }} /> Costo total
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#ffcc80' }}>
                {formatPesos(costoTotal) || '-/-'}
              </Typography>
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                borderRadius: 3,
                backgroundColor: '#181818',
                border: '1px solid rgba(255,255,255,0.08)',
                p: 2,
                transition: 'all 0.25s ease',
                '&:hover': {
                  backgroundColor: '#212121',
                  borderColor: 'rgba(206, 147, 216, 0.55)',
                  boxShadow: '0 0 18px rgba(206, 147, 216, 0.22)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1, display: 'flex', alignItems: 'center', color: '#cfd8dc' }}>
                <EventRoundedIcon sx={{ mr: 1, color: '#ce93d8' }} /> Fecha compra
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#f3e5f5' }}>
                {formatearFecha(resActual?.fecha || '-/-')}
              </Typography>
            </Paper>
          </Stack>
        </Box>
      </Stack>
      <Box mt={2}>
        <Typography variant="overline" fontWeight={600}>
          Seguimiento de la merma obtenida
        </Typography>
      </Box>
      <Paper variant="outlined" sx={{ borderRadius: 3, mb: 2, backgroundColor: 'transparent', border: 'none' }}>
        <Stack flexDirection={'row'} gap={1} flexWrap="wrap" sx={{ width: '100%', minWidth: 200, mb: 1.8 }}>
          <Paper
            variant="outlined"
            sx={{
              flex: 1,
              minWidth: 160,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
              borderRadius: 3,
              backgroundColor: '#181818',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
              p: 2,
              transition: 'all 0.25s ease',
              '&:hover': {
                backgroundColor: '#212121',
                borderColor: 'rgba(129, 199, 132, 0.55)',
                boxShadow: '0 0 18px rgba(129, 199, 132, 0.22)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: '#cfd8dc' }}>
              Kilos asignados
            </Typography>
            {loadingCortes ? (
              <CircularProgress size={20} sx={{ color: '#ffffff', marginTop: '1px' }} />
            ) : !hayRes ? (
              <Typography fontWeight={700} sx={{ fontSize: '1.1rem', color: '#ffffff' }}>
                -/-
              </Typography>
            ) : (
              <Typography
                fontWeight={700}
                color={mostrarCompleto ? 'success.main' : '#e8f5e9'}
                sx={{ fontSize: '1.1rem' }}
              >
                {mostrarCompleto ? '¡Todo asignado!' : `${totalKgAsignados.toFixed(1)} kg`}
              </Typography>
            )}
          </Paper>

          <Paper
            variant="outlined"
            sx={{
              flex: 1,
              minWidth: 160,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
              borderRadius: 3,
              backgroundColor: '#181818',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
              p: 2,
              transition: 'all 0.25s ease',
              '&:hover': {
                backgroundColor: '#212121',
                borderColor: 'rgba(255, 183, 77, 0.6)',
                boxShadow: '0 0 18px rgba(255, 183, 77, 0.25)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: '#cfd8dc' }}>
              Merma estimada
            </Typography>
            {loadingCortes ? (
              <CircularProgress size={22} sx={{ color: '#ffffff', marginTop: '1px' }} />
            ) : !hayRes ? (
              <Typography fontWeight={700} sx={{ fontSize: '1.2rem', color: '#ffffff' }}>
                -/-
              </Typography>
            ) : mostrarCompleto ? (
              <Typography fontWeight={700} color="success.main" sx={{ fontSize: '1.1rem' }}>
                ¡Todo asignado!
              </Typography>
            ) : (
              <Typography fontWeight={700} sx={{ color: '#ffcc80', fontSize: '1.2rem' }}>
                {mermaKg % 1 === 0 ? mermaKg : mermaKg.toFixed(3)} kg
              </Typography>
            )}
          </Paper>
        </Stack>

        <Box
          mb={0.5}
          sx={{
            p: 2,
            borderRadius: 3,
            backgroundColor: '#181818',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            transition: 'background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease',
            '&:hover': {
              backgroundColor: '#212121',
              borderColor: 'rgba(255,255,255,0.16)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
              transform: 'translateY(-1px)',
            },
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" sx={{ color: '#cfd8dc', fontWeight: 600 }}>
              Kilos asignados sobre el total
            </Typography>
            {loadingCortes ? (
              <CircularProgress
                size={16}
                sx={{
                  color: '#ffffff',
                  mr: 0.5,
                }}
              />
            ) : (
              <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 700, fontSize: '0.82rem' }}>
                {progresoAsignado.toFixed(0)}%
              </Typography>
            )}
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(progresoAsignado, 100)}
            color={progresoColor}
            sx={{
              height: 10,
              borderRadius: 5,
              backgroundColor: 'rgba(255,255,255,0.1)',
            }}
          />
        </Box>

      </Paper>
      <Box mt={2}>
        <Typography variant="overline" fontWeight={600}>
          Cortes obtenidos
        </Typography>
      </Box>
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
          mb: 2,
        }}
      >
        <TableContainer sx={{ maxHeight: 420, minHeight: 120 }}>
          <Table stickyHeader aria-label="tabla de cortes">
            <TableHead>
              <TableRow>
                {[
                  { label: 'Nombre del corte', align: 'left' as const },
                  { label: 'Kg obtenidos', align: 'center' as const },
                  { label: 'Precio venta ($/kg)', align: 'center' as const },
                  { label: 'Ingreso', align: 'right' as const },
                  { label: '', align: 'center' as const },
                ].map((col, idx) => (
                  <TableCell
                    key={col.label || `col-${idx}`}
                    align={col.align}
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
                    {col.label}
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
              ) : (
                cortes.map((corte) => {
                  const ingreso = (corte.kg || 0) * (corte.precio_por_kg || 0);
                  const esPorDebajoCosto =
                    corte.precio_por_kg > 0 && corte.precio_por_kg < costoRealPorKg;

                  return (
                    <TableRow
                      key={corte.id}
                      hover
                      sx={{
                        '& td': {
                          borderBottom: '1px solid rgba(255,255,255,0.06)',
                          py: 1.25,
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
                      <TableCell align="left" sx={{ minWidth: 170 }}>
                        <TextField
                          value={corte.nombre}
                          disabled={resYaDespostada || !hayRes}
                          onChange={(e) => updateCorte(corte.id, 'nombre', e.target.value)}
                          placeholder="Nombre del corte"
                          size="small"
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2.5,
                              backgroundColor: '#141414',
                              color: '#ffffff',
                              '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                              '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.25)' },
                            },
                          }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        <CampoNumerico
                          value={corte.kg}
                          onChange={(_, numero) => updateCorte(corte.id, 'kg', numero)}
                          maxEnteros={5}
                          maxDecimales={3}
                          disabled={resYaDespostada || !hayRes}
                          placeholder="0"
                          size="small"
                          sx={{
                            width: 105,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2.5,
                              backgroundColor: '#141414',
                              color: '#ffffff',
                              '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                              '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.25)' },
                            },
                          }}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Typography variant="caption" sx={{ color: '#9e9e9e' }}>Kg</Typography>
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        <CampoNumerico
                          value={corte.precio_por_kg}
                          onChange={(_, numero) => updateCorte(corte.id, 'precio_por_kg', numero)}
                          maxEnteros={6}
                          maxDecimales={2}
                          disabled={resYaDespostada || !hayRes}
                          placeholder="0"
                          size="small"
                          error={esPorDebajoCosto}
                          sx={{
                            width: 120,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2.5,
                              backgroundColor: '#141414',
                              color: '#ffffff',
                              '& fieldset': {
                                borderColor: esPorDebajoCosto
                                  ? undefined
                                  : 'rgba(255,255,255,0.12)',
                              },
                              '&:hover fieldset': {
                                borderColor: esPorDebajoCosto
                                  ? undefined
                                  : 'rgba(255,255,255,0.25)',
                              },
                            },
                          }}

                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Typography variant="caption" sx={{ color: '#9e9e9e' }}>$</Typography>
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color={ingreso > 0 ? 'success.main' : 'text.disabled'}
                          sx={{ fontSize: '0.98rem' }}
                        >
                          {ingreso > 0 ? formatPesos(ingreso) : '—'}
                        </Typography>
                      </TableCell>

                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => removeCorte(corte.id)}
                          disabled={cortes.length === 1 || resYaDespostada}
                          sx={{
                            color: '#b0b0b0',
                            borderRadius: 2,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              color: '#ef5350',
                              backgroundColor: 'rgba(239, 83, 80, 0.12)',
                            },
                          }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

        <Box px={2.5} pt={1.5} sx={{ backgroundColor: '#171717' }}>
          <FormControlLabel
            disabled={!hayRes}
            control={
              <Checkbox
                checked={mermaVendible}
                onChange={(e) => handleToggleMerma(e.target.checked)}
                disabled={resYaDespostada}
                sx={{
                  color: 'rgba(255,255,255,0.45)',
                  '&.Mui-checked': {
                    color: '#ef4444',
                  },
                }}
              />
            }
            label={
              <Typography variant="body2" sx={{ color: '#b0b0b0', fontWeight: 500 }}>
                Habilitar para cargar merma a vender
              </Typography>
            }
          />
        </Box>

        <Box p={2.5} pt={1} sx={{ backgroundColor: '#171717' }}>
          <Typography
            variant="body2"
            display="block"
            mb={1.5}
            sx={{
              color: '#b0b0b0',
              fontWeight: 600,
              fontSize: '0.78rem',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            Cortes frecuentes
          </Typography>

          <Box display="flex" flexWrap="wrap" gap={1}>
            {CORTES_SUGERIDOS.filter(
              (s) => !cortes.find((c) => c.nombre.toLowerCase() === s.toLowerCase())
            ).map((s) => (
              <Chip
                key={s}
                label={s}
                size="small"
                disabled={
                  resYaDespostada ||
                  Math.round(totalKgAsignados * 1000) >= Math.round(pesoTotal * 1000) ||
                  loadingDesposte
                }
                onClick={() => addCorte(s)}
                icon={<AddIcon />}
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  backgroundColor: '#1c1c1c',
                  color: '#e0e0e0',
                  borderColor: 'rgba(255,255,255,0.14)',
                  transition: 'all 0.2s ease',
                  '& .MuiChip-icon': {
                    color: '#90caf9',
                  },
                  '&:hover': {
                    backgroundColor: '#242424',
                    borderColor: 'rgba(144, 202, 249, 0.55)',
                    boxShadow: '0 0 12px rgba(144, 202, 249, 0.2)',
                    transform: 'translateY(-1px)',
                  },
                }}
              />
            ))}
          </Box>

          <Button
            startIcon={<AddIcon />}
            disabled={
              resYaDespostada ||
              Math.round(totalKgAsignados * 1000) >= Math.round(pesoTotal * 1000) ||
              loadingDesposte
            }
            onClick={() => addCorte()}
            sx={{
              mt: 2,
              px: 2,
              py: 0.9,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              borderRadius: 3,
              color: '#ff8a80',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              transition: 'all 0.25s ease',
              '&:hover': {
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                borderColor: 'rgba(239, 68, 68, 0.65)',
                boxShadow: '0 0 16px rgba(239, 68, 68, 0.25)',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Agregar corte personalizado
          </Button>
        </Box>
      </Paper>

      {
        costoRealPorKg > 0 && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 3, boxShadow: 4, fontSize: '1rem' }}>
            El costo real por kg de esta res es <strong>{formatPesos(costoRealPorKg)}/Kg</strong>.
            Los cortes con precio de venta por debajo de este valor generan pérdida.
          </Alert>
        )
      }

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.75, sm: 2.2 },
          borderRadius: 3,
          mb: { xs: 3.5, sm: 3, md: 0 },
          backgroundColor: '#181818',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
          '&:hover': {
            borderColor: 'rgba(255,255,255,0.16)',
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
            minWidth: 0,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              fontWeight={600}
              noWrap
              sx={{
                color: '#b0b0b0',
                fontSize: { xs: '0.78rem', sm: '0.875rem' },
                mb: 0.5,
              }}
            >
              Ingreso potencial total
            </Typography>

            {loadingCortes ? (
              <Box sx={{ display: 'flex', alignItems: 'center', py: 0.5 }}>
                <CircularProgress size={26} sx={{ color: '#ffffff' }} />
              </Box>
            ) : (
              <>
                <Typography
                  fontWeight={700}
                  noWrap
                  color={ingresoTotal >= costoTotal ? 'success.main' : 'error.main'}
                  sx={{
                    fontSize: { xs: '1.15rem', sm: '1.35rem', md: '1.5rem' },
                    lineHeight: 1.2,
                  }}
                >
                  {ingresoTotal > 0 ? formatPesos(ingresoTotal) : '—'}
                </Typography>

                {ingresoTotal > 0 && (
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    noWrap
                    display="block"
                    sx={{
                      mt: 0.4,
                      color: ingresoTotal >= costoTotal ? '#81c784' : '#ef9a9a',
                      fontSize: { xs: '0.72rem', sm: '0.78rem' },
                    }}
                  >
                    {ingresoTotal >= costoTotal
                      ? `Ganancia potencial: ${formatPesos(ingresoTotal - costoTotal)}`
                      : `Pérdida potencial: ${formatPesos(ingresoTotal - costoTotal)}`}
                  </Typography>
                )}
              </>
            )}
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <TextoDeDespotada isMobile={false} />
          </Box>

          <Button
            variant="contained"
            size="large"
            disabled={!puedeGuardar || loadingDesposte}
            onClick={() => handleGuardar(cortes)}
            startIcon={!loadingDesposte ? <CheckCircleOutlineIcon /> : undefined}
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
            {loadingDesposte ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={18} sx={{ color: '#ffffff' }} />
                <span>Guardando...</span>
              </Box>
            ) : (
              'Guardar'
            )}
          </Button>
        </Box>

        <Box sx={{ mt: 1 }}>
          <TextoDeDespotada isMobile={true} />
        </Box>
      </Paper>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, backgroundColor: '#141414', border: 'none' } }}
        fullWidth
        maxWidth="sm"
      >
        <DialogContent sx={{ p: 0, border: 'none' }}>
          <NuevaRes onIniciarDesposte={handleIniciarDesposte} onCancelar={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      <DialogEliminarRes
        dialogBorrarResOpen={dialogBorrarResOpen}
        setDialogBorrarResOpen={setDialogBorrarResOpen}
        proveedor={resABorrar?.proveedor}
        loading={loadingBorrar}
        onConfirmar={handleConfirmarBorrar}
      />
    </Box >
  );
};




export default Desposte;
