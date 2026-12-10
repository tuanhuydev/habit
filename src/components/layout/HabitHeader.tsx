import { IconButton, Tooltip } from '@mui/material';
import { Settings } from 'lucide-react';
import { createPortal } from 'react-dom';

import { useHabitTranslation } from '@/hooks/useI18n';

interface HabitHeaderProps {
  /**
   * The shell's appbar slot. `null` while the shell is still creating it,
   * `undefined` when there is none (standalone, or an older shell).
   */
  slot?: HTMLElement | null;
  onOpenSettings: () => void;
}

/**
 * Settings button: in the shell's appbar slot when lent one, otherwise at
 * the end of the tab bar (see `inline`).
 */
export const HabitHeader = ({ slot, onOpenSettings }: HabitHeaderProps) => {
  const { t } = useHabitTranslation();
  if (!slot) return null;
  return createPortal(
    <SettingsButton label={t('header.settings')} onClick={onOpenSettings} />,
    slot
  );
};

export const SettingsButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <Tooltip title={label}>
    <IconButton aria-label={label} onClick={onClick} sx={{ ml: 'auto' }}>
      <Settings size={20} aria-hidden />
    </IconButton>
  </Tooltip>
);
