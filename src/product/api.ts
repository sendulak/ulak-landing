import { sampleBrand } from '../data/demo';

/** Stands in for the dashboard's API client. Returns sample data and never touches the network. */
export const api = {
  async post<T>(url: string, _body?: unknown): Promise<{ data?: T; error?: string }> {
    await new Promise((resolve) => setTimeout(resolve, 700));
    if (url === '/api/brand/extract') return { data: sampleBrand as T };
    return { error: 'Not available in the demo.' };
  },
};
