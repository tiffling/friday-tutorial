import React, { useState, useEffect, useMemo, useRef } from "react";
import Icon from "./Icon";
import { IconEntry } from "../types";
import iconComponents from "../icons";

type SortOption = "newest" | "oldest" | "az" | "za";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "az", label: "A-Z by Contributor" },
  { value: "za", label: "Z-A by Contributor" },
];

const GuestbookWall: React.FC = () => {
  const [entries, setEntries] = useState<IconEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const response = await fetch("/api/icons");
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setEntries(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching guestbook entries:", err);
        setError("Failed to load guestbook entries. Please try again later.");
        setLoading(false);
      }
    };

    fetchEntries();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedEntries = useMemo(() => {
    const sorted = [...entries];
    switch (sortBy) {
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime()
        );
        break;
      case "oldest":
        sorted.sort(
          (a, b) =>
            new Date(a.date ?? "").getTime() - new Date(b.date ?? "").getTime()
        );
        break;
      case "az":
        sorted.sort((a, b) =>
          a.contributor.localeCompare(b.contributor)
        );
        break;
      case "za":
        sorted.sort((a, b) =>
          b.contributor.localeCompare(a.contributor)
        );
        break;
    }
    return sorted;
  }, [entries, sortBy]);

  const selectedLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? "";

  if (loading) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        Opening the guestbook...
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-16 text-foreground">{error}</div>;
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Our Guestbook is Empty!
        </h2>
        <p className="text-xl text-muted-foreground">
          Be the first to sign our guestbook by contributing your icon.
        </p>
      </div>
    );
  }

  return (
    <div className="py-5 bg-background min-h-screen">
      <div className="flex items-center justify-end mb-6">
        <label className="text-sm text-muted-foreground mr-2 select-none">
          Sort by
        </label>
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card text-foreground pl-3 pr-2.5 py-2 text-sm font-medium shadow-sm transition-all duration-200 hover:shadow-md hover:border-ring focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
              />
            </svg>
            <span>{selectedLabel}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {dropdownOpen && (
            <ul
              role="listbox"
              className="absolute right-0 z-50 mt-1.5 w-56 origin-top-right rounded-md border border-border bg-card py-1 shadow-lg animate-dropdown-in focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => {
                const isSelected = sortBy === option.value;
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSortBy(option.value);
                      setDropdownOpen(false);
                    }}
                    className={`flex items-center justify-between cursor-pointer select-none px-3 py-2 text-sm transition-colors duration-150 ${
                      isSelected
                        ? "bg-accent text-foreground font-medium"
                        : "text-foreground hover:bg-accent/60"
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 text-primary"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 auto-rows-fr">
        {sortedEntries.map((entry) => {
          const IconComponent = iconComponents[entry.componentName];

          if (!IconComponent) {
            console.error(`Icon component not found: ${entry.componentName}`);
            return null;
          }

          return (
            <div
              key={entry.id}
              className="bg-card text-card-foreground rounded-lg shadow-md p-6 border-l-4 border-primary transition-transform hover:-translate-y-1 hover:rotate-1 hover:shadow-lg even:hover:-rotate-1 flex flex-col h-full"
            >
              <div className="flex items-center pb-4 mb-4 border-b-2 border-dotted border-border">
                <div className="mr-4">
                  <Icon component={IconComponent} size="medium" className="text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="relative group">
                    <h3 className="text-xl font-bold text-foreground m-0 text-left truncate">
                      {entry.componentName}
                    </h3>
                    {/* Title tooltip - only show if title is truncated */}
                    {entry.componentName && entry.componentName.length > 20 && (
                      <div className="absolute left-0 top-full mt-1 w-full invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-150 z-50 hidden md:block">
                        <div className="relative bg-popover text-popover-foreground text-sm rounded-md p-2 shadow-xl">
                          <div className="absolute -top-2 left-4 transform w-4 h-4 rotate-45 bg-popover"></div>
                          {entry.componentName}
                        </div>
                      </div>
                    )}
                  </div>
                  {entry.date && (
                    <div className="text-sm text-muted-foreground mt-1 text-left">
                      Signed on{" "}
                      {new Date(entry.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative group">
                <div className="font-sans text-left text-foreground leading-relaxed mb-4 text-base line-clamp-4 h-[6.5rem] overflow-hidden">
                  {entry.message}
                </div>
                {entry.message && entry.message.length > 200 && (
                  <div className="absolute left-1/2 transform -translate-x-1/2 translate-y-0 w-[calc(100%-2rem)] invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-150 z-50 hidden md:block">
                    <div className="relative bg-popover text-popover-foreground text-sm rounded-md p-3 shadow-xl break-words">
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 rotate-45 bg-popover"></div>
                      {entry.message}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center bg-card p-4 rounded-lg mb-5 shadow-md border border-border">
                <div className="flex flex-col items-center m-2">
                  <span className="text-xs font-medium text-foreground mb-1">S</span>
                  <Icon component={IconComponent} size="small" color="currentColor" className="text-primary" />
                </div>
                <div className="flex flex-col items-center m-2">
                  <span className="text-xs font-medium text-foreground mb-1">M</span>
                  <Icon component={IconComponent} size="medium" color="currentColor" className="text-primary" />
                </div>
                <div className="flex flex-col items-center m-2">
                  <span className="text-xs font-medium text-foreground mb-1">L</span>
                  <Icon component={IconComponent} size="large" color="currentColor" className="text-primary" />
                </div>
                <div className="flex flex-col items-center m-2">
                  <span className="text-xs font-medium text-foreground mb-1">XL</span>
                  <Icon component={IconComponent} size="xlarge" color="currentColor" className="text-primary" />
                </div>
              </div>

              <div className="mt-auto pt-3">
                <div className="flex items-center text-xl font-sans text-foreground">
                  ~ {entry.contributor}
                  {entry.githubUsername && (
                    <a
                      href={`https://github.com/${entry.githubUsername}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GuestbookWall;
