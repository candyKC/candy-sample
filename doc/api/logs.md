# 日志管理API文档

## 概述

日志管理API模块负责处理系统的登录日志、操作日志的查询、统计和管理功能。

**文件位置**: `src/api/logs.js`

## API接口

### 1. 获取登录日志列表 - getLoginLogs

**功能**: 获取用户登录日志记录

**请求方式**: GET

**接口地址**: `/logs/login`

**参数**:
```javascript
{
  page: number,        // 页码，默认1
  pageSize: number,    // 每页数量，默认20
  username: string,    // 用户名筛选（可选）
  startDate: string,   // 开始日期（可选）
  endDate: string,     // 结束日期（可选）
  status: number,      // 登录状态筛选（可选）1-成功 0-失败
  ip: string          // IP地址筛选（可选）
}
```

**返回数据**:
```javascript
{
  status: boolean,
  msg: string,
  data: {
    list: [
      {
        id: number,           // 日志ID
        username: string,     // 用户名
        realname: string,     // 真实姓名
        loginTime: string,    // 登录时间
        loginIp: string,      // 登录IP
        loginLocation: string,// 登录地点
        userAgent: string,    // 用户代理
        browser: string,      // 浏览器
        os: string,          // 操作系统
        device: string,      // 设备类型
        status: number,      // 登录状态 1-成功 0-失败
        failReason: string,  // 失败原因
        sessionId: string,   // 会话ID
        duration: number,    // 在线时长（分钟）
        logoutTime: string,  // 退出时间
        createTime: string   // 记录创建时间
      }
    ],
    total: number,
    page: number,
    pageSize: number,
    statistics: {
      totalLogins: number,     // 总登录次数
      successLogins: number,   // 成功登录次数
      failedLogins: number,    // 失败登录次数
      uniqueUsers: number,     // 独立用户数
      avgDuration: number      // 平均在线时长
    }
  }
}
```

**使用示例**:
```javascript
import { getLoginLogs } from '@/api/logs'

const loadLoginLogs = async () => {
  try {
    const params = {
      page: 1,
      pageSize: 20,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      status: 1
    }
    const result = await getLoginLogs(params)
    if (result.status) {
      console.log('登录日志:', result.data.list)
      console.log('统计信息:', result.data.statistics)
    }
  } catch (error) {
    console.error('获取登录日志失败:', error)
  }
}
```

### 2. 获取操作日志列表 - getOperationLogs

**功能**: 获取用户操作日志记录

**请求方式**: GET

**接口地址**: `/logs/operation`

**参数**:
```javascript
{
  page: number,        // 页码
  pageSize: number,    // 每页数量
  username: string,    // 用户名筛选
  module: string,      // 模块筛选
  action: string,      // 操作类型筛选
  startDate: string,   // 开始日期
  endDate: string,     // 结束日期
  status: number,      // 操作状态筛选
  ip: string          // IP地址筛选
}
```

**返回数据**:
```javascript
{
  status: boolean,
  data: {
    list: [
      {
        id: number,           // 日志ID
        username: string,     // 操作用户
        realname: string,     // 真实姓名
        module: string,       // 操作模块
        action: string,       // 操作类型
        description: string,  // 操作描述
        method: string,       // 请求方法
        url: string,         // 请求URL
        params: string,      // 请求参数
        result: string,      // 操作结果
        status: number,      // 操作状态 1-成功 0-失败
        errorMsg: string,    // 错误信息
        ip: string,          // 操作IP
        location: string,    // 操作地点
        userAgent: string,   // 用户代理
        duration: number,    // 执行时长（毫秒）
        createTime: string   // 操作时间
      }
    ],
    total: number,
    statistics: {
      totalOperations: number,    // 总操作次数
      successOperations: number,  // 成功操作次数
      failedOperations: number,   // 失败操作次数
      moduleStats: [              // 模块统计
        {
          module: string,
          count: number
        }
      ],
      actionStats: [              // 操作统计
        {
          action: string,
          count: number
        }
      ]
    }
  }
}
```

