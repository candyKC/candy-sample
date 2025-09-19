# fontSize.js 字体大小管理工具文档

## 概述

fontSize.js是字体大小管理工具，提供动态字体大小调整、持久化存储、响应式适配等功能，支持用户个性化字体大小设置。

**文件位置**: `src/utils/fontSize.js`

## 主要功能

### 1. 字体大小管理
- 预设字体大小级别
- 动态字体大小调整
- 本地存储持久化
- 全局样式更新
- 响应式字体适配

### 2. 核心方法

#### 字体大小配置
```javascript
/**
 * 字体大小配置
 */
export const fontSizeConfig = {
  // 字体大小级别
  levels: {
    small: {
      name: '小',
      value: 12,
      scale: 0.85,
      description: '适合视力较好的用户'
    },
    normal: {
      name: '标准',
      value: 14,
      scale: 1,
      description: '系统默认字体大小'
    },
    large: {
      name: '大',
      value: 16,
      scale: 1.15,
      description: '适合需要更大字体的用户'
    },
    xlarge: {
      name: '特大',
      value: 18,
      scale: 1.3,
      description: '适合视力不佳的用户'
    },
    xxlarge: {
      name: '超大',
      value: 20,
      scale: 1.45,
      description: '最大字体大小'
    }
  },
  
  // 默认字体大小
  default: 'normal',
  
  // 存储键名
  storageKey: 'app_font_size',
  
  // CSS变量名
  cssVariable: '--app-font-size',
  
  // 根元素选择器
  rootSelector: 'html'
}
```

