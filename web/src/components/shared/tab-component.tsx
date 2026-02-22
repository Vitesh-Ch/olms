"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TabItem {
  name: string;
  content: React.ReactNode;
}

interface TabComponentProps {
  tabs: TabItem[];
  defaultTab: string;
  tabBo?: boolean;
  isDepartmentSeeds?: boolean;
}

// tab-component.tsx
export function TabComponent({ tabs, defaultTab,tabBo, isDepartmentSeeds }: TabComponentProps) {
  return (
    <Tabs defaultValue={defaultTab || tabs[0]?.name} className="mt-6">
      <TabsList
        className={!isDepartmentSeeds ? `grid w-full grid-cols-${tabs.length} bg-transparent` : "flex flex-wrap w-full h-auto bg-gray-200 rounded-lg gap-2 justify-start"}
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.name}
            value={tab.name}
            className={
              tabBo
                ? "flex-1 whitespace-nowrap text-center bg-gray-200 rounded-[10px] px-2 py-2 text-xs sm:text-sm md:text-base text-gray-700 hover:bg-gray-300 transition-colors duration-200 data-[state=active]:bg-[#008F83] data-[state=active]:text-white"
                : "font-bold text-[16px] text-center data-[state=active]:text-[#4BBA5C] data-[state=inactive]:text-gray-400 data-[state=active]:border-b-2 data-[state=active]:border-[#4BBA5C]"
            }
          >
            {tab.name}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.name} value={tab.name}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