### 3. 获取日志详情 - getLogDetail

**功能**: 获取单条日志的详细信息

**请求方式**: GET

**接口地址**: `/logs/detail/{id}`

**参数**:
```javascript
{
  id: number,     // 日志ID
  type: string    // 日志类型 'login' | 'operation'
}
```

**返回数据**:
```javascript
{
  status: boolean,
  data: {
    // 日志详细信息，包含所有字段
    // 格式与列表接口中的单条记录相同，但更详细
  }
}
```

### 4. 导出日志 - exportLogs

**功能**: 导出日志数据为Excel文件

**请求方式**: POST

**接口地址**: `/logs/export`

**参数**:
```javascript
{
  type: string,        // 日志类型 'login' | 'operation'
  format: string,      // 导出格式 'excel' | 'csv'
  startDate: string,   // 开始日期
  endDate: string,     // 结束日期
  filters: {           // 筛选条件
    username: string,
    module: string,
    status: number
  }
}
```

**返回数据**:
```javascript
// 返回文件流，浏览器会自动下载
```

### 5. 清理日志 - cleanLogs

**功能**: 清理指定时间范围的日志记录

**请求方式**: DELETE

**接口地址**: `/logs/clean`

**参数**:
```javascript
{
  type: string,        // 日志类型
  beforeDate: string,  // 清理此日期之前的日志
  keepDays: number     // 保留最近N天的日志
}
```

**返回数据**:
```javascript
{
  status: boolean,
  msg: string,
  data: {
    deletedCount: number  // 删除的记录数
  }
}
```

### 6. 获取日志统计 - getLogStatistics

**功能**: 获取日志统计数据，用于图表展示

**请求方式**: GET

**接口地址**: `/logs/statistics`

**参数**:
```javascript
{
  type: string,        // 统计类型 'daily' | 'weekly' | 'monthly'
  startDate: string,   // 开始日期
  endDate: string,     // 结束日期
  dimension: string    // 统计维度 'user' | 'module' | 'action' | 'ip'
}
```

**返回数据**:
```javascript
{
  status: boolean,
  data: {
    timeline: [          // 时间线数据
      {
        date: string,
        loginCount: number,
        operationCount: number,
        uniqueUsers: number
      }
    ],
    topUsers: [          // 活跃用户TOP10
      {
        username: string,
        realname: string,
        count: number
      }
    ],
    topModules: [        // 热门模块TOP10
      {
        module: string,
        count: number
      }
    ],
    topActions: [        // 常用操作TOP10
      {
        action: string,
        count: number
      }
    ],
    ipDistribution: [    // IP分布
      {
        ip: string,
        location: string,
        count: number
      }
    ]
  }
}
```

## 数据结构

### LoginLog - 登录日志
```javascript
{
  id: number,           // 日志ID
  username: string,     // 用户名
  realname: string,     // 真实姓名
  loginTime: string,    // 登录时间
  loginIp: string,      // 登录IP
  loginLocation: string,// 登录地点
  userAgent: string,    // 用户代理字符串
  browser: string,      // 浏览器名称
  os: string,          // 操作系统
  device: string,      // 设备类型
  status: number,      // 登录状态 1-成功 0-失败
  failReason: string,  // 失败原因
  sessionId: string,   // 会话ID
  duration: number,    // 在线时长（分钟）
  logoutTime: string,  // 退出时间
  createTime: string   // 记录创建时间
}
```

### OperationLog - 操作日志
```javascript
{
  id: number,           // 日志ID
  username: string,     // 操作用户
  realname: string,     // 真实姓名
  module: string,       // 操作模块
  action: string,       // 操作类型
  description: string,  // 操作描述
  method: string,       // HTTP方法
  url: string,         // 请求URL
  params: string,      // 请求参数（JSON字符串）
  result: string,      // 操作结果（JSON字符串）
  status: number,      // 操作状态 1-成功 0-失败
  errorMsg: string,    // 错误信息
  ip: string,          // 操作IP
  location: string,    // 操作地点
  userAgent: string,   // 用户代理
  duration: number,    // 执行时长（毫秒）
  createTime: string   // 操作时间
}
```

