# TabsView.vue 标签页导航组件文档

## 概述

TabsView.vue是标签页导航组件，提供多标签页管理功能，支持标签页的打开、关闭、切换、固定等操作。

**文件位置**: `src/components/Layout/TabsView.vue`

## 组件功能

### 1. 标签页管理
- 动态添加和删除标签页
- 标签页切换和激活
- 标签页右键菜单操作
- 标签页拖拽排序
- 固定标签页功能
- 批量关闭操作

### 2. 组件结构
```vue
<template>
  <div class="tabs-view" v-if="showTabs">
    <div class="tabs-container">
      <!-- 左侧滚动按钮 -->
      <div 
        class="tabs-scroll-btn left" 
        @click="scrollTabs('left')"
        v-show="showScrollButtons"
      >
        <el-icon><ArrowLeft /></el-icon>
      </div>
      
      <!-- 标签页列表 -->
      <div class="tabs-wrapper" ref="tabsWrapper">
        <div class="tabs-list" ref="tabsList">
          <div
            v-for="tab in visitedViews"
            :key="tab.path"
            :class="[
              'tab-item',
              { 
                'is-active': isActive(tab),
                'is-affix': tab.meta?.affix,
                'is-closable': !tab.meta?.affix
              }
            ]"
            @click="selectTab(tab)"
            @contextmenu.prevent="openContextMenu($event, tab)"
          >
            <!-- 标签页图标 -->
            <el-icon v-if="tab.meta?.icon" class="tab-icon">
              <component :is="tab.meta.icon" />
            </el-icon>
            
            <!-- 标签页标题 -->
            <span class="tab-title">{{ tab.title || tab.meta?.title }}</span>
            
            <!-- 关闭按钮 -->
            <el-icon 
              v-if="!tab.meta?.affix && visitedViews.length > 1"
              class="tab-close"
              @click.stop="closeTab(tab)"
            >
              <Close />
            </el-icon>
          </div>
        </div>
      </div>
      
      <!-- 右侧滚动按钮 -->
      <div 
        class="tabs-scroll-btn right" 
        @click="scrollTabs('right')"
        v-show="showScrollButtons"
      >
        <el-icon><ArrowRight /></el-icon>
      </div>
      
      <!-- 更多操作按钮 -->
      <div class="tabs-actions">
        <el-dropdown @command="handleCommand" trigger="click">
          <div class="tabs-action-btn">
            <el-icon><MoreFilled /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="refresh">
                <el-icon><Refresh /></el-icon>
                刷新当前页
              </el-dropdown-item>
              <el-dropdown-item command="closeOthers">
                <el-icon><Close /></el-icon>
                关闭其他
              </el-dropdown-item>
              <el-dropdown-item command="closeLeft">
                <el-icon><Back /></el-icon>
                关闭左侧
              </el-dropdown-item>
              <el-dropdown-item command="closeRight">
                <el-icon><Right /></el-icon>
                关闭右侧
              </el-dropdown-item>
              <el-dropdown-item command="closeAll">
                <el-icon><CircleClose /></el-icon>
                关闭全部
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 右键菜单 -->
    <div
      v-show="contextMenuVisible"
      :style="{ left: contextMenuLeft + 'px', top: contextMenuTop + 'px' }"
      class="context-menu"
      ref="contextMenu"
    >
      <div class="context-menu-item" @click="refreshTab">
        <el-icon><Refresh /></el-icon>
        <span>刷新</span>
      </div>
      <div 
        class="context-menu-item" 
        @click="closeCurrentTab"
        v-if="!selectedTab?.meta?.affix"
      >
        <el-icon><Close /></el-icon>
        <span>关闭</span>
      </div>
      <div class="context-menu-item" @click="closeOtherTabs">
        <el-icon><Close /></el-icon>
        <span>关闭其他</span>
      </div>
      <div class="context-menu-item" @click="closeLeftTabs">
        <el-icon><Back /></el-icon>
        <span>关闭左侧</span>
      </div>
      <div class="context-menu-item" @click="closeRightTabs">
        <el-icon><Right /></el-icon>
        <span>关闭右侧</span>
      </div>
      <div class="context-menu-item" @click="closeAllTabs">
        <el-icon><CircleClose /></el-icon>
        <span>关闭全部</span>
      </div>
      <div class="context-menu-divider"></div>
      <div 
        class="context-menu-item" 
        @click="toggleAffixTab"
        v-if="selectedTab"
      >
        <el-icon><PushPin /></el-icon>
        <span>{{ selectedTab.meta?.affix ? '取消固定' : '固定标签' }}</span>
      </div>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTabsStore } from '@/stores/tabs'
import { useLayoutStore } from '@/stores/layout'

// 图标引入
import {
  ArrowLeft,
  ArrowRight,
  Close,
  MoreFilled,
  Refresh,
  Back,
  Right,
  CircleClose,
  PushPin
} from '@element-plus/icons-vue'

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()
const layoutStore = useLayoutStore()

// 响应式数据
const tabsWrapper = ref(null)
const tabsList = ref(null)
const contextMenu = ref(null)
const contextMenuVisible = ref(false)
const contextMenuLeft = ref(0)
const contextMenuTop = ref(0)
const selectedTab = ref(null)
const showScrollButtons = ref(false)

// 计算属性
const showTabs = computed(() => layoutStore.showTabs)
const visitedViews = computed(() => tabsStore.visitedViews)
const cachedViews = computed(() => tabsStore.cachedViews)

// 判断标签页是否激活
const isActive = (tab) => {
  return tab.path === route.path
}
</script>
```

