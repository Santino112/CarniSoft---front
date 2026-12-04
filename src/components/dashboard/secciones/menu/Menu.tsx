import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/context/UseAuth';
import { supabase } from '../../../../config/supabaseClient';
import { Typography } from '@mui/material';
import { useSnackbar } from '../../../../context/SnackbarContext';
import MenuItem from '@mui/material/MenuItem';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import ArrowDropDownRoundedIcon from '@mui/icons-material/ArrowDropDownRounded';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

function MenuUsuario() {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const { showSnackbar } = useSnackbar();
    const { user } = useAuth();

    const email = user?.email || 'Correo';
    const usuario = (user?.user_metadata?.nombre as string) || 'Usuario';

    const fotoUrl =
        (user?.user_metadata?.avatar_url as string | undefined) ||
        (user?.user_metadata?.picture as string | undefined);


    const handleLogout = async () => {
        await supabase.auth.signOut();
        setAnchorEl(null);
        showSnackbar('Sesión cerrada correctamente.', 'success');
        navigate("/");
    };

    return (
        <Box sx={{ width: '100%', minWidth: 0 }}>
            <Button
                id="basic-button"
                fullWidth
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => setAnchorEl(e.currentTarget)}
                sx={{
                    color: '#ffffff',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 1.5,
                    py: 1.25,
                    borderRadius: 3,
                    textTransform: 'none',
                    backgroundColor: Boolean(anchorEl) ? 'rgba(255,255,255,0.07)' : 'transparent',
                    border: Boolean(anchorEl)
                        ? '1px solid rgba(255,255,255,0.16)'
                        : '1px solid transparent',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        borderColor: 'rgba(255,255,255,0.14)',
                    },
                }}
            >
                <Avatar
                    src={fotoUrl}
                    imgProps={{ referrerPolicy: 'no-referrer' }}
                    sx={{
                        width: 44,
                        height: 44,
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        bgcolor: 'rgba(239, 68, 68, 0.2)',
                        color: '#ff8a80',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        flexShrink: 0,
                    }}
                >
                    {typeof usuario === 'string' && usuario.trim().length > 0
                        ? usuario.trim().charAt(0).toUpperCase()
                        : 'U'}
                </Avatar>

                <Typography
                    variant="body2"
                    fontWeight={600}
                    noWrap
                    sx={{
                        color: '#ffffff',
                        fontSize: '0.95rem',
                        flex: 1,
                        minWidth: 0,
                        textAlign: 'left',
                    }}
                >
                    {usuario}
                </Typography>

                <ArrowDropDownRoundedIcon
                    fontSize="medium"
                    sx={{
                        ml: 'auto',
                        flexShrink: 0,
                        color: '#b0b0b0',
                        transform: Boolean(anchorEl) ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease-in-out, color 0.2s ease',
                    }}
                />
            </Button>

            <Menu
                anchorEl={anchorEl}
                disablePortal
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                slotProps={{
                    paper: {
                        sx: {
                            color: '#ffffff',
                            width: anchorEl ? anchorEl.clientWidth : 'auto',
                            backgroundColor: '#181818',
                            border: '1px solid rgba(255,255,255,0.1)',
                            mb: 1.5,
                            borderRadius: 3,
                            boxShadow: '0 12px 30px rgba(0,0,0,0.55)',
                            overflow: 'hidden',
                            '& .MuiList-root': {
                                py: 0.75,
                                px: 0.75,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.5,
                            },
                            '& .MuiDivider-root': {
                                my: 0.5,
                                borderColor: 'rgba(255,255,255,0.08)',
                            },
                        },
                    },
                }}
            >
                <MenuItem
                    disabled
                    sx={{
                        borderRadius: 2.5,
                        px: 1.5,
                        py: 1,
                        opacity: '1 !important',
                        backgroundColor: 'rgba(255,255,255,0.03)',
                    }}
                >
                    <Typography
                        variant="caption"
                        noWrap
                        sx={{
                            color: '#b0b0b0',
                            fontWeight: 500,
                            fontSize: '0.82rem',
                            width: '100%',
                        }}
                    >
                        {email || 'Correo'}
                    </Typography>
                </MenuItem>

                <Divider />

                <MenuItem
                    disabled
                    sx={{
                        borderRadius: 2.5,
                        px: 1.5,
                        py: 1.1,
                        color: '#9e9e9e',
                        fontSize: '0.92rem',
                        fontWeight: 500,
                    }}
                >
                    <PersonRoundedIcon fontSize="small" sx={{ mr: 1.25, color: '#90caf9' }} />
                    Perfil
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        setAnchorEl(null);
                        handleLogout();
                    }}
                    sx={{
                        borderRadius: 2.5,
                        px: 1.5,
                        py: 1.1,
                        color: '#f5f5f5',
                        fontSize: '0.92rem',
                        fontWeight: 600,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            backgroundColor: 'rgba(239, 68, 68, 0.14)',
                            color: '#ff8a80',
                            '& .MuiSvgIcon-root': {
                                color: '#ff6b6b',
                            },
                        },
                    }}
                >
                    <LogoutRoundedIcon
                        fontSize="small"
                        sx={{ mr: 1.25, color: '#ef5350', transition: 'color 0.2s ease' }}
                    />
                    Cerrar sesión
                </MenuItem>
            </Menu>
        </Box>
    );
}

export default MenuUsuario;
