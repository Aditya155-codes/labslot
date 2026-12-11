import axios from 'axios'

const axiosClient = axios.create({ baseURL: '/api' })

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('labslot-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default axiosClient