## 标签页操作

### 1. 标签页选择
```javascript
// 选择标签页
const selectTab = (tab) => {
  if (tab.path !== route.path) {
    router.push(tab.path)
  }
}

// 添加标签页
const addTab = (tab) => {
  tabsStore.addView(tab)
  
  // 滚动到新标签页
  nextTick(() => {
    scrollToActiveTab()
  })
}

// 监听路由变化，自动添加标签页
watch(
  () => route.path,
  () => {
    if (route.name && !route.meta?.hideInTabs) {
      const tab = {
        path: route.path,
        name: route.name,
        title: route.meta?.title || route.name,
        meta: route.meta,
        query: route.query,
        params: route.params
      }
      addTab(tab)
    }
  },
  { immediate: true }
)
```

### 2. 标签页关闭
```javascript
// 关闭标签页
const closeTab = (tab) => {
  const { visitedViews } = tabsStore
  
  if (tab.meta?.affix) {
    return
  }
  
  // 如果关闭的是当前激活的标签页
  if (isActive(tab)) {
    const index = visitedViews.findIndex(v => v.path === tab.path)
    const nextTab = visitedViews[index + 1] || visitedViews[index - 1]
    
    if (nextTab) {
      router.push(nextTab.path)
    } else {
      // 如果没有其他标签页，跳转到首页
      router.push('/')
    }
  }
  
  tabsStore.delView(tab)
}

// 关闭其他标签页
const closeOtherTabs = () => {
  tabsStore.delOthersViews(selectedTab.value || route)
  
  // 如果当前页面不是选中的标签页，跳转到选中的标签页
  if (selectedTab.value && selectedTab.value.path !== route.path) {
    router.push(selectedTab.value.path)
  }
}

// 关闭左侧标签页
const closeLeftTabs = () => {
  tabsStore.delLeftViews(selectedTab.value || route)
}

// 关闭右侧标签页
const closeRightTabs = () => {
  tabsStore.delRightViews(selectedTab.value || route)
}

// 关闭全部标签页
const closeAllTabs = () => {
  tabsStore.delAllViews()
  
  // 跳转到首页
  router.push('/')
}
```

### 3. 标签页刷新
```javascript
// 刷新标签页
const refreshTab = () => {
  const tab = selectedTab.value || route
  
  // 从缓存中移除
  tabsStore.delCachedView(tab)
  
  // 重新加载页面
  nextTick(() => {
    router.replace({
      path: '/redirect' + tab.path,
      query: tab.query
    })
  })
}

// 刷新当前页面
const refreshCurrentPage = () => {
  tabsStore.delCachedView(route)
  
  nextTick(() => {
    router.replace({
      path: '/redirect' + route.path,
      query: route.query
    })
  })
}
```

