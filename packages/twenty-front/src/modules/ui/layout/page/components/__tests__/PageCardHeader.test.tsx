import { PageCardHeader } from '@/ui/layout/page/components/PageCardHeader';
import { useNavigationDrawerExpanded } from '@/ui/navigation/navigation-drawer/hooks/useNavigationDrawerExpanded';
import { useIsMobile } from 'twenty-ui/utilities';
import { render, screen } from '@testing-library/react';

jest.mock(
  '@/ui/navigation/navigation-drawer/hooks/useNavigationDrawerExpanded',
);
jest.mock('twenty-ui/utilities', () => ({
  ...jest.requireActual('twenty-ui/utilities'),
  useIsMobile: jest.fn(),
}));

jest.mock(
  '@/ui/navigation/navigation-drawer/components/NavigationDrawerCollapseButton',
  () => ({
    NavigationDrawerCollapseButton: () => (
      <button type="button">Expand sidebar</button>
    ),
  }),
);

describe('PageCardHeader', () => {
  beforeEach(() => {
    jest.mocked(useIsMobile).mockReturnValue(false);
    jest.mocked(useNavigationDrawerExpanded).mockReturnValue(false);
  });

  it('offers the expand affordance on desktop when the drawer is collapsed', () => {
    render(<PageCardHeader title="Profile" />);

    expect(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeInTheDocument();
  });

  it('offers the expand affordance on mobile when the drawer is collapsed', () => {
    jest.mocked(useIsMobile).mockReturnValue(true);

    render(<PageCardHeader title="Profile" />);

    expect(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeInTheDocument();
  });

  it('hides the expand affordance while the drawer is expanded', () => {
    jest.mocked(useNavigationDrawerExpanded).mockReturnValue(true);

    render(<PageCardHeader title="Profile" />);

    expect(
      screen.queryByRole('button', { name: 'Expand sidebar' }),
    ).not.toBeInTheDocument();
  });
});
