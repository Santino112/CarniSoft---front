import { useEffect, useState } from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

type Props = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
  value: number | string;
  onChange: (texto: string, numero: number) => void;
  maxEnteros?: number;
  maxDecimales?: number;
};

const aTexto = (v: number | string) => (v === 0 || v === '' ? '' : String(v));

export const CampoNumerico = ({
  value,
  onChange,
  maxEnteros = 7,
  maxDecimales = 2,
  slotProps,
  ...resto
}: Props) => {
  const [texto, setTexto] = useState(aTexto(value));

  useEffect(() => {
    const externo = typeof value === 'number' ? value : parseFloat(value) || 0;
    if ((parseFloat(texto) || 0) !== externo) setTexto(aTexto(value));
  }, [value]);

  const regex =
    maxDecimales > 0
      ? new RegExp(`^\\d{0,${maxEnteros}}(\\.\\d{0,${maxDecimales}})?$`)
      : new RegExp(`^\\d{0,${maxEnteros}}$`);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const limpio = e.target.value.replace(',', '.');
    if (limpio === '' || regex.test(limpio)) {
      setTexto(limpio);
      onChange(limpio, parseFloat(limpio) || 0);
    }
  };

  return (
    <TextField
      {...resto}
      value={texto}
      onChange={handleChange}
      slotProps={{
        ...slotProps,
        htmlInput: { inputMode: 'decimal', ...(slotProps?.htmlInput as object) },
      }}
    />
  );
};