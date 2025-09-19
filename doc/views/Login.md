# Login.vue 登录页面文档

## 概述

Login.vue是用户登录页面组件，提供用户身份验证功能，包括用户名密码登录、记住密码、验证码验证等功能。

**文件位置**: `src/views/Login.vue`

## 页面功能

### 1. 登录功能
- 用户名密码登录
- 验证码验证
- 记住密码功能
- 自动登录功能
- 登录状态保持
- 登录错误处理

### 2. 页面结构
```vue
<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="login-background">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>
    
    <!-- 登录表单 -->
    <div class="login-form-container">
      <div class="login-form">
        <!-- 系统标题 -->
        <div class="login-header">
          <div class="logo">
            <img src="/logo.png" alt="Logo" />
          </div>
          <h1 class="title">{{ systemName }}</h1>
          <p class="subtitle">{{ systemDescription }}</p>
        </div>
        
        <!-- 登录表单 -->
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form-content"
          @keyup.enter="handleLogin"
        >
          <!-- 用户名输入框 -->
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              size="large"
              prefix-icon="User"
              clearable
              :disabled="loading"
            />
          </el-form-item>
          
          <!-- 密码输入框 -->
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              prefix-icon="Lock"
              show-password
              clearable
              :disabled="loading"
            />
          </el-form-item>
          
          <!-- 验证码输入框 -->
          <el-form-item prop="captcha" v-if="showCaptcha">
            <div class="captcha-container">
              <el-input
                v-model="loginForm.captcha"
                placeholder="请输入验证码"
                size="large"
                prefix-icon="Key"
                clearable
                :disabled="loading"
                class="captcha-input"
              />
              <div class="captcha-image" @click="refreshCaptcha">
                <img :src="captchaImage" alt="验证码" />
                <div class="captcha-refresh">
                  <el-icon><Refresh /></el-icon>
                </div>
              </div>
            </div>
          </el-form-item>
          
          <!-- 记住密码和忘记密码 -->
          <div class="login-options">
            <el-checkbox v-model="rememberPassword" :disabled="loading">
              记住密码
            </el-checkbox>
            <el-link type="primary" @click="handleForgotPassword">
              忘记密码？
            </el-link>
          </div>
          
          <!-- 登录按钮 -->
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
              class="login-button"
            >
              {{ loading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 其他登录方式 -->
        <div class="other-login" v-if="enableOtherLogin">
          <div class="divider">
            <span>其他登录方式</span>
          </div>
          <div class="other-login-buttons">
            <el-button
              v-if="enableWechatLogin"
              circle
              size="large"
              @click="handleWechatLogin"
            >
              <el-icon><ChatDotRound /></el-icon>
            </el-button>
            <el-button
              v-if="enableQQLogin"
              circle
              size="large"
              @click="handleQQLogin"
            >
              <el-icon><User /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 页脚信息 -->
    <div class="login-footer">
      <p>&copy; {{ currentYear }} {{ companyName }}. All rights reserved.</p>
      <p>Version {{ version }}</p>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getCaptcha } from '@/api/auth'
import { encrypt } from '@/utils/crypto'

// 路由和状态管理
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 响应式数据
const loginFormRef = ref(null)
const loading = ref(false)
const showCaptcha = ref(false)
const captchaImage = ref('')
const captchaKey = ref('')
const rememberPassword = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  captcha: ''
})

// 系统配置
const systemName = computed(() => import.meta.env.VITE_APP_NAME || '管理系统')
const systemDescription = computed(() => import.meta.env.VITE_APP_DESCRIPTION || '欢迎使用')
const companyName = computed(() => import.meta.env.VITE_COMPANY_NAME || '公司名称')
const version = computed(() => import.meta.env.VITE_APP_VERSION || '1.0.0')
const currentYear = computed(() => new Date().getFullYear())

// 其他登录方式配置
const enableOtherLogin = computed(() => import.meta.env.VITE_ENABLE_OTHER_LOGIN === 'true')
const enableWechatLogin = computed(() => import.meta.env.VITE_ENABLE_WECHAT_LOGIN === 'true')
const enableQQLogin = computed(() => import.meta.env.VITE_ENABLE_QQ_LOGIN === 'true')
</script>
```

## 表单验证

### 1. 验证规则
```javascript
// 表单验证规则
const loginRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码长度为 4 位', trigger: 'blur' }
  ]
})

// 自定义验证器
const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 2 || value.length > 20) {
    callback(new Error('用户名长度在 2 到 20 个字符'))
  } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    callback(new Error('用户名只能包含字母、数字和下划线'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度在 6 到 20 个字符'))
  } else {
    callback()
  }
}
```

