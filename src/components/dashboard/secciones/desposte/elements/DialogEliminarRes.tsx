import {
    Box,
    Typography,
    Button,
    Dialog,
    DialogContent,
    DialogActions,
    CircularProgress,
    Divider,
} from "@mui/material";
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";

interface DialogEliminarResProps {
    dialogBorrarResOpen: boolean,
    setDialogBorrarResOpen: (abierto: boolean) => void;
    proveedor?: string,
    loading: boolean,
    onConfirmar: () => void
}

export const DialogEliminarRes = ({ dialogBorrarResOpen, setDialogBorrarResOpen, proveedor, loading, onConfirmar }: DialogEliminarResProps) => {
    return (
        <Dialog
            open={dialogBorrarResOpen}
            onClose={() => !loading && setDialogBorrarResOpen(false)}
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <WarningRoundedIcon fontSize="medium" sx={{ color: '#f7f725' }} />
                        Eliminar res
                    </Box>
                </Typography>

                <Typography variant="body2" sx={{ color: '#b0b0b0', fontSize: '0.92rem' }}>
                    ¿Eliminar la res del proveedor <strong>{proveedor}</strong>? Se borrarán su cortes y ventas registradas
                </Typography>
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
                    size="large"
                    onClick={() => setDialogBorrarResOpen(false)}
                    disabled={loading}
                    sx={{
                        fontSize: '0.98rem',
                        fontWeight: 600,
                        width: { xs: '100%', sm: '100%', md: '50%' },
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
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    size="large"
                    onClick={onConfirmar}
                    disabled={loading}
                    sx={{
                        borderRadius: 3,
                        color: '#ffffff',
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
                    {loading ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CircularProgress size={18} sx={{ color: '#ffffff' }} />
                            <span>Eliminando...</span>
                        </Box>
                    ) :
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <DeleteRoundedIcon/>
                            Eliminar
                        </Box>
                    }
                </Button>
            </DialogActions>
        </Dialog>
    );
};