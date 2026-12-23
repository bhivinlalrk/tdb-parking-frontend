import { createContext, useContext } from 'react';
import { api } from '@/api/client';
import type { ParkingApi } from '@/api/types';

/** Defaults to the app's API. Tests provide one with its own delay, failures and clock. */
export const ApiContext = createContext<ParkingApi>(api);

export const useApi = () => useContext(ApiContext);
