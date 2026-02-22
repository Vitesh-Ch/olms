import React from "react";

export const Heading = ({
  size = "lg",
  children,
  className,
  ...props
}: {
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  className?: string;
}) => {
  let headingSizeClass = "";
  switch (size) {
    case "sm":
      headingSizeClass = "text-xl font-semibold";
      break;
    case "md":
      headingSizeClass = "text-2xl font-bold";
      break;
    case "lg":
      headingSizeClass = "text-3xl font-bold";
      break;
    case "xl":
      headingSizeClass = "text-4xl font-extrabold";
      break;
    default:
      headingSizeClass = "text-2xl font-bold";
      break;
  }

  return (
    <h1 className={`${headingSizeClass} ${className}`} {...props}>
      {children}
    </h1>
  );
};

export const Text = ({
  size = "lg",
  children,
  className,
  onClick,
  ...props
}: {
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) => {
  let textSizeClass = "";
  switch (size) {
    case "sm":
      textSizeClass = "text-sm";
      break;
    case "md":
      textSizeClass = "text-md";
      break;
    case "lg":
      textSizeClass = "text-lg";
      break;
    case "xl":
      textSizeClass = "text-xl";
      break;
    default:
      textSizeClass = "text-base";
      break;
  }

  return (
    <div
      className={`${textSizeClass} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};
