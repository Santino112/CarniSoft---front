import {
    Box,
    Typography,
    Button,
    Paper,
    Stack,
    CircularProgress,
} from "@mui/material";
import { TopCortesPie } from "../../utils/graficas/Charts-pie";
import { GananciaPorProveedor } from '../../utils/graficas/Charts-barsProv';
import { IngresosPorPeriodo } from "../../utils/graficas/Chart-line";
import { MermaPorProveedor } from "../../utils/graficas/MermaProveedor";
import { GananciaPorRes } from "../../utils/graficas/GananciaRes";
import { useEstadisticas } from "../../hooks/estadisticas";
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';

const Estadisticas = () => {
    const { datos, loadingEstadisticas, refetchEstadisticas } = useEstadisticas();

    return (
        <Box
            sx={{
                flexGrow: 1,
                width: '100%',
                minHeight: '100%',
                minWidth: 0,
                overflowX: 'hidden',
                overflowY: 'visible',
                p: { xs: 2, sm: 3, md: 4 },
                mt: { xs: 1, sm: 0 },
                animation: 'slideDown 0.4s ease',
                '@keyframes slideDown': {
                    from: {
                        opacity: 0,
                        transform: 'translateY(-24px)',
                    },
                    to: {
                        opacity: 1,
                        transform: 'translateY(0)',
                    },
                },
            }}
        >
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                gap={2}
                mb={2.5}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h5"
                        fontWeight={700}
                        sx={{ display: 'flex', alignItems: 'center', color: '#ffffff' }}
                    >
                        <AssessmentRoundedIcon fontSize="medium" sx={{ mr: 1, color: '#a5d6a7' }} />
                        Estadisticas
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#b0b0b0', mt: 0.35 }}>
                        Llevá un control más exhaustivo de tu negocio
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    onClick={refetchEstadisticas}
                    disabled={loadingEstadisticas}
                    sx={{
                        flexShrink: 0,
                        whiteSpace: 'nowrap',
                        borderRadius: 3,
                        fontWeight: 600,
                        textTransform: 'none',
                        px: { xs: 2, sm: 2.5 },
                        py: 1,
                        boxShadow: '0 0 16px rgba(252, 0, 0, 0.35)',
                        transition: 'box-shadow 0.25s ease, background-color 0.25s ease, transform 0.2s ease',
                        '&:hover': {
                            boxShadow: '0 0 22px rgba(252, 0, 0, 0.5)',
                            transform: 'translateY(-1px)',
                        },
                    }}
                >
                    {loadingEstadisticas ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CircularProgress size={18} sx={{ color: '#ffffff' }} />
                            <span>Cargando...</span>
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ReplayRoundedIcon />
                            Actualizar
                        </Box>

                    )}
                </Button>
            </Box>

            {loadingEstadisticas ? (
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        py: 8,
                        gap: 1.5,
                    }}
                >
                    <CircularProgress size={46} sx={{ color: '#ffffff' }} />
                    <Typography variant="body2" sx={{ color: '#b0b0b0', fontWeight: 500 }}>
                        Cargando...
                    </Typography>
                </Box>
            ) : !datos ? (
                <Paper
                    variant="outlined"
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minWidth: 0,
                        borderRadius: 3,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                        p: 3,
                        fontSize: '1rem',
                        backgroundColor: '#181818',
                        border: '1px solid rgba(255,255,255,0.08)',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                            backgroundColor: '#212121',
                            borderColor: 'rgba(255,255,255,0.16)',
                        },
                    }}
                >
                    <Typography variant="body1" sx={{ textAlign: 'center', color: '#cfd8dc' }}>
                        No hay datos para mostrar. Revise su conexión o intente refrescar la página.
                    </Typography>
                </Paper>
            ) : (
                <>
                    <Stack
                        direction={{ xs: 'column', lg: 'row' }}
                        justifyContent="flex-start"
                        alignItems="stretch"
                        gap={2}
                        sx={{ mb: 2, width: '100%', minWidth: 0 }}
                    >
                        <Paper
                            variant="outlined"
                            sx={{
                                width: { xs: '100%', lg: 'auto' },
                                flex: { lg: '1 0 0' },
                                minWidth: 0,
                                minHeight: 310,
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: 3,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                                p: { xs: 2, sm: 2.8 },
                                fontSize: '1rem',
                                overflow: 'hidden',
                                backgroundColor: '#1c1c1c',
                                border: '1px solid rgba(255,255,255,0.08)',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    backgroundColor: '#1c1c1c',
                                    borderColor: 'rgba(144, 202, 249, 0.45)',
                                    boxShadow: '0 0 18px rgba(144, 202, 249, 0.16)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <TopCortesPie cortes={datos.topCortes} />
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                width: { xs: '100%', lg: 'auto' },
                                flex: { lg: '1 0 0' },
                                minWidth: 0,
                                minHeight: 310,
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: 3,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                                fontSize: '1rem',
                                overflow: 'clip',
                                backgroundColor: '#181818',
                                border: '1px solid rgba(255,255,255,0.08)',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    backgroundColor: '#212121',
                                    borderColor: 'rgba(129, 199, 132, 0.45)',
                                    boxShadow: '0 0 18px rgba(129, 199, 132, 0.16)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <GananciaPorProveedor datos={datos.gananciaPorProveedor} />
                        </Paper>
                    </Stack>

                    <Stack
                        direction={{ xs: 'column', lg: 'row' }}
                        justifyContent="flex-start"
                        alignItems={{ xs: 'stretch', lg: 'center' }}
                        gap={2}
                        sx={{ mb: 2.2, width: '100%', minWidth: 0 }}
                    >
                        <Paper
                            variant="outlined"
                            sx={{
                                width: '100%',
                                flex: { lg: 1 },
                                minWidth: 0,
                                borderRadius: 3,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                                fontSize: '1rem',
                                overflow: 'hidden',
                                backgroundColor: '#181818',
                                border: '1px solid rgba(255,255,255,0.08)',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    backgroundColor: '#212121',
                                    borderColor: 'rgba(128, 203, 196, 0.45)',
                                    boxShadow: '0 0 18px rgba(128, 203, 196, 0.16)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <IngresosPorPeriodo porMes={datos.ingresosPorMes} porDia={datos.ingresosPorDia} />
                        </Paper>
                    </Stack>

                    <Stack
                        direction={{ xs: 'column', lg: 'row' }}
                        justifyContent="flex-start"
                        alignItems={{ xs: 'stretch', lg: 'center' }}
                        gap={2}
                        sx={{ mb: 2.2, width: '100%', minWidth: 0 }}
                    >
                        <Paper
                            variant="outlined"
                            sx={{
                                width: '100%',
                                flex: { lg: 1 },
                                minWidth: 0,
                                borderRadius: 3,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                                fontSize: '1rem',
                                overflow: 'hidden',
                                backgroundColor: '#181818',
                                border: '1px solid rgba(255,255,255,0.08)',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    backgroundColor: '#212121',
                                    borderColor: 'rgba(255, 183, 77, 0.45)',
                                    boxShadow: '0 0 18px rgba(255, 183, 77, 0.16)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <MermaPorProveedor datos={datos.mermaPorProveedor} />
                        </Paper>
                    </Stack>

                    <Stack
                        direction={{ xs: 'column', lg: 'row' }}
                        justifyContent="flex-start"
                        alignItems={{ xs: 'stretch', lg: 'center' }}
                        gap={2}
                        sx={{ mb: 2.2, width: '100%', minWidth: 0 }}
                    >
                        <Paper
                            variant="outlined"
                            sx={{
                                width: '100%',
                                flex: { lg: 1 },
                                minWidth: 0,
                                borderRadius: 3,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                                fontSize: '1rem',
                                overflow: 'hidden',
                                backgroundColor: '#181818',
                                border: '1px solid rgba(255,255,255,0.08)',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    backgroundColor: '#212121',
                                    borderColor: 'rgba(206, 147, 216, 0.45)',
                                    boxShadow: '0 0 18px rgba(206, 147, 216, 0.16)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <GananciaPorRes datos={datos.gananciaPorRes} />
                        </Paper>
                    </Stack>
                </>
            )}
        </Box>
    )
};

export default Estadisticas;