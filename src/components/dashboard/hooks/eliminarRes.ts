import { useState } from "react";
import { borrarRes } from "../dashboard.service";
import { useSnackbar } from "../../../context/SnackbarContext";
import { useAuth } from "../../auth/context/UseAuth";

export const useBorrarRes = (onBorrada?: () => void) => {
    const [loadingBorrar, setLoadingBorrar] = useState(false);
    const { user } = useAuth();
    const { showSnackbar } = useSnackbar();

    const eliminarRes = async (res_id: string) => {
        if (!user) return false;
        setLoadingBorrar(true);

        const resultado = await borrarRes(res_id, user.id);
        setLoadingBorrar(false);

        if (!resultado.success) {
            showSnackbar(resultado.message, 'error');
            return false;
        }

        showSnackbar(resultado.message, 'success');
        onBorrada?.();   // acá se recarga la lista
        return true;
    };

    return { eliminarRes, loadingBorrar };
};