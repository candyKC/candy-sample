# WangEditor.vue 富文本编辑器组件文档

## 概述

WangEditor.vue是基于wangEditor的富文本编辑器组件，提供完整的富文本编辑功能，支持图片上传、表格编辑、代码高亮等特性。

**文件位置**: `src/components/common/WangEditor.vue`

## 组件功能

### 1. 编辑功能
- 文本格式化（加粗、斜体、下划线等）
- 字体和字号设置
- 文本颜色和背景色
- 段落对齐和缩进
- 有序和无序列表
- 插入链接和图片
- 表格编辑
- 代码块和代码高亮
- 撤销和重做操作

### 2. 组件结构
```vue
<template>
  <div class="wang-editor-container">
    <!-- 工具栏 -->
    <div ref="toolbarRef" class="editor-toolbar"></div>
    
    <!-- 编辑器 -->
    <div
      ref="editorRef"
      class="editor-content"
      :style="{ height: editorHeight }"
    ></div>
    
    <!-- 字数统计 -->
    <div class="editor-footer" v-if="showWordCount">
      <span class="word-count">
        字数：{{ wordCount }} / {{ maxLength || '无限制' }}
      </span>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { createEditor, createToolbar } from '@wangeditor/editor'
import { ElMessage } from 'element-plus'

// Props定义
const props = defineProps({
  // 编辑器内容
  modelValue: {
    type: String,
    default: ''
  },
  // 编辑器高度
  height: {
    type: [String, Number],
    default: 300
  },
  // 占位符
  placeholder: {
    type: String,
    default: '请输入内容...'
  },
  // 是否只读
  readonly: {
    type: Boolean,
    default: false
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false
  },
  // 最大字符数
  maxLength: {
    type: Number,
    default: null
  },
  // 是否显示字数统计
  showWordCount: {
    type: Boolean,
    default: false
  },
  // 工具栏配置
  toolbarConfig: {
    type: Object,
    default: () => ({})
  },
  // 编辑器配置
  editorConfig: {
    type: Object,
    default: () => ({})
  },
  // 上传图片的URL
  uploadImgUrl: {
    type: String,
    default: '/api/upload/image'
  },
  // 上传图片的请求头
  uploadImgHeaders: {
    type: Object,
    default: () => ({
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    })
  }
})

// Emits定义
const emit = defineEmits(['update:modelValue', 'change', 'focus', 'blur'])

// 响应式数据
const toolbarRef = ref(null)
const editorRef = ref(null)
const editor = ref(null)
const toolbar = ref(null)
const wordCount = ref(0)

// 计算属性
const editorHeight = computed(() => {
  if (typeof props.height === 'number') {
    return `${props.height}px`
  }
  return props.height
})

// 默认工具栏配置
const defaultToolbarConfig = {
  excludeKeys: [
    'group-video', // 排除视频功能
    'fullScreen' // 排除全屏功能
  ]
}

// 默认编辑器配置
const defaultEditorConfig = {
  placeholder: props.placeholder,
  readOnly: props.readonly,
  MENU_CONF: {
    // 上传图片配置
    uploadImage: {
      server: props.uploadImgUrl,
      headers: props.uploadImgHeaders,
      fieldName: 'file',
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedFileTypes: ['image/*'],
      
      // 上传成功回调
      onSuccess: (file, res) => {
        console.log('图片上传成功:', res)
        return res.data?.url || res.url
      },
      
      // 上传失败回调
      onFailed: (file, res) => {
        console.error('图片上传失败:', res)
        ElMessage.error('图片上传失败')
      },
      
      // 上传错误回调
      onError: (file, err, res) => {
        console.error('图片上传错误:', err)
        ElMessage.error('图片上传出错')
      }
    },
    
    // 代码高亮配置
    codeSelectLang: {
      langs: [
        'CSS',
        'HTML',
        'XML',
        'JavaScript',
        'TypeScript',
        'Java',
        'Python',
        'C',
        'C++',
        'C#',
        'PHP',
        'Go',
        'Rust',
        'Swift',
        'Kotlin',
        'SQL',
        'JSON',
        'Markdown'
      ],
      codeLangs: [
        { text: 'CSS', value: 'css' },
        { text: 'HTML', value: 'html' },
        { text: 'XML', value: 'xml' },
        { text: 'JavaScript', value: 'javascript' },
        { text: 'TypeScript', value: 'typescript' },
        { text: 'Java', value: 'java' },
        { text: 'Python', value: 'python' },
        { text: 'C', value: 'c' },
        { text: 'C++', value: 'cpp' },
        { text: 'C#', value: 'csharp' },
        { text: 'PHP', value: 'php' },
        { text: 'Go', value: 'go' },
        { text: 'Rust', value: 'rust' },
        { text: 'Swift', value: 'swift' },
        { text: 'Kotlin', value: 'kotlin' },
        { text: 'SQL', value: 'sql' },
        { text: 'JSON', value: 'json' },
        { text: 'Markdown', value: 'markdown' }
      ]
    }
  }
}
</script>
```

## 核心功能实现