### 4. 右键菜单
```javascript
// 打开右键菜单
const openContextMenu = (event, tab) => {
  selectedTab.value = tab
  contextMenuLeft.value = event.clientX
  contextMenuTop.value = event.clientY
  contextMenuVisible.value = true
  
  // 点击其他地方关闭菜单
  document.addEventListener('click', closeContextMenu)
}

// 关闭右键菜单
const closeContextMenu = () => {
  contextMenuVisible.value = false
  selectedTab.value = null
  document.removeEventListener('click', closeContextMenu)
}

// 右键菜单操作
const closeCurrentTab = () => {
  if (selectedTab.value) {
    closeTab(selectedTab.value)
  }
  closeContextMenu()
}

// 切换固定状态
const toggleAffixTab = () => {
  if (selectedTab.value) {
    const tab = selectedTab.value
    tab.meta = { ...tab.meta, affix: !tab.meta?.affix }
    
    // 更新标签页
    tabsStore.updateView(tab)
  }
  closeContextMenu()
}
```

### 5. 标签页滚动
```javascript
// 检查是否需要显示滚动按钮
const checkScrollButtons = () => {
  if (!tabsWrapper.value || !tabsList.value) return
  
  const wrapperWidth = tabsWrapper.value.offsetWidth
  const listWidth = tabsList.value.scrollWidth
  
  showScrollButtons.value = listWidth > wrapperWidth
}

// 滚动标签页
const scrollTabs = (direction) => {
  if (!tabsWrapper.value) return
  
  const scrollDistance = 200
  const currentScroll = tabsWrapper.value.scrollLeft
  
  if (direction === 'left') {
    tabsWrapper.value.scrollTo({
      left: Math.max(0, currentScroll - scrollDistance),
      behavior: 'smooth'
    })
  } else {
    tabsWrapper.value.scrollTo({
      left: currentScroll + scrollDistance,
      behavior: 'smooth'
    })
  }
}

// 滚动到激活的标签页
const scrollToActiveTab = () => {
  if (!tabsWrapper.value || !tabsList.value) return
  
  const activeTab = tabsList.value.querySelector('.tab-item.is-active')
  if (!activeTab) return
  
  const wrapperRect = tabsWrapper.value.getBoundingClientRect()
  const tabRect = activeTab.getBoundingClientRect()
  
  if (tabRect.left < wrapperRect.left) {
    // 标签页在可视区域左侧
    tabsWrapper.value.scrollLeft -= wrapperRect.left - tabRect.left + 20
  } else if (tabRect.right > wrapperRect.right) {
    // 标签页在可视区域右侧
    tabsWrapper.value.scrollLeft += tabRect.right - wrapperRect.right + 20
  }
}

// 监听窗口大小变化
const handleResize = () => {
  checkScrollButtons()
  scrollToActiveTab()
}

// 监听标签页变化
watch(
  () => visitedViews.value.length,
  () => {
    nextTick(() => {
      checkScrollButtons()
      scrollToActiveTab()
    })
  }
)

// 监听路由变化，滚动到激活标签页
watch(
  () => route.path,
  () => {
    nextTick(() => {
      scrollToActiveTab()
    })
  }
)
```

### 6. 拖拽排序
```javascript
// 拖拽相关数据
const dragState = ref({
  dragging: false,
  dragIndex: -1,
  dropIndex: -1
})

// 开始拖拽
const handleDragStart = (event, index) => {
  if (visitedViews.value[index].meta?.affix) {
    event.preventDefault()
    return
  }
  
  dragState.value.dragging = true
  dragState.value.dragIndex = index
  
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/html', event.target.outerHTML)
}

// 拖拽进入
const handleDragEnter = (event, index) => {
  event.preventDefault()
  dragState.value.dropIndex = index
}

// 拖拽结束
const handleDragEnd = () => {
  const { dragIndex, dropIndex } = dragState.value
  
  if (dragIndex !== -1 && dropIndex !== -1 && dragIndex !== dropIndex) {
    // 移动标签页
    tabsStore.moveView(dragIndex, dropIndex)
  }
  
  // 重置拖拽状态
  dragState.value = {
    dragging: false,
    dragIndex: -1,
    dropIndex: -1
  }
}

// 允许放置
const handleDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}
```

