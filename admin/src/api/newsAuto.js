import request from '@/utils/request'

export const getNewsAutoConfig = () => request.get('/news/auto/config')
export const saveNewsAutoConfig = (data) => request.put('/news/auto/config', data)
export const fetchNewsNow = () => request.post('/news/auto/fetch')
export const getNewsAutoLogs = () => request.get('/news/auto/logs')
