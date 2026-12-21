export type WidgetPalette = {
  text: string;
  textMuted: string;
  track: string;
  bar: string;
  barDone: string;
  warning: string;
  danger: string;
  border: string;
  surface: string;
};

export const getWidgetPalette = (colorScheme: 'light' | 'dark'): WidgetPalette =>
  colorScheme === 'dark'
    ? {
        text: '#ebebeb',
        textMuted: '#999999',
        track: '#2e2e2e',
        bar: '#5e90f2',
        barDone: '#4fb783',
        warning: '#f5a524',
        danger: '#e5584f',
        border: '#3a3a3a',
        surface: '#171717',
      }
    : {
        text: '#333333',
        textMuted: '#838383',
        track: '#ebebeb',
        bar: '#3e63dd',
        barDone: '#30a46c',
        warning: '#b45f06',
        danger: '#cd2b31',
        border: '#d6d6d6',
        surface: '#ffffff',
      };