#### FontSizeManager类
```javascript
/**
 * 字体大小管理器
 */
export class FontSizeManager {
  constructor(config = fontSizeConfig) {
    this.config = config
    this.currentLevel = this.config.default
    this.observers = new Set()
    
    this.init()
  }
  
  /**
   * 初始化
   */
  init() {
    // 从本地存储恢复设置
    this.loadFromStorage()
    
    // 应用字体大小
    this.applyFontSize()
    
    // 监听系统字体大小变化
    this.observeSystemFontSize()
  }
  
  /**
   * 设置字体大小级别
   * @param {String} level - 字体大小级别
   */
  setFontSize(level) {
    if (!this.config.levels[level]) {
      console.warn(`Invalid font size level: ${level}`)
      return false
    }
    
    const oldLevel = this.currentLevel
    this.currentLevel = level
    
    // 应用字体大小
    this.applyFontSize()
    
    // 保存到本地存储
    this.saveToStorage()
    
    // 通知观察者
    this.notifyObservers(level, oldLevel)
    
    return true
  }
  
  /**
   * 获取当前字体大小级别
   * @returns {String} 当前字体大小级别
   */
  getCurrentLevel() {
    return this.currentLevel
  }
  
  /**
   * 获取当前字体大小配置
   * @returns {Object} 字体大小配置对象
   */
  getCurrentConfig() {
    return this.config.levels[this.currentLevel]
  }
  
  /**
   * 获取当前字体大小值
   * @returns {Number} 字体大小值（px）
   */
  getCurrentSize() {
    return this.getCurrentConfig().value
  }
  
  /**
   * 获取当前缩放比例
   * @returns {Number} 缩放比例
   */
  getCurrentScale() {
    return this.getCurrentConfig().scale
  }
  
  /**
   * 应用字体大小
   */
  applyFontSize() {
    const config = this.getCurrentConfig()
    const rootElement = document.querySelector(this.config.rootSelector)
    
    if (rootElement) {
      // 设置CSS变量
      rootElement.style.setProperty(this.config.cssVariable, `${config.value}px`)
      rootElement.style.setProperty(`${this.config.cssVariable}-scale`, config.scale)
      
      // 设置根元素字体大小
      rootElement.style.fontSize = `${config.value}px`
      
      // 添加字体大小类名
      this.updateFontSizeClass(rootElement)
    }
    
    // 更新Element Plus组件字体大小
    this.updateElementPlusFontSize()
  }
  
  /**
   * 更新字体大小类名
   * @param {Element} element - 根元素
   */
  updateFontSizeClass(element) {
    // 移除所有字体大小类名
    Object.keys(this.config.levels).forEach(level => {
      element.classList.remove(`font-size-${level}`)
    })
    
    // 添加当前字体大小类名
    element.classList.add(`font-size-${this.currentLevel}`)
  }
  
  /**
   * 更新Element Plus组件字体大小
   */
  updateElementPlusFontSize() {
    const config = this.getCurrentConfig()
    const scale = config.scale
    
    // 创建或更新样式表
    let styleSheet = document.getElementById('font-size-override')
    if (!styleSheet) {
      styleSheet = document.createElement('style')
      styleSheet.id = 'font-size-override'
      document.head.appendChild(styleSheet)
    }
    
    // Element Plus组件字体大小覆盖
    const css = `
      .el-button {
        font-size: ${12 * scale}px !important;
      }
      
      .el-input__inner {
        font-size: ${14 * scale}px !important;
      }
      
      .el-table {
        font-size: ${14 * scale}px !important;
      }
      
      .el-table th,
      .el-table td {
        font-size: ${14 * scale}px !important;
      }
      
      .el-menu-item,
      .el-submenu__title {
        font-size: ${14 * scale}px !important;
      }
      
      .el-form-item__label {
        font-size: ${14 * scale}px !important;
      }
      
      .el-dialog__title {
        font-size: ${18 * scale}px !important;
      }
      
      .el-message {
        font-size: ${14 * scale}px !important;
      }
      
      .el-notification {
        font-size: ${14 * scale}px !important;
      }
      
      .el-breadcrumb__inner {
        font-size: ${14 * scale}px !important;
      }
      
      .el-tabs__item {
        font-size: ${14 * scale}px !important;
      }
      
      .el-card__header {
        font-size: ${16 * scale}px !important;
      }
      
      .el-card__body {
        font-size: ${14 * scale}px !important;
      }
    `
    
    styleSheet.textContent = css
  }
  
  /**
   * 从本地存储加载设置
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.config.storageKey)
      if (stored && this.config.levels[stored]) {
        this.currentLevel = stored
      }
    } catch (error) {
      console.warn('Failed to load font size from storage:', error)
    }
  }
  
  /**
   * 保存设置到本地存储
   */
  saveToStorage() {
    try {
      localStorage.setItem(this.config.storageKey, this.currentLevel)
    } catch (error) {
      console.warn('Failed to save font size to storage:', error)
    }
  }
  
  /**
   * 监听系统字体大小变化
   */
  observeSystemFontSize() {
    // 监听媒体查询变化
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mediaQuery.addEventListener('change', () => {
      this.applyFontSize()
    })
    
    // 监听窗口大小变化
    window.addEventListener('resize', this.debounce(() => {
      this.applyFontSize()
    }, 300))
  }
  
  /**
   * 添加观察者
   * @param {Function} observer - 观察者函数
   */
  addObserver(observer) {
    if (typeof observer === 'function') {
      this.observers.add(observer)
    }
  }
  
  /**
   * 移除观察者
   * @param {Function} observer - 观察者函数
   */
  removeObserver(observer) {
    this.observers.delete(observer)
  }
  
  /**
   * 通知所有观察者
   * @param {String} newLevel - 新的字体大小级别
   * @param {String} oldLevel - 旧的字体大小级别
   */
  notifyObservers(newLevel, oldLevel) {
    this.observers.forEach(observer => {
      try {
        observer(newLevel, oldLevel, this.getCurrentConfig())
      } catch (error) {
        console.error('Observer error:', error)
      }
    })
  }
  
  /**
   * 防抖函数
   * @param {Function} func - 要防抖的函数
   * @param {Number} wait - 等待时间
   * @returns {Function} 防抖后的函数
   */
  debounce(func, wait) {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
  
  /**
   * 重置为默认字体大小
   */
  reset() {
    this.setFontSize(this.config.default)
  }
  
  /**
   * 获取所有可用的字体大小级别
   * @returns {Array} 字体大小级别数组
   */
  getAvailableLevels() {
    return Object.keys(this.config.levels).map(key => ({
      key,
      ...this.config.levels[key]
    }))
  }
  
  /**
   * 销毁管理器
   */
  destroy() {
    this.observers.clear()
    
    // 移除样式表
    const styleSheet = document.getElementById('font-size-override')
    if (styleSheet) {
      styleSheet.remove()
    }
    
    // 重置根元素样式
    const rootElement = document.querySelector(this.config.rootSelector)
    if (rootElement) {
      rootElement.style.removeProperty(this.config.cssVariable)
      rootElement.style.removeProperty(`${this.config.cssVariable}-scale`)
      rootElement.style.removeProperty('font-size')
      
      Object.keys(this.config.levels).forEach(level => {
        rootElement.classList.remove(`font-size-${level}`)
      })
    }
  }
}
```

### 3. 工具函数

