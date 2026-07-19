import React from "react";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  title,
  className = "",
  onClick,
  hoverable = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl border-2 border-gray-200 p-6
        ${
          hoverable
            ? "hover:shadow-lg hover:border-primary-500 transition-all duration-200 cursor-pointer"
            : ""
        }
        ${className}
      `}
    >
      {title && (
        <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
      )}
      {children}
    </div>
  );
};

export default Card;
