import React from "react";

interface SpInputProps {
  as?: "input" | "textarea" | "select";
  [key: string]: any;
}

export const SpInput: React.FC<SpInputProps> = ({
  as: Tag = "input",
  className = "",
  ...props
}) => {
  return <Tag className={`sp-input ${className}`} {...props} />;
};
