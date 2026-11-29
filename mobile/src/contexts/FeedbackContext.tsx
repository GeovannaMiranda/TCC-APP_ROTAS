import { useCallback, useMemo, useState, type PropsWithChildren } from 'react';
import { Portal, Snackbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createSafeContext } from '@/core/context/createSafeContext';
import { palette } from '@/theme';

export type FeedbackKind = 'success' | 'error' | 'info';

interface FeedbackContextValue {
  notify(message: string, kind?: FeedbackKind): void;
}

const COLORS: Record<FeedbackKind, string> = {
  success: palette.delivered,
  error: palette.failed,
  info: palette.asphaltSoft,
};

const HEADER_HEIGHT = 64;

const [Provider, useFeedback] = createSafeContext<FeedbackContextValue>('Feedback');

export function FeedbackProvider({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const [feedback, setFeedback] = useState<{ message: string; kind: FeedbackKind } | null>(null);

  const notify = useCallback((message: string, kind: FeedbackKind = 'info') => setFeedback({ message, kind }), []);
  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <Provider value={value}>
      {children}
      <Portal>
        <Snackbar
          visible={feedback !== null}
          onDismiss={() => setFeedback(null)}
          duration={4000}
          wrapperStyle={{ top: insets.top + HEADER_HEIGHT, bottom: 'auto' }}
          style={{ backgroundColor: COLORS[feedback?.kind ?? 'info'] }}
          action={{ label: 'OK', textColor: palette.white, onPress: () => setFeedback(null) }}
        >
          {feedback?.message}
        </Snackbar>
      </Portal>
    </Provider>
  );
}

export { useFeedback };
