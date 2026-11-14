import * as React from "react";
import { Search, Bell, TerminalSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-cb-border bg-cb-bg px-4 md:px-6">
      {/* Desktop: Page Title. Mobile: Brand Identity */}
      <div className="flex items-center">
        <h1 className="hidden text-lg font-medium text-cb-text-primary md:block">Dashboard</h1>
        <div className="flex items-center md:hidden">
          <TerminalSquare className="mr-2 h-5 w-5 text-cb-primary" aria-hidden="true" />
          <span className="font-mono text-base font-bold tracking-tight text-cb-text-primary">Codebase Chat</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden w-64 md:flex">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-cb-text-secondary" aria-hidden="true" />
          <Input 
            type="search" 
            placeholder="Search repositories, files..." 
            className="pl-9 bg-cb-sidebar" 
          />
        </div>
        
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5" aria-hidden="true" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cb-primary" aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}