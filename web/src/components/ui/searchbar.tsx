import * as React from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

interface SearchBarProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: boolean;
  iconPosition?: "left" | "right";
  iconClassName?: string; // Custom styles for the icon
}

const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className, icon = true, iconPosition = "left", iconClassName, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {icon && (
          <Search
            className={cn(
              "absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground bg-white",
              iconPosition === "left" ? "left-3" : "right-3",
              iconClassName // Allow dynamic styles
            )}
          />
        )}
        <input
          type="text"
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            iconPosition === "left" ? "pl-10" : "pr-10", // Adjust padding based on icon position
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

export { SearchBar };
