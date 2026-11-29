import { env } from '@/config/env';
import { ApiClient } from '@/core/http/ApiClient';
import { SessionStorage } from '@/core/storage/SessionStorage';
import { AuthService } from './AuthService';
import { ContactService } from './ContactService';
import { FilePickerService } from './FilePickerService';
import { LocationService } from './LocationService';
import { RouteService } from './RouteService';

export const apiClient = new ApiClient(env.apiUrl, env.requestTimeoutMs);
export const sessionStorage = new SessionStorage();
export const authService = new AuthService(apiClient);
export const routeService = new RouteService(apiClient);
export const locationService = new LocationService();
export const filePickerService = new FilePickerService();
export const contactService = new ContactService();

export type { PickedFile } from './FilePickerService';
