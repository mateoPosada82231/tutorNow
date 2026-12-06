interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  /**
   * Por defecto el boton ocupa todo el ancho disponible, que es lo que esperan los
   * formularios. En una fila junto a otros controles hay que pasar `false`: la clase
   * base `w-full` no se puede neutralizar con `w-auto` en el mismo elemento, porque
   * Tailwind genera `w-full` despues de `w-auto` y gana por orden de CSS.
   */
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth = true,
  className = '',
  ...props
}: ButtonProps) {
  const base = `inline-flex min-h-[44px] ${
    fullWidth ? 'w-full' : ''
  } items-center justify-center rounded-lg px-4 py-2 text-base font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-poli focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50`;
  const variants = {
    primary: 'bg-brand-poli text-white hover:bg-brand-poli-hover',
    secondary: 'bg-brand-accent text-text-main hover:brightness-95',
    ghost: 'bg-transparent text-brand-poli hover:bg-brand-poli/10',
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