### 1. 编辑器初始化
```javascript
// 初始化编辑器
const initEditor = () => {
  if (!toolbarRef.value || !editorRef.value) return
  
  // 合并配置
  const toolbarConfig = {
    ...defaultToolbarConfig,
    ...props.toolbarConfig
  }
  
  const editorConfig = {
    ...defaultEditorConfig,
    ...props.editorConfig,
    placeholder: props.placeholder,
    readOnly: props.readonly || props.disabled
  }
  
  // 创建编辑器实例
  editor.value = createEditor({
    selector: editorRef.value,
    config: editorConfig,
    mode: 'default'
  })
  
  // 创建工具栏实例
  toolbar.value = createToolbar({
    editor: editor.value,
    selector: toolbarRef.value,
    config: toolbarConfig,
    mode: 'default'
  })
  
  // 设置初始内容
  if (props.modelValue) {
    editor.value.setHtml(props.modelValue)
  }
  
  // 绑定事件
  bindEvents()
  
  // 更新字数统计
  updateWordCount()
}

// 绑定事件
const bindEvents = () => {
  if (!editor.value) return
  
  // 内容变化事件
  editor.value.on('change', () => {
    const html = editor.value.getHtml()
    emit('update:modelValue', html)
    emit('change', html)
    updateWordCount()
    
    // 检查字数限制
    if (props.maxLength && wordCount.value > props.maxLength) {
      ElMessage.warning(`内容超出字数限制（${props.maxLength}字）`)
    }
  })
  
  // 获得焦点事件
  editor.value.on('focus', () => {
    emit('focus')
  })
  
  // 失去焦点事件
  editor.value.on('blur', () => {
    emit('blur')
  })
}

// 更新字数统计
const updateWordCount = () => {
  if (!editor.value) return
  
  const text = editor.value.getText()
  wordCount.value = text.length
}
```

### 2. 内容管理
```javascript
// 设置编辑器内容
const setHtml = (html) => {
  if (editor.value) {
    editor.value.setHtml(html)
    updateWordCount()
  }
}

// 获取编辑器内容
const getHtml = () => {
  return editor.value ? editor.value.getHtml() : ''
}

// 获取纯文本内容
const getText = () => {
  return editor.value ? editor.value.getText() : ''
}

// 清空编辑器内容
const clear = () => {
  if (editor.value) {
    editor.value.clear()
    emit('update:modelValue', '')
    emit('change', '')
    updateWordCount()
  }
}

// 插入内容
const insertText = (text) => {
  if (editor.value) {
    editor.value.insertText(text)
  }
}

// 插入HTML
const insertHtml = (html) => {
  if (editor.value) {
    editor.value.dangerouslyInsertHtml(html)
  }
}
```

### 3. 编辑器控制
```javascript
// 聚焦编辑器
const focus = () => {
  if (editor.value) {
    editor.value.focus()
  }
}

// 失焦编辑器
const blur = () => {
  if (editor.value) {
    editor.value.blur()
  }
}

// 启用编辑器
const enable = () => {
  if (editor.value) {
    editor.value.enable()
  }
}

// 禁用编辑器
const disable = () => {
  if (editor.value) {
    editor.value.disable()
  }
}

// 销毁编辑器
const destroy = () => {
  if (toolbar.value) {
    toolbar.value.destroy()
    toolbar.value = null
  }
  
  if (editor.value) {
    editor.value.destroy()
    editor.value = null
  }
}
```

### 4. 监听器和生命周期
```javascript
// 监听modelValue变化
watch(() => props.modelValue, (newValue) => {
  if (editor.value && newValue !== editor.value.getHtml()) {
    editor.value.setHtml(newValue || '')
    updateWordCount()
  }
})

// 监听readonly变化
watch(() => props.readonly, (newValue) => {
  if (editor.value) {
    if (newValue) {
      editor.value.disable()
    } else {
      editor.value.enable()
    }
  }
})

// 监听disabled变化
watch(() => props.disabled, (newValue) => {
  if (editor.value) {
    if (newValue) {
      editor.value.disable()
    } else {
      editor.value.enable()
    }
  }
})

// 组件挂载
onMounted(() => {
  initEditor()
})

// 组件卸载
onBeforeUnmount(() => {
  destroy()
})

// 暴露方法给父组件
defineExpose({
  setHtml,
  getHtml,
  getText,
  clear,
  insertText,
  insertHtml,
  focus,
  blur,
  enable,
  disable,
  destroy
})
```

## 样式定义

### 1. 容器样式
```css
.wang-editor-container {
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  overflow: hidden;
  background: white;
}

.editor-toolbar {
  border-bottom: 1px solid var(--el-border-color);
}

.editor-content {
  overflow-y: auto;
}

.editor-footer {
  padding: 8px 12px;
  border-top: 1px solid var(--el-border-color);
  background: var(--el-fill-color-lighter);
  text-align: right;
  
  .word-count {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
```

