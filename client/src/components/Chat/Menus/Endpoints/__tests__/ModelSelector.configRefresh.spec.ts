import { QueryKeys } from 'librechat-data-provider';
import type { QueryClient } from '@tanstack/react-query';
import { activateSelectorCatalogs } from '../ModelSelector';
import { activateCatalog } from '~/hooks/useCatalogWarmup';

jest.mock('~/hooks/useCatalogWarmup', () => ({
  ...jest.requireActual('~/hooks/useCatalogWarmup'),
  activateCatalog: jest.fn(),
}));

it('activates only the supported model and agent catalogs', () => {
  jest.mocked(activateCatalog).mockClear();
  activateSelectorCatalogs(true, { invalidateQueries: jest.fn() });
  expect(jest.mocked(activateCatalog).mock.calls).toEqual([['models'], ['agents']]);
});

describe('activateSelectorCatalogs', () => {
  it('refreshes endpoint and startup config when the selector opens', () => {
    const invalidateQueries = jest.fn();
    const queryClient = { invalidateQueries } as Pick<QueryClient, 'invalidateQueries'>;

    activateSelectorCatalogs(true, queryClient);

    expect(invalidateQueries).toHaveBeenCalledWith([QueryKeys.endpoints]);
    expect(invalidateQueries).toHaveBeenCalledWith([QueryKeys.startupConfig]);
    expect(invalidateQueries).toHaveBeenCalledWith([QueryKeys.models]);
  });

  it('does not refresh config when the selector closes', () => {
    const invalidateQueries = jest.fn();
    const queryClient = { invalidateQueries } as Pick<QueryClient, 'invalidateQueries'>;

    activateSelectorCatalogs(false, queryClient);

    expect(invalidateQueries).not.toHaveBeenCalled();
  });
});
