/**
 * 系统设置相关API
 */
import { post } from '@/utils/request'

/**
 * 获取系统设置
 * @returns {Promise} 请求结果
 */
export function getSetting() {
  return post('api/config/index', {}, {
    loadingText: '正在获取设置信息'
  })
}


/**
 * 编辑系统设置
 * @param {Object} data 设置数据
 * @param {string} data.start_time 上班时间
 * @param {string} data.end_time 下班时间
 * @param {number} data.rank_switch 是否显示业绩排行 (0/1)
 * @param {number} data.rank_show 是否显示创收 (0/1)
 * @param {number} data.sound_share_show 是否显示录音分享 (0/1)
 * @returns {Promise} 请求结果
 */
export function editSetting(data) {
  return post('api/config/edit', data, {
    loadingText: '正在保存设置'
  })
}

// ==================== 公告管理相关API ====================

/**
 * 获取公告列表
 * @param {Object} searchData - 搜索条件（POST）
 * @param {string} searchData.title - 公告标题搜索
 * @param {number} page - 页码（GET参数）
 * @returns {Promise} 公告列表数据
 */
export function getNoticeList(searchData, page) {
  return post(`api/Notice/index?p=${page || 1}`, searchData, {
    loadingText: '正在获取公告列表'
  })
}

/**
 * 新增公告
 * @param {Object} data - 公告数据
 * @param {string} data.did - 部门ID
 * @param {string} data.title - 公告标题
 * @param {string} data.content - 公告内容
 * @returns {Promise} 创建结果
 */
export function addNotice(data) {
  return post('api/Notice/add', data, {
    loadingText: '正在新增公告'
  })
}

/**
 * 编辑公告
 * @param {Object} data - 公告数据
 * @param {string} data.id - 公告ID
 * @param {string} data.did - 部门ID
 * @param {string} data.title - 公告标题
 * @param {string} data.content - 公告内容
 * @returns {Promise} 更新结果
 */
export function editNotice(data) {
  return post('api/Notice/edit', data, {
    loadingText: '正在编辑公告'
  })
}

/**
 * 删除公告
 * @param {string} id - 公告ID
 * @returns {Promise} 删除结果
 */
export function deleteNotice(id) {
  return post('api/Notice/delete', { id }, {
    loadingText: '正在删除公告'
  })
}

// ==================== 银行机构管理相关API ====================

/**
 * 获取银行机构列表
 * @param {Object} searchData - 搜索条件（POST）
 * @param {string} searchData.bank - 银行名称搜索
 * @param {number} page - 页码（GET参数）
 * @returns {Promise} 银行机构列表数据
 */
export function getBankList(searchData, page) {
  return post(`api/Bank/index?p=${page || 1}`, searchData, {
    loadingText: '正在获取银行机构列表'
  })
}

/**
 * 新增银行机构
 * @param {Object} data - 银行机构数据
 * @param {string} data.bank - 银行名称
 * @param {number} data.orderid - 排序ID
 * @returns {Promise} 创建结果
 */
export function addBank(data) {
  return post('api/Bank/add', data, {
    loadingText: '正在新增银行机构'
  })
}

/**
 * 编辑银行机构
 * @param {Object} data - 银行机构数据
 * @param {string} data.id - 银行机构ID
 * @param {string} data.bank - 银行名称
 * @param {number} data.orderid - 排序ID
 * @returns {Promise} 更新结果
 */
export function editBank(data) {
  return post('api/Bank/edit', data, {
    loadingText: '正在编辑银行机构'
  })
}

/**
 * 禁用/启用银行机构
 * @param {Object} data - 状态数据
 * @param {string} data.id - 银行机构ID
 * @param {number} data.status - 状态 (0禁用，1启用)
 * @returns {Promise} 更新结果
 */
export function toggleBankStatus(data) {
  return post('api/Bank/edit', data, {
    loadingText: data.status === 1 ? '正在启用银行机构' : '正在禁用银行机构'
  })
}

/**
 * 删除银行机构
 * @param {string} id - 银行机构ID
 * @returns {Promise} 删除结果
 */
export function deleteBank(id) {
  return post('api/Bank/delete', { id }, {
    loadingText: '正在删除银行机构'
  })
}

// ==================== 录音管理相关API ====================

/**
 * 获取录音列表
 * @param {Object} searchData - 搜索条件（POST）
 * @param {string} searchData.title - 录音标题搜索
 * @param {number} page - 页码（GET参数）
 * @returns {Promise} 录音列表数据
 */
export function getSoundList(searchData, page) {
  return post(`api/sound/index?p=${page || 1}`, searchData, {
    loadingText: '正在获取录音列表'
  })
}

/**
 * 新增录音
 * @param {Object} data - 录音数据
 * @param {string} data.title - 录音标题
 * @param {string} data.sound - 录音文件URL
 * @returns {Promise} 创建结果
 */
export function addSound(data) {
  return post('api/sound/add', data, {
    loadingText: '正在新增录音'
  })
}


/**
 * 编辑录音
 * @param {Object} data - 录音数据
 * @param {string} data.id - 录音ID
 * @param {string} data.title - 录音标题
 * @param {string} data.sound - 录音文件URL
 * @returns {Promise} 更新结果
 */
export function editSound(data) {
  return post('api/sound/edit', data, {
    loadingText: '正在编辑录音'
  })
}

/**
 * 删除录音
 * @param {string} id - 录音ID
 * @returns {Promise} 删除结果
 */
export function deleteSound(id) {
  return post('api/sound/delete', { id }, {
    loadingText: '正在删除录音'
  })
}

/**
 * 上传音频文件
 * @param {FormData} formData - 包含音频文件的FormData对象
 * @returns {Promise} 上传结果
 */
export function uploadAudio(formData) {
  return post('api/common/upload', formData, {
    loadingText: '正在上传音频文件'
  })
}

// ==================== 工单管理相关API ====================

/**
 * 获取工单列表
 * @param {Object} searchData - 搜索条件（POST）
 * @param {string} searchData.status - 工单状态
 * @param {string} searchData.company_id - 公司ID
 * @param {number} page - 页码（GET参数）
 * @returns {Promise} 工单列表数据
 */
export function getWorkOrderList(searchData, page) {
  return post(`api/WorkOrder/index?p=${page || 1}`, searchData, {
    loadingText: '正在获取工单列表'
  })
}

/**
 * 新增工单
 * @param {Object} data - 工单数据
 * @param {string} data.problem - 问题描述
 * @param {string} data.file - 附件文件
 * @param {string} data.company_id - 公司ID
 * @returns {Promise} 新增结果
 */
export function addWorkOrder(data) {
  return post('api/WorkOrder/add', data, {
    loadingText: '正在提交工单'
  })
}

/**
 * 编辑工单
 * @param {Object} data - 工单数据
 * @param {number} data.id - 工单ID
 * @param {string} data.problem - 问题描述
 * @param {string} data.file - 附件文件
 * @param {string} data.company_id - 公司ID
 * @returns {Promise} 编辑结果
 */
export function editWorkOrder(data) {
  return post('api/WorkOrder/edit', data, {
    loadingText: '正在更新工单'
  })
}

/**
 * 回复工单
 * @param {Object} data - 回复数据
 * @param {number} data.id - 工单ID
 * @param {string} data.reply - 回复内容
 * @returns {Promise} 回复结果
 */
export function replyWorkOrder(data) {
  return post('api/WorkOrder/reply', data, {
    loadingText: '正在回复工单'
  })
}