```javascript
/**
 * 创建字体大小管理器实例
 * @param {Object} config - 配置对象
 * @returns {FontSizeManager} 字体大小管理器实例
 */
export function createFontSizeManager(config) {
  return new FontSizeManager(config)
}

/**
 * 获取默认字体大小管理器实例
 * @returns {FontSizeManager} 默认字体大小管理器实例
 */
let defaultManager = null
export function getDefaultFontSizeManager() {
  if (!defaultManager) {
    defaultManager = new FontSizeManager()
  }
  return defaultManager
}

/**
 * 设置全局字体大小
 * @param {String} level - 字体大小级别
 * @returns {Boolean} 是否设置成功
 */
export function setGlobalFontSize(level) {
  const manager = getDefaultFontSizeManager()
  return manager.setFontSize(level)
}

/**
 * 获取当前全局字体大小级别
 * @returns {String} 当前字体大小级别
 */
export function getCurrentFontSizeLevel() {
  const manager = getDefaultFontSizeManager()
  return manager.getCurrentLevel()
}

/**
 * 获取当前全局字体大小值
 * @returns {Number} 当前字体大小值
 */
export function getCurrentFontSize() {
  const manager = getDefaultFontSizeManager()
  return manager.getCurrentSize()
}

/**
 * 计算相对字体大小
 * @param {Number} baseSize - 基础字体大小
 * @param {String} level - 字体大小级别（可选）
 * @returns {Number} 计算后的字体大小
 */
export function calculateRelativeFontSize(baseSize, level) {
  const manager = getDefaultFontSizeManager()
  const targetLevel = level || manager.getCurrentLevel()
  const config = fontSizeConfig.levels[targetLevel]
  
  if (!config) {
    return baseSize
  }
  
  return Math.round(baseSize * config.scale)
}

/**
 * 获取字体大小CSS变量值
 * @param {String} level - 字体大小级别（可选）
 * @returns {String} CSS变量值
 */
export function getFontSizeCSSVariable(level) {
  const targetLevel = level || getCurrentFontSizeLevel()
  const config = fontSizeConfig.levels[targetLevel]
  
  if (!config) {
    return '14px'
  }
  
  return `${config.value}px`
}

/**
 * 检查是否支持字体大小调整
 * @returns {Boolean} 是否支持
 */
export function isFontSizeSupported() {
  return typeof Storage !== 'undefined' && 
         typeof document !== 'undefined' && 
         document.querySelector
}

/**
 * 获取系统推荐的字体大小级别
 * @returns {String} 推荐的字体大小级别
 */
export function getRecommendedFontSizeLevel() {
  // 检查用户代理
  const userAgent = navigator.userAgent.toLowerCase()
  
  // 移动设备推荐较大字体
  if (/mobile|android|iphone|ipad/.test(userAgent)) {
    return 'large'
  }
  
  // 检查屏幕分辨率
  const screenWidth = window.screen.width
  const screenHeight = window.screen.height
  const pixelRatio = window.devicePixelRatio || 1
  
  // 高分辨率屏幕推荐较大字体
  if (screenWidth * pixelRatio > 2560 || screenHeight * pixelRatio > 1440) {
    return 'large'
  }
  
  // 检查用户偏好
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'large'
  }
  
  return 'normal'
}
```

### 4. Vue 3 Composition API集成

```javascript
/**
 * Vue 3 字体大小组合式API
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

export function useFontSize() {
  const manager = getDefaultFontSizeManager()
  const currentLevel = ref(manager.getCurrentLevel())
  const currentConfig = ref(manager.getCurrentConfig())
  
  // 计算属性
  const currentSize = computed(() => currentConfig.value.value)
  const currentScale = computed(() => currentConfig.value.scale)
  const availableLevels = computed(() => manager.getAvailableLevels())
  
  // 观察者函数
  const observer = (newLevel, oldLevel, config) => {
    currentLevel.value = newLevel
    currentConfig.value = config
  }
  
  // 设置字体大小
  const setFontSize = (level) => {
    return manager.setFontSize(level)
  }
  
  // 重置字体大小
  const resetFontSize = () => {
    manager.reset()
  }
  
  // 计算相对字体大小
  const calculateSize = (baseSize) => {
    return calculateRelativeFontSize(baseSize, currentLevel.value)
  }
  
  // 生命周期
  onMounted(() => {
    manager.addObserver(observer)
  })
  
  onBeforeUnmount(() => {
    manager.removeObserver(observer)
  })
  
  return {
    currentLevel: readonly(currentLevel),
    currentConfig: readonly(currentConfig),
    currentSize,
    currentScale,
    availableLevels,
    setFontSize,
    resetFontSize,
    calculateSize
  }
}
```

