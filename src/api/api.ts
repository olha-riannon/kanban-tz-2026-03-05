import axios from "axios";

const BASE_URL = "https://69a854a137caab4b8c617218.mockapi.io/api/kanban";

const api = {
  get<T>(endpoint: string): Promise<{ data: T }> {
    return axios
      .get<T>(`${BASE_URL}/${endpoint}`)
      .then((res) => ({ data: res.data }));
  },

  post<T>(endpoint: string, payload: any): Promise<{ data: T }> {
    return axios
      .post<T>(`${BASE_URL}/${endpoint}`, payload)
      .then((res) => ({ data: res.data }));
  },

  patch<T>(endpoint: string, payload: any): Promise<{ data: T }> {
    return axios
      .patch<T>(`${BASE_URL}/${endpoint}`, payload)
      .then((res) => ({ data: res.data }));
  },

  delete<T>(endpoint: string): Promise<void> {
    return axios.delete(`${BASE_URL}/${endpoint}`).then(() => {});
  },
};

export default api;
