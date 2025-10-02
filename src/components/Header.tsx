import { UtensilsCrossed } from "lucide-react";
import { Link } from "react-router-dom";

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center space-x-3">
          <div className="rounded-lg bg-primary p-2">
            <UtensilsCrossed className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Campus Kitchen</h1>
            <p className="text-xs text-muted-foreground">Food Coordination System</p>
          </div>
        </Link>
        
        <nav className="flex items-center space-x-6">
          <Link to="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link to="/students" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
            Students
          </Link>
          <Link to="/menu" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
            Menu
          </Link>
          <Link to="/skip-request" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
            Skip Kitchen
          </Link>
          <Link to="/admin" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
};
