import { useState } from 'react';
import React from 'react';
import Desposte from "../desposte/Desposte";
import MenuUsuario from '../menu/Menu';
import Inicio from "../inicio/Inicio";
import NuevaRes from "../nuevasCarnes/NuevaRes";
import Seguimiento from '../seguimiento/Seguimiento';
import Chat from '../chat/Chat';
import Estadisticas from '../estadisticas/estadisticas';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import MenuIcon from '@mui/icons-material/Menu';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { useTheme, useMediaQuery } from '@mui/material';
//Iconos sideBar
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ContentCutRoundedIcon from '@mui/icons-material/ContentCutRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';

function ResponsiveDrawer() {
    const [paginaActiva, setPaginaActiva] = useState("");
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const theme = useTheme();
    const isNotebook = useMediaQuery(theme.breakpoints.between('md', 'lg'));
    const drawerWidth = isNotebook ? 220 : 260;

    const handleDrawerClose = () => {
        setIsClosing(true);
        setMobileOpen(false);
    };

    const handleDrawerTransitionEnd = () => {
        setIsClosing(false);
    };

    const handleDrawerToggle = () => {
        if (!isClosing) {
            setMobileOpen(!mobileOpen);
        }
    };

    const drawer = (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: 'var(--app-height)',
                backgroundColor: '#141414',
                backgroundImage: 'radial-gradient(ellipse at top left, #ef44441b, transparent 100%)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
            }}
        >
            <Toolbar
                sx={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    px: { xs: 2, sm: 2.5 },
                    py: 1.5,
                    flexShrink: 0,
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
            >
                <Typography
                    variant="h5"
                    noWrap
                    component="div"
                    sx={{
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        backgroundImage: 'linear-gradient(90deg, #ff1e1e 0%, #ffffff 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                    }}
                >
                    CarniSoft
                </Typography>
            </Toolbar>

            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    overflowY: 'auto',
                    width: '100%',
                    minWidth: 0,
                    px: 1.5,
                    py: 2,
                    gap: 1,
                }}
            >
                {[
                    {
                        key: 'inicio',
                        label: 'Inicio',
                        icon: <HomeRoundedIcon fontSize="medium" />,
                        accent: '#90caf9',
                        mobileOnlyHidden: true,
                    },
                    {
                        key: 'desposte',
                        label: 'Desposte de la res',
                        icon: <ContentCutRoundedIcon fontSize="medium" />,
                        accent: '#ff8a80',
                        mobileOnlyHidden: true,
                    },
                    {
                        key: 'seguimiento',
                        label: 'Seguimiento y control',
                        icon: <TrackChangesRoundedIcon fontSize="medium" />,
                        accent: '#80cbc4',
                        mobileOnlyHidden: true,
                    },
                    {
                        key: 'chat',
                        label: 'Chat con IA',
                        icon: <ForumRoundedIcon fontSize="medium" />,
                        accent: '#ce93d8',
                        mobileOnlyHidden: false,
                    },
                    {
                        key: 'estadisticas',
                        label: 'Estadisticas',
                        icon: <AssessmentRoundedIcon fontSize="medium" />,
                        accent: '#a5d6a7',
                        mobileOnlyHidden: false,
                    },
                ].map((item) => {
                    const activa = paginaActiva === item.key;

                    return (
                        <Button
                            key={item.key}
                            variant="contained"
                            startIcon={React.cloneElement(item.icon, {
                                sx: {
                                    color: activa ? '#ff6b6b' : item.accent,
                                    transition: 'color 0.2s ease, transform 0.2s ease',
                                },
                            })}
                            fullWidth
                            onClick={() => setPaginaActiva(item.key)}
                            sx={{
                                display: item.mobileOnlyHidden ? { xs: 'none', sm: 'flex' } : 'flex',
                                justifyContent: 'flex-start',
                                px: 1.75,
                                py: 1.15,
                                backgroundColor: activa ? 'rgba(239, 68, 68, 0.14)' : 'transparent',
                                backgroundImage: activa
                                    ? 'radial-gradient(ellipse at left center, rgba(239, 68, 68, 0.24), transparent 85%)'
                                    : 'none',
                                border: activa
                                    ? '1px solid rgba(239, 68, 68, 0.42)'
                                    : '1px solid transparent',
                                boxShadow: activa ? '0 0 16px rgba(239, 68, 68, 0.18)' : 'none',
                                color: activa ? '#ffffff' : '#d4d4d4',
                                fontWeight: activa ? 700 : 500,
                                borderRadius: 3,
                                textTransform: 'none',
                                fontSize: '0.98rem',
                                transition: 'all 0.22s ease',
                                '&:hover': {
                                    backgroundColor: activa
                                        ? 'rgba(239, 68, 68, 0.2)'
                                        : 'rgba(255, 255, 255, 0.05)',
                                    borderColor: activa
                                        ? 'rgba(239, 68, 68, 0.65)'
                                        : 'rgba(255, 255, 255, 0.14)',
                                    boxShadow: activa
                                        ? '0 0 20px rgba(239, 68, 68, 0.26)'
                                        : '0 4px 14px rgba(0, 0, 0, 0.25)',
                                    color: '#ffffff',
                                    transform: 'translateX(2px)',
                                },
                            }}
                        >
                            {item.label}
                        </Button>
                    );
                })}
            </Box>

            <Box sx={{ flexGrow: 1 }} />

            <Box
                sx={{
                    mt: 'auto',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    backgroundColor: 'rgba(0,0,0,0.18)',
                }}
            >
                <MenuUsuario />
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar
                position="fixed"
                sx={{
                    display: { xs: 'none', sm: 'block' },
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    color: "#ffffff",
                }}
            >
                <Toolbar
                    sx={{
                        display: 'none',
                        backgroundColor: "#1c1c1c",
                        backgroundImage: 'radial-gradient(ellipse at top left, #ef44441f, transparent 100%)'
                    }}
                >
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: "none" } }}
                    >
                        <MenuIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
                aria-label="mailbox folders"
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onTransitionEnd={handleDrawerTransitionEnd}
                    onClose={handleDrawerClose}
                    sx={{
                        display: { xs: "block", sm: "none" },
                        "& .MuiDrawer-paper": {
                            boxSizing: "border-box",
                            width: drawerWidth,
                            backgroundColor: "background.default",
                            backgroundImage: 'radial-gradient(ellipse at bottom left, #ef444409)',
                            color: "#ffffff"
                        }
                    }}
                    slotProps={{
                        root: {
                            keepMounted: true
                        }
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                            borderRight: 'none',
                            bgcolor: "#111111",
                            backdropFilter: 'blur(10px)',
                        },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box
                component="main"
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: "100dvh",
                    width: {
                        xs: "100%",
                        sm: "100%",
                        md: "1600px"
                    },
                    minWidth: 0,
                    flexGrow: 1,
                    pb: { xs: 6, md: 0 },
                    mb: 0,
                    overflowY: "hidden",
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#4a4a4a transparent',
                    '&::-webkit-scrollbar': {
                        width: '6px',
                    },
                    '&::-webkit-scrollbar-track': {
                        background: 'transparent',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#2f2f2f',
                        borderRadius: '8px',
                    },
                    '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#444',
                    },
                }}
            >
                <Box
                    sx={{
                        flexGrow: 1,
                        height: "100%",
                        minHeight: 0,
                        display: "flex",
                        overflowY: "hidden",
                    }}
                >
                    {paginaActiva === "desposte" ? <Desposte />
                        : paginaActiva === "nuevaRes" ? <NuevaRes />
                            : paginaActiva === "seguimiento" ? <Seguimiento />
                                : paginaActiva === "chat" ? <Chat />
                                    : paginaActiva === "estadisticas" ? <Estadisticas />
                                        : <Inicio />
                    }
                </Box>
            </Box>

            <Paper
                sx={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1200,
                    display: { xs: 'block', sm: 'none' },
                    backgroundColor: '#141414',
                    backgroundImage: 'radial-gradient(ellipse at top center, #ef44441a, transparent 85%)',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    boxShadow: '0 -8px 24px rgba(0,0,0,0.55)',
                    overflow: 'hidden',
                }}
                elevation={0}
            >
                <BottomNavigation
                    showLabels
                    value={paginaActiva}
                    onChange={(_event, newValue) => {
                        if (newValue === 'menu') return;
                        setPaginaActiva(newValue);
                    }}
                    sx={{
                        bgcolor: 'transparent',
                        height: 'auto',
                        minHeight: 62,
                        pb: 'env(safe-area-inset-bottom)',
                        '& .MuiBottomNavigationAction-root': {
                            minWidth: 0,
                            px: 0.75,
                            py: 1,
                            color: '#9e9e9e',
                            transition: 'color 0.2s ease, transform 0.2s ease',
                        },
                        '& .MuiBottomNavigationAction-label': {
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                            transition: 'font-size 0.2s ease, color 0.2s ease',
                        },
                        '& .Mui-selected': {
                            color: '#ff6b6b',
                            '& .MuiBottomNavigationAction-label': {
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                color: '#ffffff',
                            },
                            '& .MuiSvgIcon-root': {
                                color: '#ff6b6b',
                                filter: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.45))',
                                transform: 'translateY(-1px)',
                            },
                        },
                    }}
                >
                    <BottomNavigationAction
                        label="Inicio"
                        value="inicio"
                        icon={
                            <HomeRoundedIcon
                                sx={{
                                    color: paginaActiva === 'inicio' ? '#ff6b6b' : '#90caf9',
                                    transition: 'all 0.2s ease',
                                }}
                            />
                        }
                    />
                    <BottomNavigationAction
                        label="Desposte"
                        value="desposte"
                        icon={
                            <ContentCutRoundedIcon
                                sx={{
                                    color: paginaActiva === 'desposte' ? '#ff6b6b' : '#ff8a80',
                                    transition: 'all 0.2s ease',
                                }}
                            />
                        }
                    />
                    <BottomNavigationAction
                        label="Seguimiento"
                        value="seguimiento"
                        icon={
                            <TrackChangesRoundedIcon
                                sx={{
                                    color: paginaActiva === 'seguimiento' ? '#ff6b6b' : '#80cbc4',
                                    transition: 'all 0.2s ease',
                                }}
                            />
                        }
                    />
                    <BottomNavigationAction
                        label="Menú"
                        value="menu"
                        onClick={handleDrawerToggle}
                        icon={
                            <MenuIcon
                                sx={{
                                    color: mobileOpen ? '#ff6b6b' : '#ce93d8',
                                    filter: mobileOpen ? 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.45))' : 'none',
                                    transition: 'all 0.2s ease',
                                }}
                            />
                        }
                        sx={{
                            color: mobileOpen ? '#ff6b6b' : '#9e9e9e',
                            '& .MuiBottomNavigationAction-label': {
                                color: mobileOpen ? '#ffffff' : '#9e9e9e',
                                fontWeight: mobileOpen ? 700 : 500,
                            },
                        }}
                    />
                </BottomNavigation>
            </Paper>
        </Box>
    );
}

export default ResponsiveDrawer;
