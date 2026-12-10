import { Box, Paper, SxProps, Typography } from '@mui/material';
import { PropsWithChildren, ReactNode } from 'react';

interface SectionCardProps extends PropsWithChildren {
  title: string;
  /** Right side of the title row. */
  action?: ReactNode;
}

export const SectionCard = ({ title, action, children }: SectionCardProps) => (
  <Paper variant='outlined' component='section' sx={CardSx}>
    <Box sx={TitleRowSx}>
      <Typography variant='h3' component='h2'>
        {title}
      </Typography>
      {action}
    </Box>
    {children}
  </Paper>
);

// Styles
const CardSx: SxProps = {
  p: { xs: 1.5, sm: 2 },
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  minWidth: 0,
};

const TitleRowSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  minHeight: 32,
};
