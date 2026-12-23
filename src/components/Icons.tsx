"use client";

import { LucideProps } from "lucide-react";
import { DynamicIcon, dynamicIconImports } from "lucide-react/dynamic";

const Fallback = () => <div style={{ background: "#ddd", width: 24, height: 24 }} />;

interface IconProps extends Omit<LucideProps, "ref"> {
  name: keyof typeof dynamicIconImports;
}

const Icon = ({ name, ...props }: IconProps) => {
  return <DynamicIcon name={name} fallback={Fallback} {...props} />;
};

export default Icon;
