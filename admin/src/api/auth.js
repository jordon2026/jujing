import request from '@/utils/request'

// 获取验证码
export const getCaptcha = () => {
  return new Promise((resolve, reject) => {
    fetch('/api/auth/captcha', {
      method: 'GET',
      credentials: 'include'
    })
      .then(response => response.json())
      .then(data => {
        resolve({ url: data.url, captchaId: data.captchaId })
      })
      .catch(reject)
  })
}

export const login = (data) => {
  return request.post('/auth/login', data)
}

export const getUserInfo = () => {
  return request.get('/auth/info')
}

export const changePassword = (data) => {
  return request.post('/auth/change-password', data)
}
