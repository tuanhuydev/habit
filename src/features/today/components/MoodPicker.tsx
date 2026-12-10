import { Box, IconButton, SxProps, Tooltip } from '@mui/material';

import { MOOD_COLORS, MoodFace, MOODS } from '@/components/MoodFace';
import { SectionCard } from '@/components/SectionCard';
import { useHabitTranslation } from '@/hooks/useI18n';

interface MoodPickerProps {
  value: number | null;
  onChange: (mood: number | null) => void;
}

export const MoodPicker = ({ value, onChange }: MoodPickerProps) => {
  const { t } = useHabitTranslation();
  return (
    <SectionCard title={t('today.mood')}>
      <Box role='radiogroup' aria-label={t('today.mood')} sx={RowSx}>
        {MOODS.map(mood => {
          const selected = value === mood;
          return (
            <Tooltip key={mood} title={t(`mood.${mood}`)}>
              <IconButton
                role='radio'
                aria-checked={selected}
                aria-label={t(`mood.${mood}`)}
                // Tapping the selected face clears it.
                onClick={() => onChange(selected ? null : mood)}
                sx={{
                  color: selected ? MOOD_COLORS[mood] : 'text.secondary',
                  opacity: value === null || selected ? 1 : 0.55,
                  transform: selected ? 'scale(1.15)' : 'none',
                  transition: 'transform 120ms, opacity 120ms',
                }}
              >
                <MoodFace mood={mood} size={34} strokeWidth={1.75} />
              </IconButton>
            </Tooltip>
          );
        })}
      </Box>
    </SectionCard>
  );
};

// Styles
const RowSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  maxWidth: 320,
};
