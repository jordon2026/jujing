<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <div class="logo-icon">JJ</div>
        <h2>聚景科技管理后台</h2>
        <p>专注网站建设，平台系统开发10年</p>
      </div>
      
      <!-- 纯 div 包裹，不使用 form 标签，彻底避免 Edge 表单提交问题 -->
      <div class="login-form">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          @keyup.enter="handleLogin"
          @submit.prevent
          novalidate
        >
          <el-form-item prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              size="large"
              :prefix-icon="User"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              :type="showPwd ? 'text' : 'text'"
              placeholder="请输入密码"
              size="large"
              :prefix-icon="Lock"
              autocomplete="off"
            >
              <template #suffix>
                <span class="pwd-toggle" @mousedown.prevent="showPwd = true" @mouseup.prevent="showPwd = false" @mouseleave.prevent="showPwd = false">
                  <el-icon v-if="showPwd"><View /></el-icon>
                  <el-icon v-else><Hide /></el-icon>
                </span>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item prop="captchaCode">
            <div class="captcha-row">
              <el-input
                v-model="form.captchaCode"
                placeholder="请输入验证码"
                size="large"
                :prefix-icon="Key"
                class="captcha-input"
                maxlength="4"
                autocomplete="off"
              />
              <div class="captcha-image" @click="refreshCaptcha">
                <img v-if="captchaUrl" :src="captchaUrl" alt="验证码" />
                <div v-else class="captcha-placeholder">点击获取</div>
              </div>
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="login-btn"
              :loading="loading"
              @click="handleLogin"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key, View, Hide } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { login, getCaptcha } from '@/api/auth'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)
const showPwd = ref(false)
const captchaUrl = ref('')
const captchaId = ref('')

const form = reactive({
  username: '',
  password: '',
  captchaCode: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  captchaCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码为4位字符', trigger: 'blur' }
  ]
}

// 获取验证码
const refreshCaptcha = async () => {
  try {
    const res = await getCaptcha()
    captchaUrl.value = res.url
    captchaId.value = res.captchaId
    form.captchaCode = ''
  } catch (error) {
    ElMessage.error('获取验证码失败')
  }
}

const handleLogin = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (!captchaId.value) {
    ElMessage.warning('请先获取验证码')
    return
  }

  // 保存当前表单数据，防止被清空
  const formData = {
    username: form.username,
    password: form.password,
    captchaCode: form.captchaCode
  }

  loading.value = true
  try {
    const res = await login({
      username: formData.username,
      password: formData.password,
      captchaId: captchaId.value,
      captchaCode: formData.captchaCode
    })
    userStore.setToken(res.token)
    userStore.setUserInfo(res.user)
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    // 显示具体错误信息
    ElMessage.error(error.message || '登录失败，请重试')
    // 登录失败后刷新验证码
    refreshCaptcha()
    // 恢复表单数据（Edge浏览器兼容）
    form.username = formData.username
    form.password = formData.password
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  refreshCaptcha()
})
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #001529 0%, #002140 100%);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(24,144,255,0.1) 0%, transparent 50%);
    animation: rotate 30s linear infinite;
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.login-box {
  width: 400px;
  padding: 40px;
  background: rgba(255,255,255,0.95);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
  
  .logo-icon {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #1890ff, #722ed1);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 700;
    color: #fff;
    margin: 0 auto 16px;
  }
  
  h2 {
    font-size: 24px;
    color: #001529;
    margin-bottom: 8px;
  }
  
  p {
    font-size: 14px;
    color: #8c8c8c;
  }
}

.login-form {
  .pwd-toggle {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    color: #909399;
    &:hover {
      color: #1890ff;
    }
  }

  .captcha-row {
    display: flex;
    gap: 12px;
    
    .captcha-input {
      flex: 1;
    }
    
    .captcha-image {
      width: 160px;
      height: 50px;
      border-radius: 4px;
      overflow: hidden;
      cursor: pointer;
      border: 1px solid #dcdfe6;
      
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      
      .captcha-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #909399;
        background: #f5f7fa;
      }
      
      &:hover {
        border-color: #1890ff;
      }
    }
  }
  
  .login-btn {
    width: 100%;
    background: linear-gradient(135deg, #1890ff, #722ed1);
    border: none;
    
    &:hover {
      opacity: 0.9;
    }
  }
}

</style>
