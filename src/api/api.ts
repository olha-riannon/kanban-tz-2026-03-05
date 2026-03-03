function getStorage(key: string) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function setStorage(key: string, data: any) {
  localStorage.setItem(key, JSON.stringify(data));
}

const api = {
  get<T>(url: string): Promise<{ data: T }> {
    return new Promise((resolve) => {
      let data;
      if (url === "/projects") {
        data = getStorage("projects");
      } else {
        data = [];
      }
      setTimeout(() => resolve({ data }), 200); // small delay to simulate the request
    });
  },

  post<T>(url: string, payload: any): Promise<{ data: T }> {
    return new Promise((resolve) => {
      if (url === "/projects") {
        const projects = getStorage("projects");
        projects.push(payload);
        setStorage("projects", projects);
        setTimeout(() => resolve({ data: payload }), 200);
      }
    });
  },

  patch<T>(url: string, payload: any): Promise<{ data: T }> {
    return new Promise((resolve) => {
      if (url.startsWith("/projects/")) {
        const id = Number(url.split("/")[2]);
        const projects = getStorage("projects");
        const index = projects.findIndex((p: any) => p.id === id);
        if (index !== -1) {
          projects[index] = { ...projects[index], ...payload };
          setStorage("projects", projects);
          resolve({ data: projects[index] });
        }
      }
    });
  },

  delete<T>(url: string): Promise<void> {
    return new Promise((resolve) => {
      if (url.startsWith("/projects/")) {
        const id = Number(url.split("/")[2]);
        const projects = getStorage("projects");
        const updated = projects.filter((p: any) => p.id !== id);
        setStorage("projects", updated);
        resolve();
      }
    });
  },
};

export default api;
