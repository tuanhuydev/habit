import { Box, SxProps, Tab, Tabs } from '@mui/material';
import {
  CalendarCheck,
  CalendarDays,
  ListChecks,
  LucideIcon,
} from 'lucide-react';
import { ReactNode, SyntheticEvent } from 'react';

export interface PageTabItem {
  id: string;
  label: string;
}

const ICONS: Record<string, LucideIcon> = {
  today: CalendarCheck,
  month: CalendarDays,
  habits: ListChecks,
};

interface PageTabsProps {
  tabs: PageTabItem[];
  value: number;
  onChange: (index: number) => void;
  ariaLabel: string;
  /** Rendered at the end of the tab bar (e.g. the settings button). */
  end?: ReactNode;
}

export const PageTabs = ({
  tabs,
  value,
  onChange,
  ariaLabel,
  end,
}: PageTabsProps) => (
  <Box sx={BarSx}>
    <Tabs
      value={value}
      onChange={(_: SyntheticEvent, next: number) => onChange(next)}
      variant='scrollable'
      scrollButtons={false}
      aria-label={ariaLabel}
      sx={{ flex: 1, minWidth: 0 }}
    >
      {tabs.map((tab, index) => {
        const Icon = ICONS[tab.id];
        return (
          <Tab
            key={tab.id}
            id={`habit-tab-${tab.id}`}
            aria-controls={`habit-tabpanel-${tab.id}`}
            label={tab.label}
            icon={Icon ? <Icon size={20} aria-hidden /> : undefined}
            iconPosition='start'
            value={index}
          />
        );
      })}
    </Tabs>
    {end}
  </Box>
);

// Styles
const BarSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  p: { xs: '8px 8px 0', sm: '12px 16px 0', md: '12px 20px 0' },
  borderBottom: '1px solid',
  borderColor: 'divider',
};