## 使用示例

### 1. 基础使用
```javascript
import { getDefaultFontSizeManager, setGlobalFontSize } from '@/utils/fontSize'

// 获取管理器实例
const fontSizeManager = getDefaultFontSizeManager()

// 设置字体大小
setGlobalFontSize('large')

// 获取当前字体大小
console.log('当前字体大小:', fontSizeManager.getCurrentSize())
```

### 2. Vue组件中使用
```vue
<template>
  <div class="font-size-control">
    <label>字体大小：</label>
    <el-select v-model="currentLevel" @change="handleFontSizeChange">
      <el-option
        v-for="level in availableLevels"
        :key="level.key"
        :label="level.name"
        :value="level.key"
      >
        <span>{{ level.name }}</span>
        <span style="float: right; color: #8492a6;">{{ level.value }}px</span>
      </el-option>
    </el-select>
  </div>
</template>

<script setup>
import { useFontSize } from '@/utils/fontSize'

const {
  currentLevel,
  availableLevels,
  setFontSize
} = useFontSize()

const handleFontSizeChange = (level) => {
  setFontSize(level)
}
</script>
```

### 3. 响应式字体大小
```vue
<template>
  <div class="responsive-text" :style="textStyle">
    这是响应式字体大小的文本
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useFontSize } from '@/utils/fontSize'

const { calculateSize } = useFontSize()

const textStyle = computed(() => ({
  fontSize: `${calculateSize(16)}px`,
  lineHeight: calculateSize(24) / calculateSize(16)
}))
</script>
```

### 4. 自定义字体大小配置
```javascript
import { createFontSizeManager } from '@/utils/fontSize'

const customConfig = {
  levels: {
    tiny: { name: '极小', value: 10, scale: 0.7 },
    small: { name: '小', value: 12, scale: 0.85 },
    normal: { name: '标准', value: 14, scale: 1 },
    large: { name: '大', value: 16, scale: 1.15 },
    huge: { name: '巨大', value: 22, scale: 1.6 }
  },
  default: 'normal',
  storageKey: 'custom_font_size'
}

const customManager = createFontSizeManager(customConfig)
```

### 5. 字体大小观察者
```javascript
import { getDefaultFontSizeManager } from '@/utils/fontSize'

const manager = getDefaultFontSizeManager()

// 添加观察者
const observer = (newLevel, oldLevel, config) => {
  console.log(`字体大小从 ${oldLevel} 变更为 ${newLevel}`)
  console.log('新配置:', config)
  
  // 执行自定义逻辑
  updateCustomComponents(config)
}

manager.addObserver(observer)

// 移除观察者
// manager.removeObserver(observer)
```

## CSS样式配置

### 1. CSS变量定义
```css
:root {
  --app-font-size: 14px;
  --app-font-size-scale: 1;
}

/* 字体大小级别类 */
.font-size-small {
  --app-font-size: 12px;
  --app-font-size-scale: 0.85;
}

.font-size-normal {
  --app-font-size: 14px;
  --app-font-size-scale: 1;
}

.font-size-large {
  --app-font-size: 16px;
  --app-font-size-scale: 1.15;
}

.font-size-xlarge {
  --app-font-size: 18px;
  --app-font-size-scale: 1.3;
}

.font-size-xxlarge {
  --app-font-size: 20px;
  --app-font-size-scale: 1.45;
}
```

### 2. 响应式字体大小
```css
/* 使用CSS变量的响应式字体 */
.responsive-text {
  font-size: var(--app-font-size);
}

.responsive-title {
  font-size: calc(var(--app-font-size) * 1.5);
}

.responsive-small {
  font-size: calc(var(--app-font-size) * 0.875);
}

/* 媒体查询适配 */
@media (max-width: 768px) {
  .font-size-small { --app-font-size: 13px; }
  .font-size-normal { --app-font-size: 15px; }
  .font-size-large { --app-font-size: 17px; }
}
```

## 注意事项

1. **性能考虑**: 避免频繁更改字体大小，使用防抖处理
2. **兼容性**: 确保在不支持CSS变量的浏览器中有降级方案
3. **可访问性**: 提供足够的字体大小选项满足不同用户需求
4. **响应式**: 在不同设备上合理调整字体大小
5. **组件适配**: 确保第三方组件也能响应字体大小变化

## 相关文档

- [主题系统文档](./theme.md)
- [FontSizeSwitch组件文档](../components/common/FontSizeSwitch.md)
- [响应式设计文档](../styles/responsive.md)

---

*最后更新时间：2025-09-19*