### 7. 下拉菜单操作
```javascript
// 处理下拉菜单命令
const handleCommand = (command) => {
  switch (command) {
    case 'refresh':
      refreshCurrentPage()
      break
    case 'closeOthers':
      closeOtherTabs()
      break
    case 'closeLeft':
      closeLeftTabs()
      break
    case 'closeRight':
      closeRightTabs()
      break
    case 'closeAll':
      closeAllTabs()
      break
  }
}
```

## 样式定义

### 1. 基础样式
```css
.tabs-view {
  height: 40px;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color);
  position: relative;
  z-index: 10;
}

.tabs-container {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 10px;
}

.tabs-wrapper {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.tabs-list {
  display: flex;
  align-items: center;
  height: 100%;
  transition: transform 0.3s ease;
}
```

### 2. 标签页样式
```css
.tab-item {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  margin-right: 4px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--el-fill-color);
  }
  
  &.is-active {
    background: var(--el-color-primary);
    color: white;
    border-color: var(--el-color-primary);
  }
  
  &.is-affix {
    background: var(--el-fill-color-darker);
    
    .tab-close {
      display: none;
    }
  }
}

.tab-icon {
  margin-right: 6px;
  font-size: 14px;
}

.tab-title {
  font-size: 13px;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-close {
  margin-left: 6px;
  font-size: 12px;
  border-radius: 50%;
  padding: 2px;
  
  &:hover {
    background: rgba(0, 0, 0, 0.1);
  }
}
```

### 3. 滚动按钮样式
```css
.tabs-scroll-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--el-fill-color);
  }
  
  &.left {
    margin-right: 8px;
  }
  
  &.right {
    margin-left: 8px;
  }
}
```

### 4. 右键菜单样式
```css
.context-menu {
  position: fixed;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  box-shadow: var(--el-box-shadow);
  padding: 6px 0;
  min-width: 120px;
  z-index: 9999;
}

.context-menu-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: var(--el-fill-color-light);
  }
  
  .el-icon {
    margin-right: 8px;
    font-size: 14px;
  }
}

.context-menu-divider {
  height: 1px;
  background: var(--el-border-color);
  margin: 6px 0;
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  // 初始化检查
  nextTick(() => {
    checkScrollButtons()
    scrollToActiveTab()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
  
  // 初始化固定标签页
  initAffixTabs()
})

// 初始化固定标签页
const initAffixTabs = () => {
  const affixTabs = [
    {
      path: '/',
      name: 'Home',
      title: '首页',
      meta: { affix: true, icon: 'House' }
    }
  ]
  
  affixTabs.forEach(tab => {
    tabsStore.addView(tab)
  })
}
```

### 2. 组件卸载
```javascript
onUnmounted(() => {
  // 移除事件监听
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('click', closeContextMenu)
})
```

## 使用示例

### 1. 基本使用
```vue
<template>
  <div class="layout">
    <TabsView />
    <router-view />
  </div>
</template>

<script setup>
import TabsView from '@/components/Layout/TabsView.vue'
</script>
```

### 2. 配置固定标签页
```javascript
// 在路由配置中设置固定标签页
{
  path: '/',
  name: 'Home',
  component: Home,
  meta: {
    title: '首页',
    affix: true,  // 固定标签页
    icon: 'House'
  }
}
```

### 3. 隐藏标签页
```javascript
// 在路由配置中隐藏标签页
{
  path: '/login',
  name: 'Login',
  component: Login,
  meta: {
    hideInTabs: true  // 不在标签页中显示
  }
}
```

## 注意事项

1. **性能优化**: 大量标签页时考虑虚拟滚动
2. **内存管理**: 及时清理不需要的缓存页面
3. **用户体验**: 提供直观的操作反馈
4. **响应式**: 适配不同屏幕尺寸
5. **可访问性**: 支持键盘导航

## 相关文档

- [标签页状态管理文档](../../stores/tabs.md)
- [布局容器文档](./LayoutContainer.md)
- [路由配置文档](../../router/index.md)

---

*最后更新时间：2025-09-19*
