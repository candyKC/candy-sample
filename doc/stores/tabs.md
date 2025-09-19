# tabs.js 标签页状态管理文档

## 概述

tabs.js是标签页状态管理模块，使用Pinia管理标签页的打开、关闭、缓存等状态。

**文件位置**: `src/stores/tabs.js`

## 状态定义

### 1. 标签页状态结构
```javascript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTabsStore = defineStore('tabs', () => {
  // 已访问的视图列表
  const visitedViews = ref([])
  
  // 缓存的视图列表
  const cachedViews = ref([])
  
  // 固定的标签页
  const affixViews = ref([])
  
  // 计算属性
  const visitedViewsCount = computed(() => visitedViews.value.length)
  const cachedViewsCount = computed(() => cachedViews.value.length)
  
  return {
    // 状态
    visitedViews,
    cachedViews,
    affixViews,
    
    // 计算属性
    visitedViewsCount,
    cachedViewsCount
  }
})
```

## 核心方法

### 1. 添加标签页
```javascript
// 添加访问的视图
const addView = (view) => {
  addVisitedView(view)
  addCachedView(view)
}

// 添加已访问视图
const addVisitedView = (view) => {
  // 检查是否已存在
  const existingIndex = visitedViews.value.findIndex(v => v.path === view.path)
  
  if (existingIndex > -1) {
    // 更新现有视图
    visitedViews.value[existingIndex] = {
      ...visitedViews.value[existingIndex],
      ...view,
      query: view.query || {},
      params: view.params || {}
    }
  } else {
    // 添加新视图
    const newView = {
      name: view.name,
      path: view.path,
      title: view.meta?.title || view.name,
      meta: view.meta || {},
      query: view.query || {},
      params: view.params || {}
    }
    
    visitedViews.value.push(newView)
  }
  
  // 保存到本地存储
  saveVisitedViews()
}

// 添加缓存视图
const addCachedView = (view) => {
  // 检查是否需要缓存
  if (!view.name || view.meta?.noCache) {
    return
  }
  
  // 检查是否已缓存
  if (cachedViews.value.includes(view.name)) {
    return
  }
  
  cachedViews.value.push(view.name)
  
  // 限制缓存数量
  const maxCacheCount = 20
  if (cachedViews.value.length > maxCacheCount) {
    cachedViews.value.shift()
  }
  
  // 保存到本地存储
  saveCachedViews()
}
```

### 2. 删除标签页
```javascript
// 删除视图
const delView = (view) => {
  return new Promise(resolve => {
    delVisitedView(view)
    delCachedView(view)
    resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  })
}

// 删除已访问视图
const delVisitedView = (view) => {
  return new Promise(resolve => {
    const index = visitedViews.value.findIndex(v => v.path === view.path)
    if (index > -1) {
      visitedViews.value.splice(index, 1)
    }
    saveVisitedViews()
    resolve([...visitedViews.value])
  })
}

// 删除缓存视图
const delCachedView = (view) => {
  return new Promise(resolve => {
    const index = cachedViews.value.indexOf(view.name)
    if (index > -1) {
      cachedViews.value.splice(index, 1)
    }
    saveCachedViews()
    resolve([...cachedViews.value])
  })
}
```

### 3. 批量操作
```javascript
// 删除其他视图
const delOthersViews = (view) => {
  return new Promise(resolve => {
    delOthersVisitedViews(view)
    delOthersCachedViews(view)
    resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  })
}

// 删除其他已访问视图
const delOthersVisitedViews = (view) => {
  return new Promise(resolve => {
    visitedViews.value = visitedViews.value.filter(v => {
      return v.meta?.affix || v.path === view.path
    })
    saveVisitedViews()
    resolve([...visitedViews.value])
  })
}

// 删除其他缓存视图
const delOthersCachedViews = (view) => {
  return new Promise(resolve => {
    const index = cachedViews.value.indexOf(view.name)
    if (index > -1) {
      cachedViews.value = cachedViews.value.slice(index, index + 1)
    } else {
      cachedViews.value = []
    }
    saveCachedViews()
    resolve([...cachedViews.value])
  })
}

// 删除所有视图
const delAllViews = () => {
  return new Promise(resolve => {
    delAllVisitedViews()
    delAllCachedViews()
    resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  })
}

// 删除所有已访问视图
const delAllVisitedViews = () => {
  return new Promise(resolve => {
    // 保留固定的标签页
    visitedViews.value = visitedViews.value.filter(view => view.meta?.affix)
    saveVisitedViews()
    resolve([...visitedViews.value])
  })
}

// 删除所有缓存视图
const delAllCachedViews = () => {
  return new Promise(resolve => {
    cachedViews.value = []
    saveCachedViews()
    resolve([...cachedViews.value])
  })
}
```

