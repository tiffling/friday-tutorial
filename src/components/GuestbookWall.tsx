import React, { useState, useEffect, useMemo, useRef } from "react";
import Icon from "./Icon";
import { IconEntry } from "../types";
import iconComponents from "../icons";

const GuestbookWall: React.FC = () => {
  const [entries, setEntries] = useState<IconEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;
    const query = searchQuery.toLowerCase();
    return entries.filter(
      (entry) =>
        entry.contributor.toLowerCase().includes(query) ||
        entry.message.toLowerCase().includes(query) ||
        entry.componentName.toLowerCase().includes(query)
    );
  }, [entries, searchQuery]);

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
      {/* Search & Filter Bar */}
      <div className="mb-8">
        <div
          className={`relative rounded-xl transition-all duration-300 ${
            isFocused
              ? "shadow-lg shadow-primary/10 ring-2 ring-primary/50"
              : "shadow-sm hover:shadow-md"
          }`}
        >
          <svg
            className={`absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200 ${
              isFocused ? "text-primary" : "text-muted-foreground"
            }`}
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search by name, message, or icon..."
            className="w-full pl-11 pr-11 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none transition-all duration-200"
          />
          <div
            className={`absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-200 ${
              searchQuery
                ? "opacity-100 scale-100"
                : "opacity-0 scale-75 pointer-events-none"
            }`}
          >
            <button
              onClick={() => {
                setSearchQuery("");
                inputRef.current?.focus();
              }}
              className="flex items-center justify-center w-7 h-7 rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-200 active:scale-90"
              aria-label="Clear search"
              tabIndex={searchQuery ? 0 : -1}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
        {searchQuery.trim() && (
          <p className="text-sm text-muted-foreground mt-2 ml-1 transition-opacity duration-200">
            {filteredEntries.length}{" "}
            {filteredEntries.length === 1 ? "entry" : "entries"} found
          </p>
        )}
      </div>

      {filteredEntries.length === 0 && searchQuery.trim() !== "" ? (
        <div className="text-center py-16 text-muted-foreground">
          <svg
            className="mx-auto mb-4 text-muted-foreground/50"
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="8" x2="14" y2="14" />
            <line x1="14" y1="8" x2="8" y2="14" />
          </svg>
          <p className="text-xl font-medium">No entries match your search</p>
          <p className="text-sm mt-1">
            Try a different keyword or clear the search
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              inputRef.current?.focus();
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity duration-200 active:scale-95"
          >
            Clear search
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 auto-rows-fr">
        {filteredEntries.map((entry) => {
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
      )}
    </div>
  );
};

export default GuestbookWall;
