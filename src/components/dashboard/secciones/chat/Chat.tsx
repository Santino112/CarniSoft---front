import { useMemo } from 'react';
import { Box, Stack, Typography, createTheme, ThemeProvider, Avatar } from '@mui/material';
import { ChatBox } from '@mui/x-chat';
import type { ChatAdapter, ChatMessageChunk } from '@mui/x-chat/headless';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { supabase } from '../../../../config/supabaseClient';
import Logo from '../../../../assets/CarniSoftLogoSolo.png';

const CONVERSATION_ID = 'quickstart';
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

const initialConversations = [{ id: CONVERSATION_ID, title: 'Asistente virtual de CarniSoft' }];

function extractTextFromMessage(message: { parts?: ReadonlyArray<{ type: string; text?: string }> }): string {
    if (!Array.isArray(message.parts)) return '';
    return message.parts
        .filter((part) => part.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('\n')
        .trim();
}

function createBackendChatAdapter(): ChatAdapter {
    return {
        async sendMessage({ message, messages, signal }) {
            const pregunta = extractTextFromMessage(message);
            const messageId = `assistant-${crypto.randomUUID()}`;
            const textPartId = `text-${crypto.randomUUID()}`;

            const historial = (messages ?? [])
                .map((m) => ({
                    role: m.role === 'assistant' ? 'assistant' : 'user',
                    content: extractTextFromMessage(m),
                }))
                .filter((m) => m.content.length > 0)
                .slice(-10);

            return new ReadableStream<ChatMessageChunk>({
                async start(controller) {
                    controller.enqueue({ type: 'start', messageId });
                    controller.enqueue({ type: 'text-start', id: textPartId });

                    try {
                        if (!pregunta) {
                            throw new Error('Escribí una pregunta válida.');
                        }

                        const {
                            data: { session },
                            error: sessionError,
                        } = await supabase.auth.getSession();

                        if (sessionError || !session?.access_token) {
                            throw new Error('Sesión no iniciada o expirada.');
                        }

                        const res = await fetch(`${API_URL}/api/ai/chat`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${session.access_token}`,
                            },
                            body: JSON.stringify({ pregunta, historial }),
                            ...(signal ? { signal } : {}),
                        });

                        const payload = await res.json().catch(() => ({}));

                        if (!res.ok) {
                            throw new Error(
                                typeof payload?.error === 'string'
                                    ? payload.error
                                    : 'No se pudo obtener respuesta del servidor.'
                            );
                        }

                        const respuestaTexto: string =
                            typeof payload?.data?.respuesta === 'string'
                                ? payload.data.respuesta
                                : 'No se recibió contenido en la respuesta.';

                        controller.enqueue({
                            type: 'text-delta',
                            id: textPartId,
                            delta: respuestaTexto,
                        });
                        controller.enqueue({ type: 'text-end', id: textPartId });
                        controller.enqueue({ type: 'finish', messageId });
                        controller.close();
                    } catch (err) {
                        if ((err as Error)?.name === 'AbortError') {
                            controller.close();
                            return;
                        }

                        controller.enqueue({
                            type: 'text-delta',
                            id: textPartId,
                            delta: `Error: ${(err as Error).message}`,
                        });
                        controller.enqueue({ type: 'text-end', id: textPartId });
                        controller.enqueue({ type: 'finish', messageId });
                        controller.close();
                    }
                },
            });
        },
    };
}

function CustomEmptyState() {
    return (
        <Stack spacing={1} sx={{ justifyContent: 'center', alignItems: 'center', p: 3, textAlign: 'center' }}>
            <AutoAwesomeIcon fontSize="large" />
            <Typography variant="h5">Asistente virtual de CarniSoft</Typography>
            <Typography variant="h6">Conversa con la IA sobre las estadisticas generales de tu negocio</Typography>
            <Typography variant="h6">Puedes iniciar la conversación escribiendo un mensaje</Typography>
        </Stack>
    );
}

const AvatarMensaje = (props: any) => {
    const esAsistente = props.message?.role === 'assistant';
    return <Avatar src={esAsistente ? Logo : undefined} sx={{ width: 32, height: 32 }} />;
};

const chatTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#980505',
        },
        background: {
            default: 'transparent',
            paper: 'transparent',
        },
        grey: {
            800: '#2c2c2e',
            100: '#e4e6eb',
        },
    },
});

const Chat = () => {
    const adapter = useMemo(() => createBackendChatAdapter(), []);

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                height: { xs: 'calc(100dvh - 64px)', sm: '100dvh' },
                minHeight: 0,
                p: { xs: 0, sm: 0, md: 1 },
                mt: 0,
                animation: 'slideDown 0.4s ease',
                '@keyframes slideDown': {
                    from: {
                        opacity: 0,
                        transform: 'translateY(-40px)',
                    },
                    to: {
                        opacity: 1,
                        transform: 'translateY(0)',
                    },
                },
            }}
        >
            <ThemeProvider theme={chatTheme}>
                <ChatBox
                    adapter={adapter}
                    initialConversations={initialConversations}
                    initialActiveConversationId={CONVERSATION_ID}
                    slots={{
                        emptyState: CustomEmptyState,
                        messageAvatar: AvatarMensaje
                    }}
                    localeText={{
                        composerInputPlaceholder: 'Preguntale a la IA...',
                        messageAuthorAssistantLabel: 'Asistente virtual',
                        messageAuthorUserLabel: 'Usuario',
                        messageStatusLabel: (status) => {
                            const textos: Record<string, string> = {
                                pending: 'Pendiente',
                                sending: 'Enviando...',
                                streaming: 'Escribiendo...',
                                sent: 'Enviado',
                                read: 'Leído',
                                error: 'Error',
                                cancelled: 'Cancelado',
                            };
                            return textos[status] ?? status;
                        },
                    }}
                    features={{
                        conversationHeader: true,
                        dateDivider: true,
                        unreadMarker: true,
                        attachments: false,
                        helperText: false,
                        scrollToBottom: true,
                        autoScroll: { buffer: 300 },
                        suggestions: false,
                    }}
                    slotProps={{
                        composerRoot: {
                            sx: {
                                display: 'flex',
                                flexDirection: 'row',
                                backgroundColor: '#2c2c2e',
                                alignItems: 'center',
                                gap: 0.5,
                                m: { xs: 3, sm: 2, md: 3 },
                                mt: 1,
                                px: 1.5,
                                py: 0.5,
                                borderRadius: 3,
                                flexShrink: 0,
                            },
                        },
                        composerInput: {
                            sx: {
                                flex: 1,
                                minHeight: 40,
                                maxHeight: 96,
                                py: 0.75,
                                fontSize: '1rem',
                                lineHeight: 1.4,
                                '& textarea, & input': {
                                    fontSize: '1rem',
                                    lineHeight: 1.4,
                                },
                            },
                        },
                        composerToolbar: {
                            sx: {
                                width: 'auto',
                                minHeight: 'unset',
                                p: 0,
                                m: 0,
                                alignItems: 'center',
                            },
                        },
                        composerSendButton: {
                            sx: {
                                minWidth: 36,
                                width: 36,
                                height: 36,
                                p: 0,
                                borderRadius: '50%',
                            },
                        },
                    }}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: '1 1 auto',
                        height: '100%',
                        minWidth: 0,
                        minHeight: 0,
                        overflow: 'hidden',
                        backgroundColor: 'transparent',
                        borderRadius: 2,
                        '& > div': {
                            display: 'flex',
                            flexDirection: 'column',
                            flex: 1,
                            minHeight: 0,
                            overflow: 'hidden',
                        },
                        '& > div > :first-of-type': {
                            flex: 1,
                            minHeight: 0,
                            overflowY: 'auto',
                            WebkitOverflowScrolling: 'touch',
                        },
                        '& form': {
                            flexShrink: 0,
                        },
                        '& .MuiAvatar-root': {
                            bgcolor: '#2e7d32',
                            color: '#ffffff',
                            fontWeight: 600,
                        },
                        '& [data-role="user"] .MuiAvatar-root': {
                            bgcolor: '#1976d2',
                        },
                        '& [data-role="assistant"] .MuiAvatar-root': {
                            bgcolor: '#323233',
                        },
                        '& [class*="bubble"]': {
                            borderRadius: 3,
                        },
                        '& [data-role="user"]': {
                            '& [class*="status"], & [class*="time"], & [class*="timestamp"], & [class*="meta"]': {
                                color: '#ffffff',
                            },
                            '& .MuiSvgIcon-root': {
                                color: '#ffffff',
                            },
                        },
                        '& [data-role="user"] time, & [data-role="user"] span, & [data-role="user"] .MuiSvgIcon-root': {
                            color: '#ffffff',
                        },
                        '& [data-role="assistant"] time, & [data-role="assistant"] span, & [data-role="assistant"] .MuiSvgIcon-root': {
                            color: '#ffffff',
                        },
                        '& [class*="scrollToBottom"], & [class*="ScrollToBottom"], & [aria-label*="bottom" i], & [aria-label*="abajo" i]': {
                            backgroundColor: '#181818',
                            color: '#ffffff',
                            border: '1px solid rgba(255, 255, 255, 0.14)',
                            '&:hover': {
                                backgroundColor: '#2c2c2e',
                            },
                            '& .MuiSvgIcon-root, & svg': {
                                color: '#ffffff',
                            },
                        },
                    }}
                />
            </ThemeProvider>
        </Box>
    );
};

export default Chat;