### 4. 左右侧操作
```javascript
// 删除左侧视图
const delLeftViews = (view) => {
  return new Promise(resolve => {
    const currentIndex = visitedViews.value.findIndex(v => v.path === view.path)
    if (currentIndex === -1) {
      return
    }
    
    visitedViews.value = visitedViews.value.filter((v, index) => {
      if (index >= currentIndex || v.meta?.affix) {
        return true
      }
      
      // 从缓存中移除
      const cachedIndex = cachedViews.value.indexOf(v.name)
      if (cachedIndex > -1) {
        cachedViews.value.splice(cachedIndex, 1)
      }
      
      return false
    })
    
    saveVisitedViews()
    saveCachedViews()
    
    resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  })
}

// 删除右侧视图
const delRightViews = (view) => {
  return new Promise(resolve => {
    const currentIndex = visitedViews.value.findIndex(v => v.path === view.path)
    if (currentIndex === -1) {
      return
    }
    
    visitedViews.value = visitedViews.value.filter((v, index) => {
      if (index <= currentIndex || v.meta?.affix) {
        return true
      }
      
      // 从缓存中移除
      const cachedIndex = cachedViews.value.indexOf(v.name)
      if (cachedIndex > -1) {
        cachedViews.value.splice(cachedIndex, 1)
      }
      
      return false
    })
    
    saveVisitedViews()
    saveCachedViews()
    
    resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  })
}
```

### 5. 更新和移动
```javascript
// 更新视图
const updateView = (view) => {
  const index = visitedViews.value.findIndex(v => v.path === view.path)
  if (index > -1) {
    visitedViews.value[index] = {
      ...visitedViews.value[index],
      ...view
    }
    saveVisitedViews()
  }
}

// 移动视图位置
const moveView = (fromIndex, toIndex) => {
  if (fromIndex < 0 || fromIndex >= visitedViews.value.length ||
      toIndex < 0 || toIndex >= visitedViews.value.length) {
    return
  }
  
  const view = visitedViews.value.splice(fromIndex, 1)[0]
  visitedViews.value.splice(toIndex, 0, view)
  
  saveVisitedViews()
}

// 排序视图
const sortViews = (compareFn) => {
  // 分离固定和非固定标签页
  const affixViews = visitedViews.value.filter(v => v.meta?.affix)
  const normalViews = visitedViews.value.filter(v => !v.meta?.affix)
  
  // 对非固定标签页排序
  normalViews.sort(compareFn)
  
  // 合并
  visitedViews.value = [...affixViews, ...normalViews]
  
  saveVisitedViews()
}
```

### 6. 固定标签页管理
```javascript
// 添加固定标签页
const addAffixView = (view) => {
  if (affixViews.value.some(v => v.path === view.path)) {
    return
  }
  
  const affixView = {
    ...view,
    meta: { ...view.meta, affix: true }
  }
  
  affixViews.value.push(affixView)
  addVisitedView(affixView)
}

// 初始化固定标签页
const initAffixViews = (routes) => {
  const findAffixViews = (routes, basePath = '') => {
    let affixViews = []
    
    routes.forEach(route => {
      if (route.meta?.affix) {
        const fullPath = basePath + route.path
        affixViews.push({
          name: route.name,
          path: fullPath,
          title: route.meta.title,
          meta: route.meta
        })
      }
      
      if (route.children) {
        const childAffixViews = findAffixViews(route.children, basePath + route.path)
        affixViews = affixViews.concat(childAffixViews)
      }
    })
    
    return affixViews
  }
  
  const foundAffixViews = findAffixViews(routes)
  foundAffixViews.forEach(view => {
    addAffixView(view)
  })
}
```

### 7. 状态持久化
```javascript
// 保存已访问视图到本地存储
const saveVisitedViews = () => {
  try {
    const viewsToSave = visitedViews.value.map(view => ({
      name: view.name,
      path: view.path,
      title: view.title,
      meta: view.meta
    }))
    localStorage.setItem('visitedViews', JSON.stringify(viewsToSave))
  } catch (error) {
    console.error('保存已访问视图失败:', error)
  }
}

// 保存缓存视图到本地存储
const saveCachedViews = () => {
  try {
    localStorage.setItem('cachedViews', JSON.stringify(cachedViews.value))
  } catch (error) {
    console.error('保存缓存视图失败:', error)
  }
}

// 从本地存储恢复状态
const restoreFromStorage = () => {
  try {
    // 恢复已访问视图
    const savedVisitedViews = localStorage.getItem('visitedViews')
    if (savedVisitedViews) {
      visitedViews.value = JSON.parse(savedVisitedViews)
    }
    
    // 恢复缓存视图
    const savedCachedViews = localStorage.getItem('cachedViews')
    if (savedCachedViews) {
      cachedViews.value = JSON.parse(savedCachedViews)
    }
  } catch (error) {
    console.error('恢复标签页状态失败:', error)
    // 清理损坏的数据
    localStorage.removeItem('visitedViews')
    localStorage.removeItem('cachedViews')
  }
}

// 清理状态
const clearStorage = () => {
  visitedViews.value = []
  cachedViews.value = []
  affixViews.value = []
  
  localStorage.removeItem('visitedViews')
  localStorage.removeItem('cachedViews')
}
```

