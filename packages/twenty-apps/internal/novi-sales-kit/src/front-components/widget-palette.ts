export type WidgetPalette = {
  text: string;
  textMuted: string;
  track: string;
  bar: string;
  barDone: string;
};

export const getWidgetPalette = (colorScheme: 'light' | 'dark'): WidgetPalette =>
  colorScheme === 'dark'
    ? {
        text: '#ebebeb',
        textMuted: '#999999',
        track: '#2e2e2e',
        bar: '#5e90f2',
        barDone: '#4fb783',
      }
    : {
        text: '#333333',
        textMuted: '#838383',
        track: '#ebebeb',
        bar: '#3e63dd',
        barDone: '#30a46c',
      };
