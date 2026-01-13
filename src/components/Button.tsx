type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export default function Button({
  variant = "secondary",
  className = "",
  ...props
}: Props) {
  const base =
    "px-4 py-2 rounded-xl shadow-sm transition-colors disabled:opacity-50";

  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800",
    secondary:
      "bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 active:bg-gray-200",
    danger: "bg-red-500 text-white hover:bg-red-600 active:bg-red-700",
  };

  return (
    <button
      {...props}
      className={`${base} ${variants[variant]} ${className}`}
    />
  );
}