### 8. 工具方法
```javascript
// 查找视图
const findView = (path) => {
  return visitedViews.value.find(view => view.path === path)
}

// 检查视图是否存在
const hasView = (path) => {
  return visitedViews.value.some(view => view.path === path)
}

// 检查视图是否被缓存
const isCached = (name) => {
  return cachedViews.value.includes(name)
}

// 获取视图索引
const getViewIndex = (path) => {
  return visitedViews.value.findIndex(view => view.path === path)
}

// 获取相邻视图
const getAdjacentView = (path, direction = 'next') => {
  const currentIndex = getViewIndex(path)
  if (currentIndex === -1) return null
  
  if (direction === 'next') {
    return visitedViews.value[currentIndex + 1] || null
  } else {
    return visitedViews.value[currentIndex - 1] || null
  }
}

// 获取统计信息
const getStats = () => {
  return {
    totalViews: visitedViews.value.length,
    cachedViews: cachedViews.value.length,
    affixViews: affixViews.value.length,
    normalViews: visitedViews.value.filter(v => !v.meta?.affix).length
  }
}
```

## 组合式API

### 1. useTabs组合函数
```javascript
// 标签页相关的组合式API
export const useTabs = () => {
  const tabsStore = useTabsStore()
  
  return {
    // 状态
    visitedViews: computed(() => tabsStore.visitedViews),
    cachedViews: computed(() => tabsStore.cachedViews),
    visitedViewsCount: computed(() => tabsStore.visitedViewsCount),
    cachedViewsCount: computed(() => tabsStore.cachedViewsCount),
    
    // 方法
    addView: tabsStore.addView,
    delView: tabsStore.delView,
    delOthersViews: tabsStore.delOthersViews,
    delAllViews: tabsStore.delAllViews,
    delLeftViews: tabsStore.delLeftViews,
    delRightViews: tabsStore.delRightViews,
    updateView: tabsStore.updateView,
    moveView: tabsStore.moveView,
    
    // 工具方法
    findView: tabsStore.findView,
    hasView: tabsStore.hasView,
    isCached: tabsStore.isCached,
    getStats: tabsStore.getStats
  }
}
```

### 2. useTabsCache组合函数
```javascript
// 标签页缓存相关的组合式API
export const useTabsCache = () => {
  const tabsStore = useTabsStore()
  
  const refreshView = async (view) => {
    // 从缓存中移除
    await tabsStore.delCachedView(view)
    
    // 重新添加到缓存
    await nextTick()
    tabsStore.addCachedView(view)
  }
  
  const clearCache = () => {
    tabsStore.delAllCachedViews()
  }
  
  const optimizeCache = () => {
    // 清理不存在的缓存
    const validCacheNames = tabsStore.visitedViews
      .filter(view => !view.meta?.noCache)
      .map(view => view.name)
    
    tabsStore.cachedViews = tabsStore.cachedViews.filter(name => 
      validCacheNames.includes(name)
    )
    
    tabsStore.saveCachedViews()
  }
  
  return {
    cachedViews: computed(() => tabsStore.cachedViews),
    refreshView,
    clearCache,
    optimizeCache,
    isCached: tabsStore.isCached
  }
}
```

## 使用示例

### 1. 在路由守卫中使用
```javascript
import { useTabsStore } from '@/stores/tabs'

router.afterEach((to) => {
  const tabsStore = useTabsStore()
  
  // 添加到标签页
  if (to.name && !to.meta?.hideInTabs) {
    tabsStore.addView(to)
  }
})
```

### 2. 在组件中使用
```vue
<script setup>
import { useTabs } from '@/stores/tabs'

const {
  visitedViews,
  cachedViews,
  addView,
  delView,
  delOthersViews
} = useTabs()

// 关闭标签页
const closeTab = (view) => {
  delView(view)
}

// 关闭其他标签页
const closeOthers = (view) => {
  delOthersViews(view)
}
</script>
```

### 3. 缓存管理
```vue
<script setup>
import { useTabsCache } from '@/stores/tabs'

const { refreshView, clearCache, isCached } = useTabsCache()

// 刷新页面
const refresh = () => {
  refreshView(route)
}

// 清理所有缓存
const clearAllCache = () => {
  clearCache()
}
</script>
```

## 注意事项

1. **内存管理**: 及时清理不需要的缓存页面
2. **性能优化**: 限制缓存页面数量
3. **数据持久化**: 重要状态需要持久化
4. **错误处理**: 处理存储和恢复过程中的错误
5. **用户体验**: 提供直观的标签页操作

## 相关文档

- [标签页视图组件文档](../components/Layout/TabsView.md)
- [布局状态管理文档](./layout.md)
- [路由配置文档](../router/index.md)

---

*最后更新时间：2025-09-19*