## 业务规则

### 日志记录规则
- 所有用户登录行为都会记录
- 重要操作（增删改）必须记录
- 查询操作可选择性记录
- 系统异常自动记录

### 日志保留策略
- 登录日志默认保留1年
- 操作日志默认保留2年
- 可配置自动清理策略
- 重要日志可设置永久保留

### 隐私保护
- 敏感参数自动脱敏
- 密码等信息不记录原文
- 个人隐私信息加密存储

## 使用示例

### 查询登录日志
```javascript
import { getLoginLogs } from '@/api/logs'

const searchLoginLogs = async () => {
  const params = {
    page: 1,
    pageSize: 50,
    username: 'admin',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 1
  }
  
  try {
    const result = await getLoginLogs(params)
    if (result.status) {
      // 处理日志数据
      const logs = result.data.list
      const stats = result.data.statistics
      
      console.log(`共查询到 ${result.data.total} 条登录记录`)
      console.log(`成功登录 ${stats.successLogins} 次`)
      console.log(`失败登录 ${stats.failedLogins} 次`)
    }
  } catch (error) {
    console.error('查询失败:', error)
  }
}
```

### 导出操作日志
```javascript
import { exportLogs } from '@/api/logs'

const exportOperationLogs = async () => {
  const params = {
    type: 'operation',
    format: 'excel',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    filters: {
      module: '用户管理',
      status: 1
    }
  }
  
  try {
    // 导出会直接触发文件下载
    await exportLogs(params)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}
```

### 获取统计数据
```javascript
import { getLogStatistics } from '@/api/logs'

const loadStatistics = async () => {
  const params = {
    type: 'daily',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    dimension: 'user'
  }
  
  try {
    const result = await getLogStatistics(params)
    if (result.status) {
      // 用于图表展示
      const timelineData = result.data.timeline
      const topUsers = result.data.topUsers
      
      // 渲染图表
      renderChart(timelineData, topUsers)
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}
```

## 错误处理

### 常见错误码
- `50001`: 日志查询失败
- `50002`: 日志导出失败
- `50003`: 日志清理失败
- `50004`: 权限不足，无法查看日志
- `50005`: 日志记录失败

### 错误处理示例
```javascript
try {
  const result = await getLoginLogs(params)
} catch (error) {
  if (error.code === 50004) {
    ElMessage.error('权限不足，无法查看日志')
  } else {
    ElMessage.error('查询日志失败')
  }
}
```

## Mock数据

```javascript
// src/mock/api.js
export const mockLoginLogs = {
  url: '/logs/login',
  method: 'get',
  response: {
    status: true,
    data: {
      list: [
        {
          id: 1,
          username: 'admin',
          realname: '管理员',
          loginTime: '2024-01-15 09:30:00',
          loginIp: '192.168.1.100',
          loginLocation: '北京市',
          browser: 'Chrome',
          os: 'Windows 10',
          device: 'Desktop',
          status: 1,
          duration: 480,
          logoutTime: '2024-01-15 17:30:00'
        }
      ],
      total: 1,
      statistics: {
        totalLogins: 1000,
        successLogins: 950,
        failedLogins: 50,
        uniqueUsers: 25,
        avgDuration: 360
      }
    }
  }
}
```

## 注意事项

1. **性能考虑**: 大量日志查询时使用分页和索引
2. **存储优化**: 定期清理过期日志，避免数据库膨胀
3. **隐私保护**: 敏感信息脱敏处理
4. **权限控制**: 严格控制日志查看权限
5. **监控告警**: 异常日志及时告警

---

*最后更新时间：2025-09-19*