### 2. 编辑器内容样式
```css
/* 编辑器内容区域样式 */
.w-e-text-container {
  background: white !important;
  
  .w-e-text-placeholder {
    color: var(--el-text-color-placeholder) !important;
  }
  
  .w-e-text {
    padding: 12px !important;
    line-height: 1.6 !important;
    
    p {
      margin: 0 0 8px 0;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
    
    h1, h2, h3, h4, h5, h6 {
      margin: 16px 0 8px 0;
      
      &:first-child {
        margin-top: 0;
      }
    }
    
    ul, ol {
      margin: 8px 0;
      padding-left: 24px;
      
      li {
        margin: 4px 0;
      }
    }
    
    blockquote {
      margin: 12px 0;
      padding: 8px 16px;
      border-left: 4px solid var(--el-color-primary);
      background: var(--el-fill-color-lighter);
      color: var(--el-text-color-secondary);
    }
    
    pre {
      margin: 12px 0;
      padding: 12px;
      background: var(--el-fill-color-dark);
      border-radius: 6px;
      overflow-x: auto;
      
      code {
        color: #e6e6e6;
        font-family: 'Courier New', Courier, monospace;
      }
    }
    
    code {
      padding: 2px 4px;
      background: var(--el-fill-color-light);
      border-radius: 3px;
      font-family: 'Courier New', Courier, monospace;
      font-size: 0.9em;
    }
    
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 12px 0;
      
      th, td {
        border: 1px solid var(--el-border-color);
        padding: 8px 12px;
        text-align: left;
      }
      
      th {
        background: var(--el-fill-color-lighter);
        font-weight: 600;
      }
    }
    
    img {
      max-width: 100%;
      height: auto;
      border-radius: 4px;
    }
    
    a {
      color: var(--el-color-primary);
      text-decoration: none;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
}
```

### 3. 工具栏样式
```css
/* 工具栏样式 */
.w-e-toolbar {
  background: var(--el-fill-color-lighter) !important;
  border-bottom: 1px solid var(--el-border-color) !important;
  
  .w-e-bar-item {
    &:hover {
      background: var(--el-fill-color-light) !important;
    }
    
    &.w-e-bar-item-active {
      background: var(--el-color-primary-light-9) !important;
      color: var(--el-color-primary) !important;
    }
  }
  
  .w-e-bar-divider {
    background: var(--el-border-color) !important;
  }
}
```

### 4. 响应式设计
```css
@media (max-width: 768px) {
  .wang-editor-container {
    .editor-content {
      min-height: 200px;
    }
    
    .w-e-text {
      padding: 8px !important;
    }
  }
  
  .w-e-toolbar {
    .w-e-bar-item {
      padding: 4px !important;
    }
  }
}
```

## 使用示例

### 1. 基础使用
```vue
<template>
  <div>
    <WangEditor
      v-model="content"
      :height="400"
      placeholder="请输入文章内容..."
      :show-word-count="true"
      :max-length="5000"
      @change="handleContentChange"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import WangEditor from '@/components/common/WangEditor.vue'

const content = ref('<p>初始内容</p>')

const handleContentChange = (html) => {
  console.log('内容变化:', html)
}
</script>
```

### 2. 自定义配置
```vue
<template>
  <WangEditor
    v-model="content"
    :toolbar-config="toolbarConfig"
    :editor-config="editorConfig"
    :upload-img-url="uploadUrl"
    :upload-img-headers="uploadHeaders"
  />
</template>

<script setup>
import { ref } from 'vue'

const content = ref('')

const toolbarConfig = {
  excludeKeys: ['group-video', 'fullScreen', 'insertTable']
}

const editorConfig = {
  placeholder: '请输入内容...',
  MENU_CONF: {
    uploadImage: {
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedFileTypes: ['image/jpeg', 'image/png']
    }
  }
}

const uploadUrl = '/api/upload/editor-image'
const uploadHeaders = {
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}
</script>
```

### 3. 只读模式
```vue
<template>
  <WangEditor
    v-model="content"
    :readonly="true"
    :height="300"
  />
</template>
```

### 4. 方法调用
```vue
<template>
  <div>
    <WangEditor ref="editorRef" v-model="content" />
    
    <div class="editor-actions">
      <el-button @click="insertContent">插入内容</el-button>
      <el-button @click="clearContent">清空内容</el-button>
      <el-button @click="focusEditor">聚焦编辑器</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const editorRef = ref(null)
const content = ref('')

const insertContent = () => {
  editorRef.value?.insertText('插入的文本内容')
}

const clearContent = () => {
  editorRef.value?.clear()
}

const focusEditor = () => {
  editorRef.value?.focus()
}
</script>
```

## 注意事项

1. **依赖安装**: 需要安装@wangeditor/editor依赖包
2. **图片上传**: 确保上传接口返回正确的图片URL格式
3. **内容安全**: 对用户输入的HTML内容进行XSS过滤
4. **性能优化**: 大量内容时注意编辑器性能
5. **移动端适配**: 在移动端设备上可能需要特殊处理

## 相关文档

- [wangEditor官方文档](https://www.wangeditor.com/)
- [文件上传组件文档](./Upload.md)
- [表单组件文档](../Layout/FormContainer.md)

---

*最后更新时间：2025-09-19*
