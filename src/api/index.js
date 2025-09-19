/**
 * 首页和公共接口
 */

import { post } from '@/utils/request'

/**
 * 获取公共配置信息
 * @returns {Promise} 配置信息
 */
export const getConfig = () => {
  return post('api/index/config', {}, {
    showLoading: false,
    showMask: false
  })
}

/**
 * 提交来访登记
 * @param {Object} data - 来访信息
 * @param {string} data.name - 访客姓名
 * @param {string} data.mobile - 访客手机号
 * @param {string} data.type - 来访事由
 * @param {string} data.kefu_tel - 接待经理手机
 * @returns {Promise} 提交结果
 */
export const submitVisit = (data) => {
  return post('api/index/visit', data)
}
