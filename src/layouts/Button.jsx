/* eslint-disable react/prop-types */
const variantClasses = {
  accent:
    "bg-gradient-to-r from-[#e58c3f] to-[#dd8036] text-white shadow-[0_10px_30px_-10px_rgba(221,128,54,0.8)] hover:-translate-y-0.5 hover:from-hoverColor hover:to-hoverColor hover:text-ink",
  primary:
    "bg-gradient-to-r from-backgroundColor to-[#2a8f7e] text-white shadow-[0_10px_30px_-10px_rgba(54,174,154,0.8)] hover:-translate-y-0.5 hover:brightness-105",
  soft: "bg-mint text-ink hover:bg-[#bfe9e0]",
};

const Button = ({
  title,
  type = "button",
  variant = "accent",
  className = "",
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition-all duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-backgroundColor focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        variantClasses[variant] ?? variantClasses.accent
      } ${className}`}
    >
      {title}
    </button>
  );
};

export default Button;
