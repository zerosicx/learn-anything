"use client";

import { Check, Link2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function CopyLinkButton(): ReactNode {
  const [copied, setCopied] = useState(false);

  function copy(): void {
    void navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={copy}>
      {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
      {copied ? "Link copied" : "Copy link"}
    </Button>
  );
}