### 2. 表单提交
```javascript
// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    // 表单验证
    await loginFormRef.value.validate()
    
    loading.value = true
    
    // 准备登录数据
    const loginData = {
      username: loginForm.username.trim(),
      password: encrypt(loginForm.password), // 密码加密
      captcha: loginForm.captcha,
      captchaKey: captchaKey.value,
      rememberPassword: rememberPassword.value
    }
    
    // 调用登录接口
    const result = await userStore.login(loginData)
    
    if (result.status) {
      ElMessage.success('登录成功')
      
      // 保存记住密码设置
      if (rememberPassword.value) {
        saveLoginInfo()
      } else {
        clearLoginInfo()
      }
      
      // 跳转到目标页面
      const redirect = route.query.redirect || '/'
      router.push(redirect)
    } else {
      ElMessage.error(result.msg || '登录失败')
      
      // 如果需要验证码，显示验证码
      if (result.needCaptcha) {
        showCaptcha.value = true
        await refreshCaptcha()
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error(error.message || '登录失败')
    
    // 刷新验证码
    if (showCaptcha.value) {
      await refreshCaptcha()
    }
  } finally {
    loading.value = false
  }
}
```

## 验证码处理

### 1. 获取验证码
```javascript
// 刷新验证码
const refreshCaptcha = async () => {
  try {
    const result = await getCaptcha()
    if (result.status) {
      captchaImage.value = result.data.image
      captchaKey.value = result.data.key
      loginForm.captcha = ''
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
    ElMessage.error('获取验证码失败')
  }
}

// 检查是否需要验证码
const checkNeedCaptcha = async () => {
  // 根据登录失败次数决定是否显示验证码
  const failCount = localStorage.getItem('loginFailCount') || 0
  if (failCount >= 3) {
    showCaptcha.value = true
    await refreshCaptcha()
  }
}
```

### 2. 登录失败处理
```javascript
// 处理登录失败
const handleLoginFail = () => {
  // 增加失败次数
  let failCount = parseInt(localStorage.getItem('loginFailCount') || '0')
  failCount++
  localStorage.setItem('loginFailCount', failCount.toString())
  
  // 失败3次后显示验证码
  if (failCount >= 3 && !showCaptcha.value) {
    showCaptcha.value = true
    refreshCaptcha()
  }
}

// 处理登录成功
const handleLoginSuccess = () => {
  // 清除失败次数
  localStorage.removeItem('loginFailCount')
}
```

## 记住密码功能

### 1. 保存登录信息
```javascript
// 保存登录信息
const saveLoginInfo = () => {
  const loginInfo = {
    username: loginForm.username,
    password: encrypt(loginForm.password), // 加密存储
    rememberPassword: true,
    saveTime: Date.now()
  }
  
  localStorage.setItem('loginInfo', JSON.stringify(loginInfo))
}

// 清除登录信息
const clearLoginInfo = () => {
  localStorage.removeItem('loginInfo')
}

// 加载保存的登录信息
const loadSavedLoginInfo = () => {
  try {
    const saved = localStorage.getItem('loginInfo')
    if (saved) {
      const loginInfo = JSON.parse(saved)
      
      // 检查保存时间（7天有效期）
      const saveTime = loginInfo.saveTime || 0
      const expireTime = 7 * 24 * 60 * 60 * 1000 // 7天
      
      if (Date.now() - saveTime < expireTime) {
        loginForm.username = loginInfo.username || ''
        loginForm.password = decrypt(loginInfo.password) || '' // 解密
        rememberPassword.value = loginInfo.rememberPassword || false
      } else {
        // 过期清除
        clearLoginInfo()
      }
    }
  } catch (error) {
    console.error('加载保存的登录信息失败:', error)
    clearLoginInfo()
  }
}
```

### 2. 自动登录
```javascript
// 检查自动登录
const checkAutoLogin = () => {
  const token = localStorage.getItem('token')
  const autoLogin = localStorage.getItem('autoLogin') === 'true'
  
  if (token && autoLogin) {
    // 验证token有效性
    userStore.getUserInfo().then(() => {
      // token有效，跳转到首页
      const redirect = route.query.redirect || '/'
      router.push(redirect)
    }).catch(() => {
      // token无效，清除自动登录
      localStorage.removeItem('autoLogin')
    })
  }
}
```

## 其他登录方式

### 1. 微信登录
```javascript
// 微信登录
const handleWechatLogin = () => {
  ElMessage.info('微信登录功能开发中...')
  
  // 实际实现中会调用微信登录SDK
  // const wechatLoginUrl = `https://open.weixin.qq.com/connect/qrconnect?appid=${WECHAT_APP_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=snsapi_login&state=${STATE}`
  // window.location.href = wechatLoginUrl
}

