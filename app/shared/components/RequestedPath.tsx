"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface RequestedPathProps {
  className?: string;
  basePath?: string;
}

function withBasePath(pathname: string, basePath: string): string {
  if (!basePath) {
    return pathname;
  }

  if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
    return pathname;
  }

  return `${basePath}${pathname}`;
}

export default function RequestedPath({
  className,
  basePath = "",
}: RequestedPathProps) {
  const pathname = usePathname();
  const [clientPath, setClientPath] = useState<string | null>(null);

  useEffect(() => {
    setClientPath(pathname);
  }, [pathname]);

  return (
    <code className={className}>
      {clientPath === null ? "—" : withBasePath(clientPath, basePath)}
    </code>
  );
}
