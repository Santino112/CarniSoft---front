import { useState, useEffect } from "react";
import { estadisticas } from "../dashboard.service";
import { useAuth } from "../../auth/context/UseAuth";
import { useSnackbar } from "../../../context/SnackbarContext";
import type { Estadisticas } from "../types";

export const useEstadisticas = () => {
    const [datos, setDatos] = useState<Estadisticas | null>(null);
    const [loadingEstadisticas, setLoadingEstadisticas] = useState(false);
    const { user } = useAuth();
    const { showSnackbar } = useSnackbar();

    const cargarEstadisticas = async () => {
        if (!user) return;
        setLoadingEstadisticas(true);

        try {
            const resultado = await estadisticas(user.id);

            if (!resultado.success) {
                showSnackbar(resultado.message, 'error');
                setLoadingEstadisticas(false);
                return;
            }

            setDatos(resultado.datosEstadisticas.data);
        } finally {
            setLoadingEstadisticas(false);
        }
    };

    useEffect(() => {
        cargarEstadisticas();
    }, [user?.id]);

    return { datos, loadingEstadisticas, refetchEstadisticas: cargarEstadisticas };
};