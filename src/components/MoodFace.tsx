import { Angry, Frown, Laugh, LucideProps, Meh, Smile } from 'lucide-react';

export const MOODS = [1, 2, 3, 4, 5] as const;

const FACES = {
  1: Angry,
  2: Frown,
  3: Meh,
  4: Smile,
  5: Laugh,
} as const;

/** Bad → good, readable on light and dark paper. */
export const MOOD_COLORS: Record<number, string> = {
  1: '#C42C32',
  2: '#E0865A',
  3: '#D9A441',
  4: '#7FA66B',
  5: '#2F9E62',
};

interface MoodFaceProps extends LucideProps {
  mood: number;
  /** Accessible name; the face is decorative without it. */
  title?: string;
}

export const MoodFace = ({ mood, title, ...props }: MoodFaceProps) => {
  const Face = FACES[mood as keyof typeof FACES] ?? Meh;
  return title ? (
    <Face role='img' aria-label={title} {...props} />
  ) : (
    <Face aria-hidden {...props} />
  );
};