// QQ登录
const handleQQLogin = () => {
  ElMessage.info('QQ登录功能开发中...')
  
  // 实际实现中会调用QQ登录SDK
  // QC.Login({
  //   btnId: 'qq-login-btn'
  // })
}
```

### 2. 第三方登录回调处理
```javascript
// 处理第三方登录回调
const handleThirdPartyCallback = () => {
  const code = route.query.code
  const state = route.query.state
  const type = route.query.type
  
  if (code && type) {
    // 调用第三方登录接口
    thirdPartyLogin({ code, state, type }).then(result => {
      if (result.status) {
        ElMessage.success('登录成功')
        userStore.setToken(result.data.token)
        router.push('/')
      } else {
        ElMessage.error(result.msg || '第三方登录失败')
      }
    }).catch(error => {
      console.error('第三方登录失败:', error)
      ElMessage.error('第三方登录失败')
    })
  }
}
```

## 忘记密码

### 1. 忘记密码处理
```javascript
// 处理忘记密码
const handleForgotPassword = () => {
  ElMessageBox.prompt('请输入您的邮箱地址', '找回密码', {
    confirmButtonText: '发送重置邮件',
    cancelButtonText: '取消',
    inputPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    inputErrorMessage: '请输入正确的邮箱地址'
  }).then(({ value }) => {
    // 发送重置密码邮件
    sendResetPasswordEmail(value).then(result => {
      if (result.status) {
        ElMessage.success('重置密码邮件已发送，请查收')
      } else {
        ElMessage.error(result.msg || '发送失败')
      }
    }).catch(error => {
      console.error('发送重置密码邮件失败:', error)
      ElMessage.error('发送失败')
    })
  }).catch(() => {
    // 用户取消
  })
}
```

## 页面样式

### 1. 基础样式
```css
.login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.bg-shape.shape-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.bg-shape.shape-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.bg-shape.shape-3 {
  width: 100px;
  height: 100px;
  bottom: 20%;
  left: 20%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}
```

### 2. 表单样式
```css
.login-form-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo img {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.login-form-content {
  .el-form-item {
    margin-bottom: 20px;
  }
  
  .el-input {
    .el-input__wrapper {
      border-radius: 8px;
    }
  }
}

.captcha-container {
  display: flex;
  gap: 12px;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 100px;
  height: 40px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .captcha-refresh {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s ease;
    color: white;
  }
  
  &:hover .captcha-refresh {
    opacity: 1;
  }
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.login-button {
  width: 100%;
  height: 44px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
}
```

### 3. 其他登录方式样式
```css
.other-login {
  margin-top: 30px;
}

.divider {
  position: relative;
  text-align: center;
  margin-bottom: 20px;
  
  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--el-border-color);
  }
  
  span {
    background: white;
    padding: 0 16px;
    font-size: 12px;
    color: #999;
  }
}

.other-login-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
}
```

### 4. 页脚样式
```css
.login-footer {
  position: absolute;
  bottom: 20px;
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  z-index: 1;
  
  p {
    margin: 4px 0;
  }
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  // 加载保存的登录信息
  loadSavedLoginInfo()
  
  // 检查是否需要验证码
  checkNeedCaptcha()
  
  // 检查自动登录
  checkAutoLogin()
  
  // 处理第三方登录回调
  if (route.query.code) {
    handleThirdPartyCallback()
  }
  
  // 聚焦到用户名输入框
  nextTick(() => {
    if (loginFormRef.value) {
      const usernameInput = loginFormRef.value.$el.querySelector('input[type="text"]')
      if (usernameInput) {
        usernameInput.focus()
      }
    }
  })
})
```

## 使用示例

### 1. 路由配置
```javascript
{
  path: '/login',
  name: 'Login',
  component: () => import('@/views/Login.vue'),
  meta: {
    title: '用户登录',
    hideInMenu: true,
    hideInTabs: true
  }
}
```

### 2. 环境变量配置
```env
# 系统配置
VITE_APP_NAME=管理系统
VITE_APP_DESCRIPTION=欢迎使用管理系统
VITE_COMPANY_NAME=公司名称
VITE_APP_VERSION=1.0.0

# 第三方登录配置
VITE_ENABLE_OTHER_LOGIN=true
VITE_ENABLE_WECHAT_LOGIN=true
VITE_ENABLE_QQ_LOGIN=false
```

## 注意事项

1. **安全性**: 密码传输前进行加密处理
2. **用户体验**: 提供清晰的错误提示和加载状态
3. **响应式**: 适配移动端显示
4. **可访问性**: 支持键盘导航和屏幕阅读器
5. **性能**: 避免不必要的API调用

## 相关文档

- [用户状态管理文档](../stores/user.md)
- [认证API文档](../api/auth.md)
- [加密工具文档](../utils/crypto.md)

---

*最后更新时间：2025-09-19*
