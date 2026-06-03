import axiosClient from "./axiosClient";

const aiApi = {
  predictSkin: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    return axiosClient.post('/ai/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default aiApi;