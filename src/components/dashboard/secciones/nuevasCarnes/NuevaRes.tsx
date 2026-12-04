import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  InputAdornment,
  CircularProgress
} from "@mui/material";
import { useSnackbar } from "../../../../context/SnackbarContext";
import { useNuevaRes } from "../../hooks/registrarNuevaRes";
import type { ResData } from "../../types";
import AddIcon from "@mui/icons-material/Add";
import ScaleIcon from "@mui/icons-material/Scale";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import StorefrontIcon from "@mui/icons-material/Storefront";
import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

interface NuevaResProps {
  onIniciarDesposte?: (data: ResData) => void;
  onCancelar?: () => void;
}

const NuevaRes: React.FC<NuevaResProps> = ({ onIniciarDesposte, onCancelar }) => {
  const [proveedor, setProveedor] = useState("");
  const [fechaCompra, setFechaCompra] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [pesoKg, setPesoKg] = useState<string>("");
  const [precioPorKg, setPrecioPorKg] = useState<string>("");

  const { showSnackbar } = useSnackbar();
  const [isNuevaRes, setIsNuevaRes] = useState(false);
  const { guardarNuevaRes, loadingGuardarRes } = useNuevaRes(onIniciarDesposte);

  const peso = parseFloat(pesoKg) || 0;
  const precio = parseFloat(precioPorKg) || 0;
  const costoTotal = peso * precio;

  const formatPesos = (n: number) =>
    n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

  const canSubmit = proveedor.trim() !== "" && peso > 0 && precio > 0;

  //Manejo del agregado de la res
  const handleNuevaRes = async (e: any) => {
    e.preventDefault();
    setIsNuevaRes(true);

    const resultado = await guardarNuevaRes(proveedor, fechaCompra, peso, precio);

    if (!resultado.success) {
      setIsNuevaRes(false);
      showSnackbar(resultado.message, 'error');
      return;
    };

    setProveedor('');
    setFechaCompra(new Date().toISOString().split("T")[0]);
    setPesoKg('');
    setPrecioPorKg('');
    setIsNuevaRes(false);
    showSnackbar(resultado.message, 'success');
  };

  return (
    <Box
      component="form"
      onSubmit={handleNuevaRes}
      sx={{
        p: { xs: 2, sm: 3 },
        bgcolor: '#1c1c1c',
        color: '#ffffff',
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          pb: 1.5,
          bgcolor: '#1c1c1c',
        }}
      >
        <Typography
          variant="h5"
          mb={0.5}
          fontWeight={700}
          sx={{ display: 'flex', alignItems: 'center', color: '#ffffff' }}
        >
          <AddIcon fontSize="medium" sx={{ mr: 1, color: '#ef5350' }} />
          Nueva res
        </Typography>
        <Typography variant="body2" sx={{ fontSize: '0.95rem', color: '#b0b0b0' }}>
          Registrá los datos de la compra para iniciar el desposte.
        </Typography>
      </Box>

      <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.08)' }} />

      <Paper
        variant="outlined"
        sx={{
          borderRadius: 3,
          mb: 2.5,
          p: { xs: 1.5, sm: 2 },
          bgcolor: '#181818',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.3)',
        }}
      >
        <Typography
          variant="overline"
          sx={{
            color: '#b0b0b0',
            fontWeight: 700,
            letterSpacing: '0.06em',
            display: 'block',
          }}
        >
          Datos de la compra
        </Typography>

        <Box display="flex" flexDirection="column" gap={2} mt={1.5}>
          <Box
            display="flex"
            flexDirection={{ xs: 'column', sm: 'column', md: 'row', lg: 'row', xl: 'column' }}
            gap={2}
          >
            <TextField
              label="Proveedor"
              value={proveedor}
              onChange={(e) => setProveedor(e.target.value)}
              placeholder="Ej: Frigorífico Don Pedro"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#141414',
                  color: '#ffffff',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' },
                  '&:hover fieldset': { borderColor: 'rgba(144, 202, 249, 0.55)' },
                  '&.Mui-focused': {
                    boxShadow: '0 0 14px rgba(144, 202, 249, 0.2)',
                  },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <StorefrontIcon fontSize="small" sx={{ color: '#90caf9' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              label="Fecha de compra"
              type="date"
              value={fechaCompra}
              onChange={(e) => setFechaCompra(e.target.value)}
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#141414',
                  color: '#ffffff',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' },
                  '&:hover fieldset': { borderColor: 'rgba(206, 147, 216, 0.55)' },
                  '&.Mui-focused': {
                    boxShadow: '0 0 14px rgba(206, 147, 216, 0.2)',
                  },
                },
                '& input[type="date"]::-webkit-calendar-picker-indicator': {
                  filter: 'invert(1)',
                  cursor: 'pointer',
                  transform: 'scale(1.15)',
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EditCalendarIcon fontSize="small" sx={{ color: '#ce93d8' }} />
                    </InputAdornment>
                  ),
                },
                inputLabel: { shrink: true },
              }}
            />
          </Box>

          <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
            <TextField
              label="Peso total"
              type="number"
              value={pesoKg}
              onChange={(e) => setPesoKg(e.target.value)}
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

            <TextField
              label="Precio por kg"
              type="number"
              value={precioPorKg}
              onChange={(e) => setPrecioPorKg(e.target.value)}
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#141414',
                  color: '#ffffff',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' },
                  '&:hover fieldset': { borderColor: 'rgba(165, 214, 167, 0.55)' },
                  '&.Mui-focused': {
                    boxShadow: '0 0 14px rgba(165, 214, 167, 0.2)',
                  },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <AttachMoneyIcon fontSize="small" sx={{ color: '#a5d6a7' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography variant="caption" sx={{ color: '#9e9e9e' }}>
                        $/Kg
                      </Typography>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 3,
          mb: 2.5,
          bgcolor: costoTotal > 0 ? '#141414' : '#181818',
          border:
            costoTotal > 0
              ? '1px solid rgba(255, 183, 77, 0.25)'
              : '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
          transition: 'all 0.25s ease',
          '&:hover': {
            backgroundColor: '#212121',
            borderColor: 'rgba(255, 183, 77, 0.55)',
            boxShadow: '0 0 18px rgba(255, 183, 77, 0.2)',
            transform: 'translateY(-2px)',
          },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" gap={1.5}>
          <Box>
            <Typography
              variant="overline"
              sx={{ color: '#b0b0b0', fontWeight: 700, letterSpacing: '0.06em' }}
            >
              Costo total de la res
            </Typography>
            <Typography
              variant="h4"
              fontWeight={700}
              sx={{
                color: costoTotal > 0 ? '#ffcc80' : 'rgba(255,255,255,0.3)',
                fontSize: { xs: '1.6rem', sm: '2rem' },
              }}
            >
              {costoTotal > 0 ? formatPesos(costoTotal) : '—'}
            </Typography>
          </Box>

          {peso > 0 && precio > 0 && (
            <Box textAlign="right">
              <Typography variant="caption" sx={{ color: '#cfd8dc', fontWeight: 500 }}>
                {peso} kg × {formatPesos(precio)}/kg
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />

      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          flexDirection: { xs: 'column-reverse', sm: 'column-reverse', md: 'row' },
          alignItems: 'stretch',
          justifyContent: 'flex-end',
          bgcolor: '#1c1c1c',
          '& > :not(:first-of-type)': {
            ml: 0,
          },
        }}
      >

        <Button
          variant="contained"
          onClick={onCancelar}
          size="large"
          fullWidth
          sx={{
            fontSize: '0.98rem',
            fontWeight: 600,
            borderRadius: 3,
            textTransform: 'none',
            width: { xs: '100%', sm: '100%', md: '50%' },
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
          Cancelar
        </Button>

        <Button
          variant="contained"
          size="large"
          type="submit"
          fullWidth
          disabled={!canSubmit || isNuevaRes || loadingGuardarRes}
          sx={{
            borderRadius: 3,
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '0.98rem',
            width: { xs: '100%', sm: '100%', md: '70%' },
            boxShadow: '0 0 16px rgba(252, 0, 0, 0.35)',
            transition: 'all 0.25s ease',
            '&:hover': {
              boxShadow: '0 0 22px rgba(252, 0, 0, 0.5)',
              transform: 'translateY(-1px)',
            },
          }}
        >
          {loadingGuardarRes ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} sx={{ color: '#ffffff' }} />
              <span>Iniciando...</span>
            </Box>
          ) : (
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              <span>Iniciar desposte</span>
              <ArrowForwardIcon fontSize="small" />
            </Box>
          )}
        </Button>
      </Box>
    </Box>
  );
};

export default NuevaRes;
